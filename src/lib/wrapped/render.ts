import { CARD_CSS, FAVICON, STORY_CSS, STORY_JS } from "./assets.js";
import { WEEKDAYS, type Recap } from "./stats.js";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v: number): string => v.toLocaleString("en-US");
const THEMES = ["#3dd65a", "#f4efe6", "#9be8a8", "#3333ff", "#ff4fa3"];
const LANG_COLORS = ["#d4ff3a", "#ff4fa3", "#c9b6ff", "#ff6a1f"];

/** GitHub-style year grid, column-major, 53 weeks; quiet days get the `z` class. */
function heat(r: Recap): string {
    const max = Math.max(1, ...Object.values(r.dayCounts));
    const jan1 = new Date(r.year, 0, 1);
    const offset = (jan1.getDay() + 6) % 7;
    const cells = Array.from({ length: 371 }, (_, k) => {
        const d = new Date(r.year, 0, 1 + k - offset);
        const key = `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const c = d.getFullYear() === r.year ? (r.dayCounts[key] ?? 0) : 0;
        return c === 0 ? `<b class="z"></b>` : `<b style="--h:${(0.25 + (0.75 * c) / max).toFixed(2)}"></b>`;
    });
    return `<div class=heat>${cells.join("")}</div>`;
}

const avatar = (r: Recap): string =>
    r.avatar === "" && r.avatarUrl === undefined
        ? ""
        : r.avatarUrl === undefined
          ? `<img class=av src="${r.avatar}">`
          : `<img class=av src="${esc(r.avatarUrl)}" onerror="this.onerror=null;this.src='${r.avatar}'">`;
const head = (r: Recap, withAvatar: boolean): string =>
    `<div class=head>${withAvatar ? avatar(r) : ""}<div><h1>My ${String(r.year)}</h1><span class=tag>@${esc(r.user)}</span></div></div>`;

function bento(r: Recap): string {
    const max = Math.max(1, ...r.monthCounts);
    const bars = r.monthCounts
        .map((v) => `<i style="height:${String(Math.max(4, Math.floor((100 * v) / max)))}%" class="${v === max ? "hi" : ""}"></i>`)
        .join("");
    const seg = r.languages.map(([, p], i) => `<span style="flex:${String(p)};background:${LANG_COLORS[i]}"></span>`).join("");
    const leg = r.languages.map(([l, p], i) => `<em><u style="background:${LANG_COLORS[i]}"></u>${esc(l)} ${String(p)}%</em>`).join("");
    return `<div class="card on">${head(r, true)}
<div class="g g2"><div class="t lime big"><small>COMMITS</small><strong>${num(r.commits)}</strong><div class=bars>${bars}</div></div>
<div class="t pink big"><small>STREAK</small><strong>${String(r.longestStreak)}</strong>days in a row</div></div>
<div class="g g3"><div class="t lav"><small>BEST MONTH</small><strong style="font-size:17px">${r.bestMonth ?? "-"}</strong></div>
<div class="t org"><small>BEST DAY</small><strong>${r.busiestWeekday ?? "-"}</strong></div>
<div class="t blue"><small>PRS MERGED</small><strong>${num(r.prsMerged)}</strong></div></div>
<div class=lh><span>LANGUAGES</span><b>${esc(r.languages[0]?.[0] ?? "-")}</b></div><div class=bar>${seg}</div><div class=leg>${leg}</div>
<div class=pl><span>POWER LEVEL</span><b>${r.power}</b></div>
${heat(r)}
<div class=foot><span>${num(r.filesChanged)} files shipped</span><span>${esc(r.name)}</span></div></div>`;
}

function listCard(r: Recap): string {
    const rows: [string, string, string][] = [
        ["Commits", num(r.commits), "a"],
        ["Longest streak", `${String(r.longestStreak)} days`, "b"],
        ["Best month", r.bestMonth ?? "-", "c"],
        ["Best day", r.busiestWeekday ?? "-", "d"],
        ["PRs merged", num(r.prsMerged), "e"],
        ["Top language", r.languages[0]?.[0] ?? "-", "a"],
        ["Power level", r.power, "b"],
    ];
    const body = rows
        .map(
            ([k, v, c]) =>
                `<div class=row2 style="background:var(--${c});${c === "e" ? "color:#fff" : ""}"><span>${k}</span><b>${esc(v)}</b></div>`,
        )
        .join("");
    return `<div class="card lst">${head(r, false)}${body}</div>`;
}

const poster = (r: Recap): string =>
    `<div class="card"><div class=pst><small>COMMITS · ${String(r.year)}</small><div class=n>${num(r.commits)}</div>` +
    `<div>${String(r.activeDays)} active days · ${String(r.longestStreak)} day streak<br>${esc(r.name)}</div>${heat(r)}</div></div>`;

interface Sticker {
    color: string;
    pos: string;
}
function slide(
    bg: string,
    fg: "lt" | "dk",
    watermark: string,
    label: string,
    big: string,
    text: string,
    tag: string,
    sticker?: Sticker,
): string {
    const tagSide = sticker?.pos.includes("right") === true ? "left:22px;text-align:left" : "right:22px";
    const wm = Array.from({ length: 3 }, () => `${watermark} `.repeat(6)).join("<br>");
    const size = Math.min(84, Math.floor(318 / (Math.max(big.length, 1) * 0.64)));
    return (
        `<section class="sl ${fg}" style="background:${bg}"><div class=wm>${wm}</div><small>${label}</small><div class=num style="font-size:${String(size)}px">${big}</div><h2>${text}</h2>` +
        `${tag === "" ? "" : `<div class=tg style='${tagSide}'>${tag}</div>`}${sticker === undefined ? "" : `<div class=stk style="background:${sticker.color};${sticker.pos}"></div>`}</section>`
    );
}

export function renderRecap(r: Recap): string {
    const maxWd = Math.max(1, ...r.weekdayCounts);
    const weekdays = WEEKDAYS.map((w, i) => `<li class="${r.weekdayCounts[i] === maxWd ? "me" : ""}">${w}</li>`).join("");
    const perDay = Math.round(r.commits / Math.max(r.activeDays, 1));
    const [busyDay, busyCount] = r.busiestDay ?? ["-", 0];
    const merge = r.medianHoursToMerge === undefined ? "-" : `${String(r.medianHoursToMerge)} h`;
    const br = "right:-14px;bottom:-14px",
        bl = "left:-14px;bottom:-14px";
    const big = r.biggestPr;
    const intro =
        `<section class="sl lt" style="background:#3dd65a">${avatar(r)}<small style="margin-top:auto">YOUR YEAR IN CODE</small>` +
        `<div class=num style="font-size:64px">${String(r.year)}</div><h2>${esc(r.name)}<br><span style="font-weight:400;font-family:inherit;font-size:13px">@${esc(r.user)} · ${String(r.repos)} repos</span></h2></section>`;
    const fin =
        `<section class="sl dk fin" data-t=0 style="padding-top:84px"><div class=vs>${bento(r)}${listCard(r)}${poster(r)}</div>` +
        `<div class=ctl><div class=nm id=nm>BENTO</div><div class=sdots id=sd><i class=on></i><i></i><i></i></div><div class=dots id=cd>${THEMES.map((c, k) => `<button data-t=${String(k)} style="background:${c}"></button>`).join("")}</div></div></section>`;
    const slides = [
        intro,
        slide(
            "#3333ff",
            "dk",
            "streak",
            "LONGEST STREAK",
            `${String(r.longestStreak)} days`,
            "And you've been on fire.",
            "DAYS IN A ROW,<br>NO BREAKS",
            { color: "#ff4fa3", pos: br },
        ),
        slide(
            "#ff4fa3",
            "lt",
            "git commit",
            "TOTAL COMMITS",
            num(r.commits),
            `Typing, clicking, shipping. That's ${String(perDay)} commits a day.`,
            "THAT'S A LOT<br>OF CODE SHIPPED",
            { color: "#ff6a1f", pos: bl },
        ),
        slide(
            "#c9b6ff",
            "lt",
            "peak day",
            "PEAK PERFORMANCE DAY",
            "",
            `We analyzed your patterns.<ol>${weekdays}</ol>`,
            `BUSIEST: ${busyDay}<br>${String(busyCount)} COMMITS`,
            { color: "#0b0b0b", pos: br },
        ),
        slide("#d4ff3a", "lt", "files", "FILES IN MERGED PRS", num(r.filesChanged), "touched across everything you shipped.", "", {
            color: "#3333ff",
            pos: br,
        }),
        slide(
            "#ff6a1f",
            "lt",
            "pull request",
            "PULL REQUESTS",
            num(r.prsOpened),
            `${String(r.prsMerged)} merged, ${String(r.prsDeclined)} declined. Median merge ${merge}.`,
            `YOU APPROVED<br>${String(r.reviewsApproved)} OF OTHERS`,
            { color: "#d4ff3a", pos: bl },
        ),
        slide(
            "#0b0b0b",
            "dk",
            "top repos",
            "WHERE YOU LIVED",
            "",
            r.topRepos.map(([n, c]) => `<div class=row><span>${esc(n)}</span><span>${String(c)}</span></div>`).join(""),
            "",
        ),
        slide(
            "#f4efe6",
            "lt",
            "biggest",
            "BIGGEST PR",
            big === undefined ? "" : num(big.files),
            big === undefined ? "" : `files, in ${esc(big.repo)}: ${esc(big.title)}`,
            "",
            { color: "#ff4fa3", pos: br },
        ),
        fin,
    ];
    const arrowL = `<svg viewBox="0 0 24 24"><path d="M19 12H5M11 5l-7 7 7 7"/></svg>`;
    const arrowR = `<svg viewBox="0 0 24 24"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`;
    return `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Bitbucket Wrapped ${String(r.year)}</title><link rel=icon href="${FAVICON}"><style>${CARD_CSS}${STORY_CSS}</style>
<div class=stage><button class=arrow id=pv aria-label=Previous>${arrowL}</button><div class=phone><div class=pbars></div>
<div class=top id=top><span><b></b>BITBUCKET WRAPPED</span><em>@${esc(r.user)}</em></div>${slides.join("")}</div><button class=arrow id=nx aria-label=Next>${arrowR}</button></div>
<script>${STORY_JS}</script>`;
}
