import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidateContentCache } from "@/lib/cache/content-cache";
import { execute, queryOne, withTransaction } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { pageSectionMutationSchema } from "@/lib/validations/schemas";
import { getClientIp } from "@/lib/utils";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("pages.manage");
    const { id } = await params;
    const pageId = Number(id);
    const body = await request.json();

    // Support duplicate action
    if (body.duplicate_section_id) {
      const orig = await queryOne<any>("SELECT * FROM page_sections WHERE id = ? AND page_id = ?", [
        Number(body.duplicate_section_id),
        pageId,
      ]);
      if (!orig) return NextResponse.json({ error: "Section not found." }, { status: 404 });
      const res = await execute(
        `INSERT INTO page_sections
          (page_id, section_key, section_type, title, subtitle, eyebrow, description, background_image_url, background_color,
           text_theme, layout_variant, padding_top, padding_bottom, animation_style, animations_enabled,
           cta_primary_label, cta_primary_url, cta_secondary_label, cta_secondary_url, content_json, sort_order, is_enabled)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          pageId,
          `${orig.section_key}_copy_${Date.now().toString().slice(-4)}`,
          orig.section_type,
          orig.title ? `${orig.title} (Copy)` : "Section Copy",
          orig.subtitle,
          orig.eyebrow,
          orig.description,
          orig.background_image_url,
          orig.background_color,
          orig.text_theme,
          orig.layout_variant,
          orig.padding_top,
          orig.padding_bottom,
          orig.animation_style,
          orig.animations_enabled,
          orig.cta_primary_label,
          orig.cta_primary_url,
          orig.cta_secondary_label,
          orig.cta_secondary_url,
          orig.content_json ? JSON.stringify(orig.content_json) : null,
          Number(orig.sort_order) + 1,
          orig.is_enabled,
        ]
      );
      invalidateContentCache();
    revalidatePath("/", "layout");
      return NextResponse.json({ success: true, id: res.insertId }, { status: 201 });
    }

    const parsed = pageSectionMutationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid section payload." }, { status: 400 });
    }
    const d = parsed.data;

    const res = await execute(
      `INSERT INTO page_sections
        (page_id, section_key, section_type, title, subtitle, eyebrow, description, background_image_url, background_color,
         text_theme, layout_variant, padding_top, padding_bottom, animation_style, animations_enabled,
         cta_primary_label, cta_primary_url, cta_secondary_label, cta_secondary_url, content_json, sort_order, is_enabled)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pageId,
        d.section_key,
        d.section_type,
        d.title || null,
        d.subtitle || null,
        d.eyebrow || null,
        d.description || null,
        d.background_image_url || null,
        d.background_color || null,
        d.text_theme,
        d.layout_variant,
        d.padding_top,
        d.padding_bottom,
        d.animation_style,
        d.animations_enabled,
        d.cta_primary_label || null,
        d.cta_primary_url || null,
        d.cta_secondary_label || null,
        d.cta_secondary_url || null,
        d.content_json ? JSON.stringify(d.content_json) : null,
        d.sort_order,
        d.is_enabled,
      ]
    );

    await logAuditEvent({
      user: admin,
      action: "create_section",
      module: "page_sections",
      entityId: res.insertId,
      details: { pageId, type: d.section_type },
      ipAddress: getClientIp(request.headers),
    });

    invalidateContentCache();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, id: res.insertId }, { status: 201 });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to add section." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("pages.manage");
    const { id } = await params;
    const pageId = Number(id);
    const body = await request.json();

    // Drag-and-drop reorder array: { orderedIds: number[] }
    if (Array.isArray(body.orderedIds)) {
      await withTransaction(async (conn) => {
        for (let i = 0; i < body.orderedIds.length; i++) {
          await conn.execute(
            "UPDATE page_sections SET sort_order = ? WHERE id = ? AND page_id = ?",
            [i + 1, Number(body.orderedIds[i]), pageId]
          );
        }
      });
      await logAuditEvent({
        user: admin,
        action: "reorder_sections",
        module: "page_sections",
        entityId: pageId,
        details: { orderedIds: body.orderedIds },
        ipAddress: getClientIp(request.headers),
      });
      invalidateContentCache();
    revalidatePath("/", "layout");
      return NextResponse.json({ success: true });
    }

    // Update single section
    const sectionId = Number(body.id);
    if (!sectionId) return NextResponse.json({ error: "Missing section id." }, { status: 400 });

    const parsed = pageSectionMutationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid section data." }, { status: 400 });
    }
    const d = parsed.data;

    await execute(
      `UPDATE page_sections
       SET section_key = ?, section_type = ?, title = ?, subtitle = ?, eyebrow = ?, description = ?,
           background_image_url = ?, background_color = ?, text_theme = ?, layout_variant = ?,
           padding_top = ?, padding_bottom = ?, animation_style = ?, animations_enabled = ?,
           cta_primary_label = ?, cta_primary_url = ?, cta_secondary_label = ?, cta_secondary_url = ?,
           content_json = ?, sort_order = ?, is_enabled = ?
       WHERE id = ? AND page_id = ?`,
      [
        d.section_key,
        d.section_type,
        d.title || null,
        d.subtitle || null,
        d.eyebrow || null,
        d.description || null,
        d.background_image_url || null,
        d.background_color || null,
        d.text_theme,
        d.layout_variant,
        d.padding_top,
        d.padding_bottom,
        d.animation_style,
        d.animations_enabled,
        d.cta_primary_label || null,
        d.cta_primary_url || null,
        d.cta_secondary_label || null,
        d.cta_secondary_url || null,
        d.content_json ? JSON.stringify(d.content_json) : null,
        d.sort_order,
        d.is_enabled,
        sectionId,
        pageId,
      ]
    );

    invalidateContentCache();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to update section." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("pages.manage");
    const { id } = await params;
    const pageId = Number(id);
    const { searchParams } = new URL(request.url);
    const sectionId = Number(searchParams.get("sectionId"));
    if (!sectionId) return NextResponse.json({ error: "Missing sectionId." }, { status: 400 });

    await execute("DELETE FROM page_sections WHERE id = ? AND page_id = ?", [sectionId, pageId]);
    await logAuditEvent({
      user: admin,
      action: "delete_section",
      module: "page_sections",
      entityId: sectionId,
      ipAddress: getClientIp(request.headers),
    });

    invalidateContentCache();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to delete section." }, { status: 500 });
  }
}
