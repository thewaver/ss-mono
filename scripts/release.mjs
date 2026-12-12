import { exec, execSync } from "node:child_process";
import { promisify } from "node:util";

import { PUBLISH_ORDER, REPO_ROOT, readManifest, run } from "./packages.mjs";

const IS_RESUME = process.argv.includes("--resume");
const BUMP_ARGS = process.argv.slice(2).join(" ");

const execAsync = promisify(exec);

const getIsLoggedIn = () => {
    try {
        execSync("npm whoami", { cwd: REPO_ROOT, stdio: "pipe" });

        return true;
    } catch (error) {
        if (/E401|ENEEDAUTH/.test(String(error.stderr))) return false;

        throw new Error(`Could not ask npm who is logged in:\n${error.stderr}`);
    }
};

const fetchIsPublished = async ({ name, version }) => {
    try {
        const { stdout } = await execAsync(`npm view ${name}@${version} version`, { cwd: REPO_ROOT });

        return stdout.trim() !== "";
    } catch (error) {
        if (String(error.stderr).includes("E404")) return false;

        throw new Error(`Could not ask npm for ${name}@${version}:\n${error.stderr}`);
    }
};

const fetchUnpublished = async () => {
    const packages = PUBLISH_ORDER.map((dir) => {
        const { name, version } = JSON.parse(readManifest(dir));

        return { dir, name, version };
    });
    const flags = await Promise.all(packages.map(fetchIsPublished));

    return packages.filter((_, index) => !flags[index]);
};

const publishAll = (packages) => {
    for (const [index, { dir, name, version }] of packages.entries()) {
        console.log(`\nPublishing ${name}@${version} (${index + 1} of ${packages.length})…\n`);

        try {
            run(`npm publish -w ${dir}`);
        } catch {
            const left = packages.slice(index).map((pkg) => `  ${pkg.name}@${pkg.version}`);

            throw new Error(
                `Publishing stopped. Not published yet:\n\n${left.join("\n")}\n\nTo publish only these: npm run release:resume`,
            );
        }
    }
};

const release = async () => {
    if (!getIsLoggedIn()) {
        console.log("\nNot logged in to npm. Logging in…\n");
        run("npm login");
    }

    if (!IS_RESUME) run(`node scripts/prePublish.mjs ${BUMP_ARGS}`);

    const packages = await fetchUnpublished();

    if (packages.length === 0) {
        console.log("\nEvery package is already on npm at its current version. Nothing to publish.");

        return;
    }

    if (IS_RESUME) {
        console.log("\nBuilding…\n");
        run("npm run build");
    }

    publishAll(packages);

    console.log("\nReleased:\n");

    for (const { name, version } of packages) console.log(`  ${name}@${version}`);
};

try {
    await release();
} catch (error) {
    console.error(`\n${error.message}`);
    process.exitCode = 1;
}
