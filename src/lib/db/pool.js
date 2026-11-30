import { Pool } from "pg";
import { createPoolConfig, describeDatabaseError, getDatabaseUrl } from "./config.js";

function createPool(connectionString) {
    const pool = new Pool(createPoolConfig(connectionString));
    pool.on("error", (error) => {
        const info = describeDatabaseError(error);
        console.error("Unexpected PostgreSQL pool error:", info.isConnectionError ? `${info.code}: ${info.hint}` : error);
    });
    return pool;
}

/**
 * Returns a singleton PostgreSQL connection pool, recreating it automatically if DATABASE_URL changes.
 */
export function getPool() {
    const connectionString = getDatabaseUrl();
    if (!globalThis.__kampusyncPool || globalThis.__kampusyncPoolUrl !== connectionString) {
        if (globalThis.__kampusyncPool) {
            globalThis.__kampusyncPool.end().catch(() => {});
        }
        globalThis.__kampusyncPool = createPool(connectionString);
        globalThis.__kampusyncPoolUrl = connectionString;
    }
    return globalThis.__kampusyncPool;
}

/**
 * Executes a parameterized SQL query using the shared PostgreSQL pool.
 */
export async function query(text, params = []) {
    return getPool().query(text, params);
}

/**
 * Verifies live PostgreSQL connectivity and returns safe database health metadata.
 */
export async function checkDatabaseConnection() {
    const startedAt = Date.now();
    const res = await query("SELECT current_database() AS database, now()::text AS server_time");
    return {
        connected: true,
        database: res.rows[0]?.database ?? null,
        serverTime: res.rows[0]?.server_time ?? null,
        latencyMs: Date.now() - startedAt,
    };
}
