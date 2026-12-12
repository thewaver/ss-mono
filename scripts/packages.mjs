import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = fileURLToPath(new URL("..", import.meta.url));

export const PUBLISH_ORDER = [
    "utils",
    "components",
    "components-solid",
    "components-react",
    "components-vue",
    "components-svelte",
];

export const readManifest = (dir) => readFileSync(`${REPO_ROOT}/${dir}/package.json`, "utf8");

export const run = (command) => execSync(command, { cwd: REPO_ROOT, stdio: "inherit" });
