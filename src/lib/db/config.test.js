import { describe, expect, it } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
    createPoolConfig,
    describeDatabaseError,
    getDatabaseUrl,
    normalizeDatabaseUrl,
} from "./config.js";
import { loadEnvFile } from "../../../scripts/env.js";

describe("Database Connection Configuration", () => {
    it("percent-encodes unescaped special characters in password without double-encoding", () => {
        expect(normalizeDatabaseUrl("postgresql://postgres:Al!f@h123@localhost:5432/kampusync_db"))
            .toBe("postgresql://postgres:Al!f%40h123@localhost:5432/kampusync_db");

        expect(normalizeDatabaseUrl("postgresql://postgres:Al!f%40h123@localhost:5432/kampusync_db"))
            .toBe("postgresql://postgres:Al!f%40h123@localhost:5432/kampusync_db");

        expect(normalizeDatabaseUrl("postgresql://postgres:p#ss?1@localhost:5432/kampusync_db?sslmode=disable"))
            .toBe("postgresql://postgres:p%23ss%3F1@localhost:5432/kampusync_db?sslmode=disable");

        expect(normalizeDatabaseUrl("postgresql://postgres:plainpass@localhost:5432/kampusync_db?app=a@b"))
            .toBe("postgresql://postgres:plainpass@localhost:5432/kampusync_db?app=a@b");
    });

    it("throws MISSING_DATABASE_URL when DATABASE_URL is absent", () => {
        expect(() => getDatabaseUrl({})).toThrow(/DATABASE_URL is not set/);
        try {
            getDatabaseUrl({});
        }
        catch (err) {
            const info = describeDatabaseError(err);
            expect(info.isConnectionError).toBe(true);
            expect(info.code).toBe("MISSING_DATABASE_URL");
        }
    });

    it("builds pool config with timeout defaults and normalized URL", () => {
        const cfg = createPoolConfig("postgresql://postgres:Al!f@h123@localhost:5432/kampusync_db");
        expect(cfg.connectionString).toBe("postgresql://postgres:Al!f%40h123@localhost:5432/kampusync_db");
        expect(cfg.connectionTimeoutMillis).toBe(5_000);
        expect(cfg.max).toBe(10);
    });

    it("loads .env.local entries safely without overwriting existing vars", () => {
        const dir = mkdtempSync(join(tmpdir(), "kampusync-env-"));
        try {
            writeFileSync(join(dir, ".env.local"), [
                "# comment",
                "DATABASE_URL=\"postgresql://postgres:Al!f@h123@localhost:5432/kampusync_db\"",
                "EXISTING_KEY=from-file",
            ].join("\n"));
            const env = { EXISTING_KEY: "keep-me" };
            loadEnvFile(".env.local", env, dir);
            expect(env.DATABASE_URL).toBe("postgresql://postgres:Al!f@h123@localhost:5432/kampusync_db");
            expect(env.EXISTING_KEY).toBe("keep-me");
        }
        finally {
            rmSync(dir, { recursive: true, force: true });
        }
    });

    it("maps PostgreSQL connection failures without exposing credentials", () => {
        expect(describeDatabaseError({ code: "ECONNREFUSED" })).toMatchObject({
            isConnectionError: true,
            code: "ECONNREFUSED",
        });
        expect(describeDatabaseError({ code: "28P01" })).toMatchObject({
            isConnectionError: true,
            code: "28P01",
        });
        expect(describeDatabaseError({ code: "3D000" })).toMatchObject({
            isConnectionError: true,
            code: "3D000",
        });
        expect(describeDatabaseError(new Error("random bug"))).toMatchObject({
            isConnectionError: false,
        });
    });
});
