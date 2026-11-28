import { NextResponse, type NextRequest } from "next/server";
import { execute, getDbErrorMessage, queryOne, resetDbCircuit } from "@/lib/db/pool";
import {
  checkRateLimit,
  createAdminSession,
  hashPassword,
  logAuditEvent,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth/session";
import { loginSchema } from "@/lib/validations/schemas";
import { getClientIp } from "@/lib/utils";
import { readJsonBody } from "@/lib/utils/request";

interface AdminUserRow {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  status: string;
  failed_login_attempts: number;
  is_locked: number;
}

async function bootstrapInitialAdminIfEmpty(
  email: string,
  password: string
): Promise<AdminUserRow | null> {
  const countRow = await queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM admin_users");
  if (Number(countRow?.cnt ?? 0) > 0) {
    return null;
  }

  const initEmail = process.env.ADMIN_INIT_EMAIL?.trim().toLowerCase();
  const initPassword = process.env.ADMIN_INIT_PASSWORD;
  const initName = process.env.ADMIN_INIT_NAME?.trim() || "Orion Admin";

  if (!initEmail || !initPassword || initPassword.length < 10) {
    return null;
  }
  if (email !== initEmail || password !== initPassword) {
    return null;
  }

  const passwordHash = await hashPassword(initPassword);
  const res = await execute(
    "INSERT INTO admin_users (full_name, email, password_hash, status) VALUES (?, ?, ?, 'active')",
    [initName, initEmail, passwordHash]
  );

  await execute(
    `INSERT IGNORE INTO user_roles (user_id, role_id)
     SELECT ?, id FROM roles WHERE slug = 'admin' LIMIT 1`,
    [res.insertId]
  );

  return {
    id: res.insertId,
    full_name: initName,
    email: initEmail,
    password_hash: passwordHash,
    status: "active",
    failed_login_attempts: 0,
    is_locked: 0,
  };
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Please retry in ${rate.retryAfterSec} seconds.` },
      { status: 429 }
    );
  }

  const bodyResult = await readJsonBody(request);
  if (!bodyResult.ok) {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials payload." },
      { status: 400 }
    );
  }

  try {
    resetDbCircuit();
    const email = parsed.data.email.toLowerCase();
    let user = await queryOne<AdminUserRow>(
      `SELECT id, full_name, email, password_hash, status, failed_login_attempts,
              (locked_until IS NOT NULL AND locked_until > NOW()) AS is_locked
       FROM admin_users WHERE email = ? LIMIT 1`,
      [email]
    );

    if (!user) {
      user = await bootstrapInitialAdminIfEmpty(email, parsed.data.password);
    }

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (user.status !== "active") {
      return NextResponse.json({ error: "Account is inactive or locked. Contact a Super Admin." }, { status: 403 });
    }

    if (Number(user.is_locked) === 1) {
      return NextResponse.json(
        { error: "Account temporarily locked due to repeated failed attempts. Please try again later." },
        { status: 423 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.password_hash);
    if (!valid) {
      const nextFails = (user.failed_login_attempts || 0) + 1;
      if (nextFails >= 5) {
        await execute(
          "UPDATE admin_users SET failed_login_attempts = ?, locked_until = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?",
          [nextFails, user.id]
        );
      } else {
        await execute(
          "UPDATE admin_users SET failed_login_attempts = ?, locked_until = NULL WHERE id = ?",
          [nextFails, user.id]
        );
      }
      await logAuditEvent({
        action: "login_failed",
        module: "auth",
        entityId: user.id,
        details: { email, attempts: nextFails },
        ipAddress: ip,
      });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const { token, expiresAt } = await createAdminSession(
      user.id,
      ip,
      request.headers.get("user-agent") || ""
    );
    await setSessionCookie(token, expiresAt);

    await logAuditEvent({
      user: { id: user.id, full_name: user.full_name, email: user.email, avatar_url: null, roles: [], permissions: [] },
      action: "login_success",
      module: "auth",
      entityId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json({
      success: true,
      user: { id: user.id, full_name: user.full_name, email: user.email },
    });
  } catch (err: any) {
    console.error("[POST /api/auth/login] Authentication error:", err);
    return NextResponse.json(
      {
        error: getDbErrorMessage(
          err,
          "Authentication service unavailable. Please verify your MySQL database connection."
        ),
        code: err?.code,
      },
      { status: 503 }
    );
  }
}
