import { describe, expect, test } from "bun:test";
import { aggregate, longestStreak, powerLevel, type RecapInput } from "./stats.js";
import { renderRecap } from "./render.js";

const at = (y: number, m: number, d: number, h = 12): number => new Date(y, m - 1, d, h).getTime();
const input: RecapInput = {
    year: 2026,
    repos: 2,
    reviewsApproved: 3,
    profile: { user: "ada", name: "Ada <Lovelace>", avatar: "" },
    commits: [
        { repo: "a", at: at(2026, 3, 2), subject: "feat(x): one" },
        { repo: "a", at: at(2026, 3, 3), subject: "fix: two" },
        { repo: "b", at: at(2026, 3, 4), subject: "docs: three" },
        { repo: "a", at: at(2026, 3, 9), subject: "no prefix" },
    ],
    prs: [
        { id: 1, title: "big", repo: "a", state: "MERGED", created: at(2026, 3, 2, 0), closed: at(2026, 3, 2, 2) },
        { id: 2, title: "small", repo: "b", state: "MERGED", created: at(2026, 3, 3, 0), closed: at(2026, 3, 3, 4) },
        { id: 3, title: "no", repo: "b", state: "DECLINED", created: at(2026, 3, 4) },
    ],
    filesByPr: { 1: [".ts", ".ts", ".java", ".md"], 2: [".py"] },
};

describe("aggregate", () => {
    const r = aggregate(input);
    test("counts commits, active days and streak", () => {
        expect(r.commits).toBe(4);
        expect(r.activeDays).toBe(4);
        expect(r.longestStreak).toBe(3);
        expect(r.topRepos[0]).toEqual(["a", 3]);
        expect(r.topKinds.map((k) => k[0]).sort()).toEqual(["docs", "feat", "fix"]);
    });
    test("language share is over code files only (md ignored)", () => {
        expect(r.languages).toEqual([
            ["TypeScript", 50],
            ["Java", 25],
            ["Python", 25],
        ]);
        expect(r.filesChanged).toBe(5);
    });
    test("PR numbers, median merge time and biggest PR", () => {
        expect([r.prsOpened, r.prsMerged, r.prsDeclined]).toEqual([3, 2, 1]);
        expect(r.medianHoursToMerge).toBe(3);
        expect(r.biggestPr).toEqual({ title: "big", repo: "a", files: 4 });
    });
    test("an empty year does not throw", () => {
        const e = aggregate({ ...input, commits: [], prs: [], filesByPr: {} });
        expect(e.commits).toBe(0);
        expect(e.bestMonth).toBeUndefined();
        expect(e.power).toBe("Rookie");
        expect(renderRecap(e)).toContain("<!doctype html>");
    });
});

test("longestStreak spans month ends", () => {
    expect(longestStreak(["2026-01-31", "2026-02-01", "2026-02-02", "2026-02-10"])).toBe(3);
    expect(longestStreak([])).toBe(0);
});

test("powerLevel tiers up to Ultra Instinct", () => {
    expect([0, 500, 2000, 4000, 6000, 8000, 10000, 15000, 20000].map(powerLevel)).toEqual([
        "Rookie",
        "Regular",
        "Elite",
        "Super Saiyan",
        "Super Saiyan 2",
        "Super Saiyan 3",
        "Super Saiyan God",
        "Super Saiyan Blue",
        "Ultra Instinct",
    ]);
});

describe("renderRecap", () => {
    const html = renderRecap(aggregate(input));
    test("escapes the name and has all slides, the favicon and 3 final styles", () => {
        expect(html).toContain("Ada &lt;Lovelace&gt;");
        expect(html).not.toContain("Ada <Lovelace>");
        expect(html.match(/class="sl /g)?.length).toBe(9);
        expect(html).toContain("rel=icon");
        expect(html.match(/class="card/g)?.length).toBe(3);
    });
});

describe("paged", () => {
    // Bitbucket answers the last partial page of a 1001-file PR with isLastPage:false and nextPageStart:null.
    test("stops on a null nextPageStart instead of restarting at page 0", async () => {
        const starts: unknown[] = [];
        const pages = [
            { values: [1, 2], isLastPage: false, nextPageStart: 2 },
            { values: [3], isLastPage: false, nextPageStart: null },
        ];
        const client = {
            get: (_path: string, cfg: { params: { start?: number } }) => {
                starts.push(cfg.params.start);
                return Promise.resolve({ data: pages[starts.length - 1] ?? { values: [], isLastPage: true } });
            },
        };
        const { paged, collect } = await import("./collect.js");
        // oxlint-disable-next-line typescript/no-explicit-any
        const got = await collect(paged<number>(client as any, "/x", {}));
        expect(got).toEqual([1, 2, 3]);
        expect(starts).toEqual([0, 2]);
    });
});
