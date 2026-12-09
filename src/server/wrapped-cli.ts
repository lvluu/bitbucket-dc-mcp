import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "dotenv";
import { initClient } from "#lib/client.js";
import { loadConfig } from "#lib/config.js";
import { collectRecap } from "#lib/wrapped/collect.js";
import { renderRecap } from "#lib/wrapped/render.js";

const flag = (args: string[], name: string): string | undefined => {
    const i = args.indexOf(name);
    return i === -1 ? undefined : args[i + 1];
};

/** `bitbucket-dc-mcp wrapped [--year Y] [--out FILE] [--json] [--open]`: write the year recap and exit. */
export async function wrappedCli(args: string[]): Promise<void> {
    config();
    initClient(loadConfig());
    const year = Number(flag(args, "--year") ?? new Date().getFullYear());
    console.error(`Collecting ${String(year)} from Bitbucket (a few minutes on a big server)...`);
    const recap = await collectRecap(year, (m) => {
        console.error(m);
    });
    if (args.includes("--json")) {
        console.log(JSON.stringify(recap));
        return;
    }
    const out = resolve(flag(args, "--out") ?? `bitbucket-wrapped-${String(year)}.html`);
    writeFileSync(out, renderRecap(recap));
    console.log(out);
    if (args.includes("--open")) {
        const opener = process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open";
        spawn(opener, [out], { stdio: "ignore", detached: true }).unref();
    }
}
