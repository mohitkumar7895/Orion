import { NextResponse } from "next/server";
import { checkDbHealth } from "@/lib/db/pool";

export async function GET() {
  const db = await checkDbHealth();
  return NextResponse.json({
    status: db.ok ? "healthy" : "degraded",
    database: db.ok ? "connected" : "disconnected",
    error: db.ok ? undefined : db.error,
    timestamp: new Date().toISOString(),
  });
}
