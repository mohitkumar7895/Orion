import { NextResponse, type NextRequest } from "next/server";
import { execute, queryOne } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { deleteStoredFile } from "@/lib/services/storage-service";
import { getClientIp } from "@/lib/utils";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("media.manage");
    const { id } = await params;
    const body = await request.json();

    await execute(
      `UPDATE media_library
       SET title = ?, alt_text = ?, caption = ?, category = ?, focal_point_x = ?, focal_point_y = ?
       WHERE id = ?`,
      [
        String(body.title || ""),
        body.alt_text ?? null,
        body.caption ?? null,
        String(body.category || "general"),
        Number(body.focal_point_x ?? 50),
        Number(body.focal_point_y ?? 50),
        Number(id),
      ]
    );

    await logAuditEvent({ user: admin, action: "update_media", module: "media", entityId: id, ipAddress: getClientIp(request.headers) });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to update media metadata." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("media.manage");
    const { id } = await params;
    const item = await queryOne<{ id: number; file_path: string }>(
      "SELECT id, file_path FROM media_library WHERE id = ? LIMIT 1",
      [Number(id)]
    );
    if (!item) return NextResponse.json({ error: "Media item not found." }, { status: 404 });

    await execute("DELETE FROM media_library WHERE id = ?", [item.id]);
    await deleteStoredFile(item.file_path).catch(() => {});

    await logAuditEvent({ user: admin, action: "delete_media", module: "media", entityId: id, ipAddress: getClientIp(request.headers) });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to delete media." }, { status: 500 });
  }
}
