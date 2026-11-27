import { NextResponse, type NextRequest } from "next/server";
import { execute, queryOne } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { saveUploadedFile } from "@/lib/services/storage-service";
import { getClientIp } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin("media.manage");
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach a valid file." }, { status: 400 });
    }

    const category = String(formData.get("category") || "general");
    const title = String(formData.get("title") || file.name.replace(/\.[^.]+$/, ""));
    const altText = String(formData.get("alt_text") || `Orion One32 — ${title}`);
    const replaceId = formData.get("replace_id") ? Number(formData.get("replace_id")) : null;

    let existingFilePath: string | null = null;
    if (replaceId) {
      const existing = await queryOne<{ file_path: string }>(
        "SELECT file_path FROM media_library WHERE id = ? LIMIT 1",
        [replaceId]
      );
      existingFilePath = existing?.file_path ?? null;
    }

    const stored = await saveUploadedFile(file, category, existingFilePath);

    if (replaceId) {
      await execute(
        `UPDATE media_library
         SET title = ?, file_name = ?, file_path = ?, public_url = ?, storage_driver = ?,
             media_type = ?, mime_type = ?, file_size = ?, alt_text = ?, category = ?, is_placeholder = 0
         WHERE id = ?`,
        [
          title, stored.fileName, stored.filePath, stored.publicUrl, stored.storageDriver,
          stored.mediaType, stored.mimeType, stored.fileSize, altText, category, replaceId,
        ]
      );
      await logAuditEvent({ user: admin, action: "replace_media", module: "media", entityId: replaceId, ipAddress: getClientIp(request.headers) });
      return NextResponse.json({ success: true, id: replaceId, publicUrl: stored.publicUrl });
    }

    const res = await execute(
      `INSERT INTO media_library
        (title, file_name, file_path, public_url, storage_driver, media_type, mime_type, file_size, alt_text, category, is_placeholder, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        title, stored.fileName, stored.filePath, stored.publicUrl, stored.storageDriver,
        stored.mediaType, stored.mimeType, stored.fileSize, altText, category, admin.id,
      ]
    );

    await logAuditEvent({ user: admin, action: "upload_media", module: "media", entityId: res.insertId, details: { fileName: stored.fileName }, ipAddress: getClientIp(request.headers) });
    return NextResponse.json({ success: true, id: res.insertId, publicUrl: stored.publicUrl }, { status: 201 });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: err?.message || "Media upload failed." }, { status: 400 });
  }
}
