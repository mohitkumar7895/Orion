import mysql, { type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

declare global {
  var __orionMysqlPool: Pool | undefined;
  var __orionDbOfflineUntil: number | undefined;
}

function createPool(): Pool {
  return mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "orion",
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 15),
    maxIdle: 10,
    idleTimeout: 60000,
    queueLimit: 0,
    connectTimeout: 800,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    dateStrings: true,
    charset: "utf8mb4",
  });
}

export function getPool(): Pool {
  if (!globalThis.__orionMysqlPool) {
    globalThis.__orionMysqlPool = createPool();
  }
  return globalThis.__orionMysqlPool;
}

function isDbCircuitOpen(): boolean {
  return Boolean(globalThis.__orionDbOfflineUntil && Date.now() < globalThis.__orionDbOfflineUntil);
}

function tripDbCircuit(err: any) {
  const code = err?.code;
  if (
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    code === "ENOTFOUND" ||
    code === "PROTOCOL_CONNECTION_LOST" ||
    code === "ER_ACCESS_DENIED_ERROR" ||
    code === "ER_BAD_DB_ERROR"
  ) {
    // Fast-fail for 10 seconds so UI navigation stays instantaneous instead of waiting on TCP timeouts
    globalThis.__orionDbOfflineUntil = Date.now() + 10_000;
  }
}

export function resetDbCircuit() {
  globalThis.__orionDbOfflineUntil = 0;
}

export async function query<T = RowDataPacket>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  if (isDbCircuitOpen()) {
    throw new Error("DB_CIRCUIT_OPEN");
  }
  try {
    const pool = getPool();
    const [rows] = await pool.execute<RowDataPacket[]>(sql, params as any[]);
    globalThis.__orionDbOfflineUntil = 0;
    return rows as T[];
  } catch (err) {
    tripDbCircuit(err);
    throw err;
  }
}

export async function queryOne<T = RowDataPacket>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export async function execute(
  sql: string,
  params: unknown[] = []
): Promise<ResultSetHeader> {
  try {
    const pool = getPool();
    const [result] = await pool.execute<ResultSetHeader>(sql, params as any[]);
    globalThis.__orionDbOfflineUntil = 0;
    return result;
  } catch (err) {
    tripDbCircuit(err);
    throw err;
  }
}

export async function withTransaction<T>(
  fn: (conn: PoolConnection) => Promise<T>
): Promise<T> {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const res = await fn(conn);
    await conn.commit();
    return res;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export function getDbErrorMessage(err: any, fallback: string): string {
  switch (err?.code) {
    case "ER_NO_SUCH_TABLE":
      return "Database tables are not initialized. Please run `npm run db:setup`.";
    case "ER_BAD_DB_ERROR":
      return "Database `orion` does not exist. Please run `npm run db:setup`.";
    case "ER_ACCESS_DENIED_ERROR":
      return "Database authentication failed. Please verify DB_USER and DB_PASSWORD in .env.local.";
    case "ECONNREFUSED":
    case "ETIMEDOUT":
    case "ENOTFOUND":
      return "Unable to connect to MySQL. Please ensure the MySQL database server is running.";
    default:
      return fallback;
  }
}

export async function checkDbHealth(): Promise<{ ok: boolean; error?: string }> {
  try {
    resetDbCircuit();
    await query("SELECT 1 AS alive");
    const tables = await query("SHOW TABLES LIKE 'enquiries'");
    if (tables.length === 0) {
      return { ok: false, error: "Database schema is not initialized. Run `npm run db:setup`." };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || "Database connection failed" };
  }
}
