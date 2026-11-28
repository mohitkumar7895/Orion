import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidateContentCache } from "@/lib/cache/content-cache";
import { execute, getDbErrorMessage } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { heroBannerMutationSchema } from "@/lib/validations/schemas";
import { getClientIp } from "@/lib/utils";
import { parsePositiveId, readJsonBody } from "@/lib/utils/request";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("pages.manage");
    const { id } = await params;
    const bannerId = parsePositiveId(id);
    if (!bannerId) return NextResponse.json({ error: "Invalid banner ID." }, { status: 400 });
    const bodyResult = await readJsonBody(request);
    if (!bodyResult.ok) return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    const parsed = heroBannerMutationSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid banner update." }, { status: 400 });
    }
    const d = parsed.data;
    await execute(
      `UPDATE hero_banners
       SET title = ?, eyebrow = ?, subtitle = ?, location_label = ?, media_type = ?, media_url = ?,
           mobile_media_url = ?, poster_url = ?, alt_text = ?, primary_cta_label = ?, primary_cta_url = ?,
           secondary_cta_label = ?, secondary_cta_url = ?, tertiary_cta_label = ?, tertiary_cta_url = ?,
           overlay_opacity = ?, animation_preset = ?, sort_order = ?, is_active = ?
       WHERE id = ?`,
      [
        d.title, d.eyebrow || null, d.subtitle || null, d.location_label || null, d.media_type, d.media_url,
        d.mobile_media_url || null, d.poster_url || null, d.alt_text || null, d.primary_cta_label || null,
        d.primary_cta_url || null, d.secondary_cta_label || null, d.secondary_cta_url || null,
        d.tertiary_cta_label || null, d.tertiary_cta_url || null, d.overlay_opacity, d.animation_preset,
        d.sort_order, d.is_active, bannerId,
      ]
    );
    await logAuditEvent({ user: admin, action: "update", module: "hero_banners", entityId: bannerId, ipAddress: getClientIp(request.headers) });
    invalidateContentCache();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: getDbErrorMessage(err, "Failed to update banner.") }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("pages.manage");
    const { id } = await params;
    const bannerId = parsePositiveId(id);
    if (!bannerId) return NextResponse.json({ error: "Invalid banner ID." }, { status: 400 });
    await execute("DELETE FROM hero_banners WHERE id = ?", [bannerId]);
    await logAuditEvent({ user: admin, action: "delete", module: "hero_banners", entityId: bannerId, ipAddress: getClientIp(request.headers) });
    invalidateContentCache();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: getDbErrorMessage(err, "Failed to delete banner.") }, { status: 500 });
  }
}
