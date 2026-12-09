/** Year recap numbers: pure aggregation over what the Bitbucket API returned (no I/O, so it is unit-tested). */
export const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];
export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const LANG: Record<string, string> = {
    ".ts": "TypeScript",
    ".tsx": "TypeScript",
    ".js": "JavaScript",
    ".jsx": "JavaScript",
    ".mjs": "JavaScript",
    ".java": "Java",
    ".py": "Python",
    ".rs": "Rust",
    ".css": "CSS",
    ".scss": "CSS",
    ".html": "HTML",
    ".kt": "Kotlin",
    ".sh": "Shell",
    ".sql": "SQL",
    ".go": "Go",
};
/** Data and doc files (.md .json .xml .yaml) are not in LANG, so they never count as a language you write. */

export interface CommitIn {
    repo: string;
    at: number;
    subject: string;
}
export interface PrIn {
    id: number;
    title: string;
    repo: string;
    state: "MERGED" | "DECLINED" | "OPEN";
    created: number;
    closed?: number;
}
export interface Profile {
    user: string;
    name: string;
    avatar: string;
    avatarUrl?: string;
}
export interface RecapInput {
    year: number;
    profile: Profile;
    commits: CommitIn[];
    prs: PrIn[];
    /** Changed file extensions (".ts") per merged PR id. */
    filesByPr: Record<number, string[]>;
    reviewsApproved: number;
    repos: number;
}

export interface Recap {
    year: number;
    user: string;
    name: string;
    avatar: string;
    avatarUrl?: string;
    repos: number;
    commits: number;
    activeDays: number;
    longestStreak: number;
    filesChanged: number;
    languages: [string, number][];
    topRepos: [string, number][];
    topKinds: [string, number][];
    monthCounts: number[];
    weekdayCounts: number[];
    hourCounts: number[];
    dayCounts: Record<string, number>;
    bestMonth?: string;
    busiestWeekday?: string;
    busiestHour?: number;
    busiestDay?: [string, number];
    prsOpened: number;
    prsMerged: number;
    prsDeclined: number;
    medianHoursToMerge?: number;
    reviewsApproved: number;
    biggestPr?: { title: string; repo: string; files: number };
    power: string;
}

const top = <K extends string | number>(m: Map<K, number>, n: number): [K, number][] =>
    [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
const bump = <K>(m: Map<K, number>, k: K, by = 1): void => {
    m.set(k, (m.get(k) ?? 0) + by);
};
const dayKey = (d: Date): string =>
    `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Power level by commits in the year, Dragon Ball style: highest tier whose threshold is met. */
const POWER_TIERS: [number, string][] = [
    [20000, "Ultra Instinct"],
    [15000, "Super Saiyan Blue"],
    [10000, "Super Saiyan God"],
    [8000, "Super Saiyan 3"],
    [6000, "Super Saiyan 2"],
    [4000, "Super Saiyan"],
    [2000, "Elite"],
    [500, "Regular"],
];
export function powerLevel(commits: number): string {
    return POWER_TIERS.find(([min]) => commits >= min)?.[1] ?? "Rookie";
}

/** Longest run of consecutive calendar days in a set of YYYY-MM-DD keys. */
export function longestStreak(days: Iterable<string>): number {
    const sorted = [...days].sort();
    let best = 0,
        cur = 0,
        prev: number | undefined;
    for (const k of sorted) {
        const t = Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10)));
        cur = prev !== undefined && t - prev === 86_400_000 ? cur + 1 : 1;
        best = Math.max(best, cur);
        prev = t;
    }
    return best;
}

const median = (xs: number[]): number | undefined => {
    if (xs.length === 0) return undefined;
    const s = [...xs].sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

export function aggregate(input: RecapInput): Recap {
    const { commits, prs, filesByPr, year } = input;
    const dates = commits.map((c) => new Date(c.at));
    const days = new Map<string, number>(),
        months = new Map<number, number>(),
        wd = new Map<number, number>(),
        hours = new Map<number, number>();
    for (const d of dates) {
        bump(days, dayKey(d));
        bump(months, d.getMonth());
        bump(wd, (d.getDay() + 6) % 7);
        bump(hours, d.getHours());
    }
    const repoCounts = new Map<string, number>(),
        kinds = new Map<string, number>();
    for (const c of commits) {
        bump(repoCounts, c.repo);
        const m = /^([a-z]+)(\([^)]*\))?!?:/i.exec(c.subject);
        if (m) bump(kinds, m[1].toLowerCase());
    }
    const ext = new Map<string, number>();
    for (const fl of Object.values(filesByPr))
        for (const e of fl) {
            const lang = LANG[e];
            if (lang !== undefined) bump(ext, lang);
        }
    const langTotal = [...ext.values()].reduce((a, b) => a + b, 0) || 1;
    const merged = prs.filter((p) => p.state === "MERGED");
    const big = merged.reduce<PrIn | undefined>(
        (best, p) => (best === undefined || (filesByPr[p.id]?.length ?? 0) > (filesByPr[best.id]?.length ?? 0) ? p : best),
        undefined,
    );
    const hoursToMerge = merged.filter((p) => p.closed !== undefined).map((p) => ((p.closed as number) - p.created) / 3_600_000);
    const med = median(hoursToMerge);
    const arr = (m: Map<number, number>, n: number): number[] => Array.from({ length: n }, (_, i) => m.get(i) ?? 0);
    return {
        year,
        ...input.profile,
        repos: input.repos,
        commits: commits.length,
        activeDays: days.size,
        longestStreak: longestStreak(days.keys()),
        filesChanged: Object.values(filesByPr).reduce((a, f) => a + f.length, 0),
        languages: top(ext, 4).map(([l, n]) => [l, Math.round((100 * n) / langTotal)]),
        topRepos: top(repoCounts, 5),
        topKinds: top(kinds, 5),
        monthCounts: arr(months, 12),
        weekdayCounts: arr(wd, 7),
        hourCounts: arr(hours, 24),
        dayCounts: Object.fromEntries(days),
        bestMonth: top(months, 1)[0] && MONTHS[top(months, 1)[0][0]],
        busiestWeekday: top(wd, 1)[0] && WEEKDAYS[top(wd, 1)[0][0]].slice(0, 3),
        busiestHour: top(hours, 1)[0]?.[0],
        busiestDay: top(days, 1)[0],
        prsOpened: prs.length,
        prsMerged: merged.length,
        prsDeclined: prs.filter((p) => p.state === "DECLINED").length,
        medianHoursToMerge: med === undefined ? undefined : Math.round(med * 10) / 10,
        reviewsApproved: input.reviewsApproved,
        biggestPr: big && { title: big.title, repo: big.repo, files: filesByPr[big.id]?.length ?? 0 },
        power: powerLevel(commits.length),
    };
}
