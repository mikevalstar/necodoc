// `pnpm typecheck` for the docs site (ADR 0010). Runs `astro sync`, then TypeScript 7.1+ with
// the Astro content mapper, and fails only on errors in this app's own files.
//
// starlight-openapi ships TypeScript source that doesn't pass our strict options, and
// skipLibCheck only skips .d.ts files. `astro check` used to report project files only, so this
// keeps that behaviour: diagnostics under node_modules are counted but not fatal.

import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const run = (args: string[]) =>
  spawnSync("pnpm", ["exec", ...args], {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });

const sync = run(["astro", "sync"]);
process.stdout.write(sync.stdout);
if (sync.status !== 0) process.exit(sync.status ?? 1);

const tsc = run(["tsc", "--noEmit", "--runExternalCode", "--pretty", "false"]);
if (tsc.status === 0) process.exit(0);

// Each diagnostic starts unindented; indented lines continue the one above.
const diagnostics: string[] = [];
for (const line of tsc.stdout.split("\n")) {
  if (line === "") continue;
  if (/^\s/.test(line) && diagnostics.length > 0)
    diagnostics[diagnostics.length - 1] += `\n${line}`;
  else diagnostics.push(line);
}
const isDependency = (d: string) => /(^|\/)node_modules\//.test(d.split("(")[0] ?? "");
const own = diagnostics.filter((d) => !isDependency(d));
const skipped = diagnostics.length - own.length;

if (own.length > 0) console.error(own.join("\n"));
if (skipped > 0) console.error(`(${skipped} diagnostics in node_modules not counted)`);
// A tsc failure that printed no diagnostics (bad config, crash) still fails.
process.exit(own.length > 0 || diagnostics.length === 0 ? 1 : 0);
