import type { AxiosInstance } from "axios";
import { currentUserSlug, getClient, getOriginUrl } from "#lib/client.js";
import { aggregate, type CommitIn, type PrIn, type Recap } from "./stats.js";

interface Page<T> {
    values: T[];
    isLastPage?: boolean;
    nextPageStart?: number;
}
interface RawPr {
    id: number;
    title: string;
    state: PrIn["state"];
    createdDate: number;
    closedDate?: number;
    toRef: { repository: { slug: string; project: { key: string } } };
}
interface RawCommit {
    author: { name?: string; slug?: string; emailAddress?: string };
    authorTimestamp: number;
    message?: string;
}

/** GET with a hard per-request deadline (a socket that never answers must not hang the run) and two retries. */
async function getRetry<T>(client: AxiosInstance, path: string, params: Record<string, unknown>): Promise<{ data: T }> {
    for (let attempt = 0; ; attempt++) {
        try {
            // Bun does not always honour the abort signal on a stalled socket, so race a hard timer too.
            const ctl = new AbortController();
            const timer = setTimeout(() => {
                ctl.abort();
            }, 30_000);
            const stall = new Promise<never>((_, reject) => {
                ctl.signal.addEventListener("abort", () => {
                    reject(new Error(`timeout after 30s: ${path}`));
                });
            });
            try {
                return await Promise.race([client.get<T>(path, { params, signal: ctl.signal }), stall]);
            } finally {
                clearTimeout(timer);
            }
        } catch (error) {
            if (attempt >= 2) throw error;
        }
    }
}

/** Every value of a paged endpoint, newest-first lists may end early when `stop` says so. */
export async function* paged<T>(
    client: AxiosInstance,
    path: string,
    params: Record<string, unknown>,
    stop?: (v: T) => boolean,
): AsyncGenerator<T> {
    let start = 0;
    for (;;) {
        const { data } = await getRetry<Page<T>>(client, path, { ...params, limit: 1000, start });
        for (const v of data.values) {
            if (stop?.(v) === true) return;
            yield v;
        }
        // Bitbucket can send isLastPage:false with nextPageStart:null on a last partial page; null must stop, not restart at 0.
        if (data.isLastPage !== false || typeof data.nextPageStart !== "number") return;
        start = data.nextPageStart;
    }
}

export async function collect<T>(it: AsyncGenerator<T>): Promise<T[]> {
    const out: T[] = [];
    for await (const v of it) out.push(v);
    return out;
}

/** Run `fn` over `items` with at most `n` in flight; a failing item yields `fallback` (no access, empty repo). */
/** "file lists 300/1935 (15%), about 2m left": a line per ~5 % step, with an ETA from the elapsed time. */
function progress(label: string, total: number, log: (msg: string) => void): () => void {
    const started = Date.now();
    let done = 0;
    let lastPct = 0;
    return () => {
        done++;
        const pct = Math.floor((100 * done) / total);
        if (pct < lastPct + 5 && done < total) return;
        lastPct = pct;
        const left = Math.round((((Date.now() - started) / done) * (total - done)) / 1000);
        log(
            `${label} ${String(done)}/${String(total)} (${String(pct)}%)${done < total ? `, about ${left >= 90 ? `${String(Math.round(left / 60))}m` : `${String(left)}s`} left` : ""}`,
        );
    };
}

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>, fallback: R, tick?: () => void): Promise<R[]> {
    const out = Array.from<R>({ length: items.length });
    let next = 0;
    await Promise.all(
        Array.from({ length: Math.min(n, items.length) }, async () => {
            while (next < items.length) {
                const i = next++;
                out[i] = await fn(items[i]).catch(() => fallback);
                tick?.();
            }
        }),
    );
    return out;
}

async function avatarOf(client: AxiosInstance, slug: string): Promise<string> {
    try {
        const r = await client.get<ArrayBuffer>(`${getOriginUrl()}/users/${encodeURIComponent(slug)}/avatar.png`, {
            params: { s: 192 },
            responseType: "arraybuffer",
        });
        return `data:image/png;base64,${Buffer.from(r.data).toString("base64")}`;
    } catch {
        return "";
    }
}

