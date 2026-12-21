import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const target = path.join(__dirname, "generate-audio.mjs");
const extraArgs = process.argv.slice(2);
const hasLangArg = extraArgs.some((a) => a.startsWith("--lang="));
const args = hasLangArg ? extraArgs : ["--lang=te", ...extraArgs];

const res = spawnSync(process.execPath, [target, ...args], {
  stdio: "inherit",
});
process.exit(res.status ?? 1);
