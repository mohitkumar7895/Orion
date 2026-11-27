import { NextResponse, type NextRequest } from "next/server";
import { queryOne, execute } from "@/lib/db/pool";
import {
  checkRateLimit,
  createAdminSession,
  logAuditEvent,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth/session";
import { loginSchema } from "@/lib/validations/schemas";
import { getClientIp } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Please retry in ${rate.retryAfterSec} seconds.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials payload." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await queryOne<{
      id: number;
      full_name: string;
      email: string;
      password_hash: string;
      status: string;
      failed_login_attempts: number;
      locked_until: string | null;
    }>("SELECT * FROM admin_users WHERE email = ? LIMIT 1", [email]);

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (user.status !== "active") {
      return NextResponse.json({ error: "Account is inactive or locked. Contact a Super Admin." }, { status: 403 });
    }

    if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
      return NextResponse.json(
        { error: "Account temporarily locked due to repeated failed attempts. Please try again later." },
        { status: 423 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.password_hash);
    if (!valid) {
      const nextFails = (user.failed_login_attempts || 0) + 1;
      const lockUntil = nextFails >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
      await execute(
        "UPDATE admin_users SET failed_login_attempts = ?, locked_until = ? WHERE id = ?",
        [nextFails, lockUntil, user.id]
      );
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
    return NextResponse.json(
      { error: "Authentication service unavailable. Verify MySQL database connection.", detail: err?.code },
      { status: 500 }
    );
  }
}
