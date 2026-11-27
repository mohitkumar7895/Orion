import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidateContentCache } from "@/lib/cache/content-cache";
import { execute, query } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { heroBannerMutationSchema } from "@/lib/validations/schemas";
import { getClientIp } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin("pages.manage");
    const banners = await query<any>("SELECT * FROM hero_banners ORDER BY sort_order ASC, id ASC");
    return NextResponse.json({ banners });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to fetch hero banners." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin("pages.manage");
    const body = await request.json();
    const parsed = heroBannerMutationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid banner data." }, { status: 400 });
    }
    const d = parsed.data;
    const res = await execute(
      `INSERT INTO hero_banners
        (title, eyebrow, subtitle, location_label, media_type, media_url, mobile_media_url, poster_url, alt_text,
         primary_cta_label, primary_cta_url, secondary_cta_label, secondary_cta_url, tertiary_cta_label, tertiary_cta_url,
         overlay_opacity, animation_preset, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.title, d.eyebrow || null, d.subtitle || null, d.location_label || null, d.media_type, d.media_url,
        d.mobile_media_url || null, d.poster_url || null, d.alt_text || null, d.primary_cta_label || null,
        d.primary_cta_url || null, d.secondary_cta_label || null, d.secondary_cta_url || null,
        d.tertiary_cta_label || null, d.tertiary_cta_url || null, d.overlay_opacity, d.animation_preset,
        d.sort_order, d.is_active,
      ]
    );
    await logAuditEvent({ user: admin, action: "create", module: "hero_banners", entityId: res.insertId, ipAddress: getClientIp(request.headers) });
    invalidateContentCache();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, id: res.insertId }, { status: 201 });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to create hero banner." }, { status: 500 });
  }
}
