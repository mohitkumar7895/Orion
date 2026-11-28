import mysql, { type Pool, type PoolConnection, type PoolOptions, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

declare global {
  var __orionMysqlPool: Pool | undefined;
  var __orionDbOfflineUntil: number | undefined;
}

function envTrim(...names: string[]): string | undefined {
  for (const name of names) {
    const v = process.env[name];
    if (v !== undefined) {
      const trimmed = v.trim();
      if (trimmed.length > 0) return trimmed;
    }
  }
  return undefined;
}

export function resolveDbConfig(): PoolOptions {
  const rawUrl = envTrim("DATABASE_URL", "MYSQL_URL", "MYSQL_PUBLIC_URL", "DB_URL");
  let host = envTrim("DB_HOST", "MYSQL_HOST", "MYSQLHOST") || "127.0.0.1";
  let port = Number(envTrim("DB_PORT", "MYSQL_PORT", "MYSQLPORT") || 3306);
  let user = envTrim("DB_USER", "DB_USERNAME", "MYSQL_USER", "MYSQLUSER") || "root";
  let password =
    process.env.DB_PASSWORD ??
    process.env.DB_PASS ??
    process.env.MYSQL_PASSWORD ??
    process.env.MYSQLPASSWORD ??
    "";
  let database = envTrim("DB_NAME", "DB_DATABASE", "MYSQL_DATABASE", "MYSQLDATABASE") || "orion";
  let sslEnabled = envTrim("DB_SSL", "MYSQL_SSL") === "true";

  // Handle accidental host:port in DB_HOST (e.g. "db.example.com:3306")
  if (host.includes(":") && !host.startsWith("[")) {
    const [h, p] = host.split(":");
    if (h) host = h.trim();
    if (p && Number(p) > 0) port = Number(p);
  }

  // Allow connection-string deployments (Railway, PlanetScale, TiDB, Aiven, etc.)
  if (rawUrl && !envTrim("DB_HOST", "MYSQL_HOST", "MYSQLHOST")) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.hostname) host = parsed.hostname;
      if (parsed.port) port = Number(parsed.port);
      if (parsed.username) user = decodeURIComponent(parsed.username);
      if (parsed.password) password = decodeURIComponent(parsed.password);
      const dbPath = parsed.pathname.replace(/^\//, "");
      if (dbPath) database = dbPath;
      const sslParam = parsed.searchParams.get("ssl") || parsed.searchParams.get("sslmode");
      if (sslParam && sslParam !== "false" && sslParam !== "disable") {
        sslEnabled = true;
      }
    } catch {
      // Fall back to discrete DB_* variables if URL parsing fails
    }
  }

  const isLocal = host === "127.0.0.1" || host === "localhost" || host === "::1";
  const defaultTimeout = isLocal ? 1200 : 5000;

  const config: PoolOptions = {
    host,
    port: Number.isFinite(port) && port > 0 ? port : 3306,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: Number(envTrim("DB_CONNECTION_LIMIT") || 15),
    maxIdle: 10,
    idleTimeout: 60000,
    queueLimit: 0,
    connectTimeout: Number(envTrim("DB_CONNECT_TIMEOUT") || defaultTimeout),
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    dateStrings: true,
    charset: "utf8mb4",
  };

  if (sslEnabled) {
    config.ssl = {
      rejectUnauthorized: envTrim("DB_SSL_REJECT_UNAUTHORIZED") !== "false",
    };
  }

  return config;
}

function createPool(): Pool {
  return mysql.createPool(resolveDbConfig());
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
  if (isDbCircuitOpen()) {
    throw new Error("DB_CIRCUIT_OPEN");
  }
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
  if (isDbCircuitOpen()) {
    throw new Error("DB_CIRCUIT_OPEN");
  }
  let conn: PoolConnection;
  try {
    const pool = getPool();
    conn = await pool.getConnection();
    globalThis.__orionDbOfflineUntil = 0;
  } catch (err) {
    tripDbCircuit(err);
    throw err;
  }
  try {
    await conn.beginTransaction();
    const res = await fn(conn);
    await conn.commit();
    return res;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export function getDbErrorMessage(err: any, fallback: string): string {
  if (err?.message === "DB_CIRCUIT_OPEN") {
    return "Database is temporarily unavailable. Please verify your MySQL connection and retry.";
  }
  switch (err?.code) {
    case "ER_NO_SUCH_TABLE":
      return "Database tables are not initialized. Please run `npm run db:setup` or import database/orion.sql.";
    case "ER_BAD_DB_ERROR":
      return "Target MySQL database does not exist. Please create it or run `npm run db:setup`.";
    case "ER_ACCESS_DENIED_ERROR":
      return "Database authentication failed. Please verify DB_USER, DB_PASSWORD, and remote host access in environment variables.";
    case "HANDSHAKE_SSL_ERROR":
    case "ER_SECURE_TRANSPORT_REQUIRED":
      return "MySQL requires TLS/SSL. Set DB_SSL=true in environment variables.";
    case "ECONNREFUSED":
    case "ETIMEDOUT":
    case "ENOTFOUND":
    case "PROTOCOL_CONNECTION_LOST":
    case "ECONNRESET":
      return "Unable to connect to MySQL. Please verify DB_HOST, DB_PORT, and firewall/remote access.";
    default:
      return fallback;
  }
}

export async function checkDbHealth(): Promise<{ ok: boolean; error?: string }> {
  try {
    resetDbCircuit();
    await query("SELECT 1 AS alive");
    const tables = await query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name IN ('enquiries', 'admin_users')"
    );
    if (tables.length < 2) {
      return { ok: false, error: "Database schema is incomplete. Run `npm run db:setup` or import database/orion.sql." };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || "Database connection failed" };
  }
}
