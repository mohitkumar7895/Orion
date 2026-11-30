import { NextResponse } from "next/server";
import { checkDbHealth } from "@/lib/db/pool";
import { isSmtpConfigured } from "@/lib/services/email-service";

export async function GET() {
  const db = await checkDbHealth();
  return NextResponse.json({
    status: db.ok ? "healthy" : "degraded",
    database: db.ok ? "connected" : "disconnected",
    smtp: isSmtpConfigured() ? "configured" : "unconfigured",
    error: db.ok ? undefined : db.error,
    timestamp: new Date().toISOString(),
  });
}
