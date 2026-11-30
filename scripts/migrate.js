import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Pool } from "pg";
import { createPoolConfig, describeDatabaseError, getDatabaseUrl } from "../src/lib/db/config.js";
import { loadLocalEnv } from "./env.js";

async function run() {
    loadLocalEnv();
    const connectionString = getDatabaseUrl();
    const pool = new Pool(createPoolConfig(connectionString, { max: 2 }));
    const client = await pool.connect();
    try {
        await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version varchar(100) PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      );
    `);
        const migrationsDir = join(process.cwd(), "db", "migrations");
        const files = readdirSync(migrationsDir)
            .filter((f) => f.endsWith(".sql"))
            .sort();
        for (const file of files) {
            const existing = await client.query("SELECT 1 FROM schema_migrations WHERE version = $1", [file]);
            if (existing.rowCount && existing.rowCount > 0) {
                console.log(`[skip] ${file}`);
                continue;
            }
            const sql = readFileSync(join(migrationsDir, file), "utf-8");
            console.log(`[apply] ${file}...`);
            await client.query("BEGIN");
            try {
                await client.query(sql);
                await client.query("INSERT INTO schema_migrations (version) VALUES ($1)", [file]);
                await client.query("COMMIT");
                console.log(`[done] ${file}`);
            }
            catch (err) {
                await client.query("ROLLBACK");
                throw err;
            }
        }
        console.log("All migrations are up to date.");
    }
    finally {
        client.release();
        await pool.end();
    }
}
run().catch((err) => {
    const info = describeDatabaseError(err);
    if (info.isConnectionError) {
        console.error(`Migration failed [${info.code}]: ${info.userMessage}`);
        if (info.hint) {
            console.error(`Hint: ${info.hint}`);
        }
    }
    else {
        console.error("Migration failed:", err);
    }
    process.exit(1);
});
