#!/usr/bin/env node
import { createRequire } from "node:module";
import { boot } from "./server/boot.js";
import { wrappedCli } from "./server/wrapped-cli.js";
if (process.argv.includes("--version") || process.argv.includes("-v")) {
    const require = createRequire(import.meta.url);
    const pkg = require("../package.json") as { version: string };
    console.log(pkg.version);
    process.exit(0);
}
if (process.argv[2] === "wrapped") {
    wrappedCli(process.argv.slice(3)).catch((error: unknown) => {
        console.error("wrapped failed:", error instanceof Error ? error.message : String(error));
        process.exit(1);
    });
} else boot().catch((error: unknown) => {
    console.error("Fatal error in boot():", error);
    process.exit(1);
});
