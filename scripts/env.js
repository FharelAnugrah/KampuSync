import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Loads key=value pairs from a local env file into targetEnv without overriding existing values.
 */
export function loadEnvFile(filename, targetEnv = process.env, cwd = process.cwd()) {
    const filepath = join(cwd, filename);
    if (!existsSync(filepath)) {
        return;
    }
    const lines = readFileSync(filepath, "utf-8").split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) {
            continue;
        }
        const eqIndex = trimmed.indexOf("=");
        if (eqIndex <= 0) {
            continue;
        }
        const key = trimmed.slice(0, eqIndex).trim();
        const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
        if (!targetEnv[key]) {
            targetEnv[key] = val;
        }
    }
}

/**
 * Loads standard Next.js env files (.env.local then .env) for standalone Node CLI scripts.
 */
export function loadLocalEnv(targetEnv = process.env, cwd = process.cwd()) {
    loadEnvFile(".env.local", targetEnv, cwd);
    loadEnvFile(".env", targetEnv, cwd);
}
