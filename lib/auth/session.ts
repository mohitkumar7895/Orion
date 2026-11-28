import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { execute, query, queryOne } from "@/lib/db/pool";
import type { AdminUserSession } from "@/lib/types";

export const SESSION_COOKIE_NAME = "orion_admin_session";

const loginRateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = loginRateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    loginRateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (bucket.count >= maxAttempts) {
    return { allowed: false, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function hashSessionToken(token: string): string {
  const secret = process.env.SESSION_SECRET || "orion-one32-dev-fallback-secret-change-in-prod";
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

export async function createAdminSession(
  userId: number,
  ipAddress: string,
  userAgent: string
): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(token);
  const parsedTtl = Number(process.env.SESSION_TTL_HOURS || 24);
  const ttlHours = Number.isFinite(parsedTtl) && parsedTtl > 0 ? Math.floor(parsedTtl) : 24;
  const expiresAt = new Date(Date.now() + ttlHours * 3600 * 1000);

  await execute(
    `INSERT INTO admin_sessions (user_id, token_hash, ip_address, user_agent, expires_at)
     VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? HOUR))`,
    [userId, tokenHash, ipAddress.slice(0, 45), userAgent.slice(0, 500), ttlHours]
  );

  await execute(
    `UPDATE admin_users
     SET last_login_at = NOW(), last_login_ip = ?, failed_login_attempts = 0, locked_until = NULL
     WHERE id = ?`,
    [ipAddress.slice(0, 45), userId]
  );

  return { token, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  const secure = process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production";
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function revokeCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    try {
      await execute(
        "UPDATE admin_sessions SET revoked_at = NOW() WHERE token_hash = ?",
        [hashSessionToken(token)]
      );
    } catch {
      // Ignore DB errors during logout
    }
  }
  await clearSessionCookie();
}

export async function getAdminSession(): Promise<AdminUserSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const tokenHash = hashSessionToken(token);
    const session = await queryOne<{
      user_id: number;
      full_name: string;
      email: string;
      avatar_url: string | null;
      status: string;
    }>(
      `SELECT u.id AS user_id, u.full_name, u.email, u.avatar_url, u.status
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ?
         AND s.revoked_at IS NULL
         AND s.expires_at > NOW()
         AND u.status = 'active'
       LIMIT 1`,
      [tokenHash]
    );

    if (!session) return null;

    const roleRows = await query<{ slug: string }>(
      `SELECT r.slug
       FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = ?`,
      [session.user_id]
    );

    const permRows = await query<{ code: string }>(
      `SELECT DISTINCT p.code
       FROM user_roles ur
       JOIN role_permissions rp ON rp.role_id = ur.role_id
       JOIN permissions p ON p.id = rp.permission_id
       WHERE ur.user_id = ?`,
      [session.user_id]
    );

    return {
      id: session.user_id,
      full_name: session.full_name,
      email: session.email,
      avatar_url: session.avatar_url,
      roles: roleRows.map((r) => r.slug),
      permissions: permRows.map((p) => p.code),
    };
  } catch {
    return null;
  }
}

export function hasPermission(session: AdminUserSession | null, permission: string): boolean {
  if (!session) return false;
  if (session.roles.includes("admin") || session.roles.includes("super_admin")) return true;
  return session.permissions.includes(permission);
}

export async function requireAdmin(permission?: string): Promise<AdminUserSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  if (permission && !hasPermission(session, permission)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export async function logAuditEvent(params: {
  user?: AdminUserSession | null;
  action: string;
  module: string;
  entityId?: string | number | null;
  details?: Record<string, unknown>;
  ipAddress?: string;
}) {
  try {
    await execute(
      `INSERT INTO audit_logs (user_id, user_email, action, module, entity_id, details_json, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        params.user?.id ?? null,
        params.user?.email ?? null,
        params.action,
        params.module,
        params.entityId !== undefined && params.entityId !== null ? String(params.entityId) : null,
        params.details ? JSON.stringify(params.details) : null,
        params.ipAddress ?? null,
      ]
    );
  } catch {
    // Non-blocking audit logging
  }
}