/** Bitbucket serves the uploaded avatar only to a browser session; a token gets the default image, so the page tries the real URL first. */
/** Fetch the token user's year from the Bitbucket REST API (dashboard PRs, commits per repo, PR file lists) and aggregate it. */
export async function collectRecap(year: number, log: (msg: string) => void = () => undefined): Promise<Recap> {
    const client = getClient();
    const slug = await currentUserSlug();
    const { data: me } = await client.get<{ name: string; displayName?: string; emailAddress?: string; avatarUrl?: string }>(
        `/users/${encodeURIComponent(slug)}`,
        { params: { avatarSize: 192 } },
    );
    const inYear = (t: number): boolean => new Date(t).getFullYear() === year;
    const before = (t: number): boolean => new Date(t).getFullYear() < year;

    const rawPrs: RawPr[] = [];
    for (const state of ["MERGED", "DECLINED", "OPEN"]) {
        rawPrs.push(
            ...(await collect(
                paged<RawPr>(client, "/dashboard/pull-requests", { role: "AUTHOR", state, order: "NEWEST" }, (p) => before(p.createdDate)),
            )),
        );
    }
    const mine = rawPrs.filter((p) => inYear(p.createdDate));
    log(`${String(mine.length)} pull requests`);
    const prs: PrIn[] = mine.map((p) => ({
        id: p.id,
        title: p.title,
        repo: p.toRef.repository.slug,
        state: p.state,
        created: p.createdDate,
        closed: p.closedDate,
    }));

    const personal = `~${slug.toUpperCase()}`;
    const repoKeys = new Map<string, [string, string]>();
    for (const p of mine)
        repoKeys.set(`${p.toRef.repository.project.key}/${p.toRef.repository.slug}`, [
            p.toRef.repository.project.key,
            p.toRef.repository.slug,
        ]);
    for (const r of await collect(paged<{ slug: string }>(client, `/projects/${encodeURIComponent(personal)}/repos`, {})).catch(() => [])) {
        repoKeys.set(`${personal}/${r.slug}`, [personal, r.slug]);
    }
    const repos = [...repoKeys.values()];
    log(`reading commits in ${String(repos.length)} repos`);

    const isMe = (a: RawCommit["author"]): boolean =>
        a.slug === slug || a.name === me.name || (me.emailAddress !== undefined && a.emailAddress === me.emailAddress);
    const commitLists = await pool(
        repos,
        6,
        async ([project, repo]) => {
            const out: CommitIn[] = [];
            for await (const c of paged<RawCommit>(
                client,
                `/projects/${encodeURIComponent(project)}/repos/${encodeURIComponent(repo)}/commits`,
                { merges: "exclude" },
                (c) => before(c.authorTimestamp),
            )) {
                if (inYear(c.authorTimestamp) && isMe(c.author))
                    out.push({ repo, at: c.authorTimestamp, subject: (c.message ?? "").split("\n")[0] });
            }
            return out;
        },
        [] as CommitIn[],
        progress("commits: repos", repos.length, log),
    );

    log(`${String(commitLists.flat().length)} commits; reading file lists of merged PRs`);
    const mergedRaw = mine.filter((p) => p.state === "MERGED");
    const fileLists = await pool(
        mergedRaw,
        12,
        async (p) => {
            const paths = await collect(
                paged<{ path: { extension?: string; name: string } }>(
                    client,
                    `/projects/${encodeURIComponent(p.toRef.repository.project.key)}/repos/${encodeURIComponent(p.toRef.repository.slug)}/pull-requests/${String(p.id)}/changes`,
                    {},
                ),
            );
            return paths.map((v) => (v.path.extension ? `.${v.path.extension.toLowerCase()}` : v.path.name));
        },
        [] as string[],
        progress("file lists", mergedRaw.length, log),
    );
    const filesByPr = Object.fromEntries(mergedRaw.map((p, i) => [p.id, fileLists[i]]));

    log("file lists done; reading reviews you approved");
    const approved = await collect(
        paged<RawPr>(
            client,
            "/dashboard/pull-requests",
            { role: "REVIEWER", state: "MERGED", participantStatus: "APPROVED", order: "NEWEST" },
            (p) => before(p.createdDate),
        ),
    );

    log(`${String(approved.length)} reviewed PRs; building the recap`);
    return aggregate({
        year,
        repos: repos.length,
        commits: commitLists.flat(),
        prs,
        filesByPr,
        reviewsApproved: approved.filter((p) => inYear(p.createdDate)).length,
        profile: {
            user: slug,
            name: me.displayName ?? me.name,
            avatar: await avatarOf(client, slug),
            avatarUrl: me.avatarUrl === undefined ? undefined : `${getOriginUrl()}${me.avatarUrl}`,
        },
    });
}
