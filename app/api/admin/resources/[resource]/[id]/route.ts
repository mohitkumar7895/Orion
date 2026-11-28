import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidateContentCache } from "@/lib/cache/content-cache";
import { execute, getDbErrorMessage } from "@/lib/db/pool";
import { hashPassword, logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { ADMIN_RESOURCES } from "@/lib/services/admin-resource-registry";
import { getClientIp, sanitizeRichHtml, slugify } from "@/lib/utils";
import { parsePositiveId, readJsonBody } from "@/lib/utils/request";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  if (config.readOnly) return NextResponse.json({ error: "Resource is read-only." }, { status: 405 });
  const recordId = parsePositiveId(id);
  if (!recordId) return NextResponse.json({ error: "Invalid record ID." }, { status: 400 });

  try {
    const admin = await requireAdmin(config.permission);
    const bodyResult = await readJsonBody(request);
    if (!bodyResult.ok) return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    const body = bodyResult.data;

    const sets: string[] = [];
    const vals: unknown[] = [];

    for (const col of config.allowedColumns) {
      if (body[col] === undefined) continue;
      let val = body[col];
      if (col === "slug" && typeof val === "string") val = slugify(val);
      if (col === "content_html" || col === "body_html") val = sanitizeRichHtml(String(val));
      if (col.endsWith("_json") && typeof val === "object" && val !== null) val = JSON.stringify(val);
      if (val === "") val = null;
      sets.push(`\`${col}\` = ?`);
      vals.push(val);
    }

    if (resource === "admin_users" && body.password && String(body.password).length >= 10) {
      sets.push("`password_hash` = ?");
      vals.push(await hashPassword(String(body.password)));
    }

    if (sets.length === 0) {
      return NextResponse.json({ error: "No editable fields provided." }, { status: 400 });
    }

    vals.push(recordId);
    await execute(`UPDATE \`${config.table}\` SET ${sets.join(", ")} WHERE id = ?`, vals);

    await logAuditEvent({
      user: admin,
      action: "update",
      module: resource,
      entityId: recordId,
      ipAddress: getClientIp(request.headers),
    });

    invalidateContentCache();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: getDbErrorMessage(err, err?.message || "Failed to update record.") }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  if (config.readOnly) return NextResponse.json({ error: "Resource is read-only." }, { status: 405 });
  const recordId = parsePositiveId(id);
  if (!recordId) return NextResponse.json({ error: "Invalid record ID." }, { status: 400 });

  try {
    const admin = await requireAdmin(config.permission);
    if (resource === "admin_users" && recordId === admin.id) {
      return NextResponse.json({ error: "You cannot delete your own active admin account." }, { status: 400 });
    }
    await execute(`DELETE FROM \`${config.table}\` WHERE id = ?`, [recordId]);
    await logAuditEvent({
      user: admin,
      action: "delete",
      module: resource,
      entityId: recordId,
      ipAddress: getClientIp(request.headers),
    });

    invalidateContentCache();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to delete record." }, { status: 500 });
  }
}
