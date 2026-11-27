import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession, logAuditEvent, revokeCurrentSession } from "@/lib/auth/session";
import { getClientIp } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  await revokeCurrentSession();
  if (session) {
    await logAuditEvent({
      user: session,
      action: "logout",
      module: "auth",
      entityId: session.id,
      ipAddress: getClientIp(request.headers),
    });
  }
  return NextResponse.json({ success: true });
}
