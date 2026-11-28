import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidateContentCache } from "@/lib/cache/content-cache";
import { execute, getDbErrorMessage, query, queryOne } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { pageMutationSchema } from "@/lib/validations/schemas";
import { getClientIp, sanitizeRichHtml, slugify } from "@/lib/utils";
import { parsePositiveId, readJsonBody } from "@/lib/utils/request";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin("pages.manage");
    const { id } = await params;
    const pageId = parsePositiveId(id);
    if (!pageId) return NextResponse.json({ error: "Invalid page ID." }, { status: 400 });
    const page = await queryOne<any>("SELECT * FROM pages WHERE id = ? LIMIT 1", [pageId]);
    if (!page) return NextResponse.json({ error: "Page not found." }, { status: 404 });

    const [sections, templates, revisions] = await Promise.all([
      query<any>("SELECT * FROM page_sections WHERE page_id = ? ORDER BY sort_order ASC, id ASC", [page.id]),
      query<any>("SELECT * FROM section_templates WHERE is_active = 1 ORDER BY id ASC"),
      query<any>("SELECT id, revision_number, change_note, created_at FROM page_revisions WHERE page_id = ? ORDER BY revision_number DESC LIMIT 10", [page.id]),
    ]);

    return NextResponse.json({ page, sections, templates, revisions });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: getDbErrorMessage(err, "Failed to load page details.") }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("pages.manage");
    const { id } = await params;
    const pageId = parsePositiveId(id);
    if (!pageId) return NextResponse.json({ error: "Invalid page ID." }, { status: 400 });
    const bodyResult = await readJsonBody(request);
    if (!bodyResult.ok) return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    const body = bodyResult.data;

    const parsed = pageMutationSchema.safeParse({
      ...body,
      slug: body.slug ? slugify(body.slug) : slugify(body.title || ""),
    });
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid page update." }, { status: 400 });
    }
    const d = parsed.data;

    await execute(
      `UPDATE pages
       SET title = ?, slug = ?, page_type = ?, template = ?, hero_title = ?, hero_subtitle = ?,
           hero_image_url = ?, excerpt = ?, content_html = ?, status = ?, show_in_sitemap = ?,
           published_at = IF(? = 'published' AND published_at IS NULL, NOW(), published_at),
           updated_by = ?
       WHERE id = ?`,
      [
        d.title,
        d.slug,
        d.page_type,
        d.template,
        d.hero_title || null,
        d.hero_subtitle || null,
        d.hero_image_url || null,
        d.excerpt || null,
        sanitizeRichHtml(d.content_html),
        d.status,
        d.show_in_sitemap,
        d.status,
        admin.id,
        pageId,
      ]
    );

    const revCount = await queryOne<{ maxRev: number }>(
      "SELECT COALESCE(MAX(revision_number), 0) AS maxRev FROM page_revisions WHERE page_id = ?",
      [pageId]
    );
    await execute(
      `INSERT INTO page_revisions (page_id, revision_number, snapshot_json, change_note, created_by)
       VALUES (?, ?, ?, ?, ?)`,
      [pageId, Number(revCount?.maxRev || 0) + 1, JSON.stringify(d), body.change_note || "Updated via Admin CMS", admin.id]
    );

    await logAuditEvent({
      user: admin,
      action: "update",
      module: "pages",
      entityId: pageId,
      details: { slug: d.slug, status: d.status },
      ipAddress: getClientIp(request.headers),
    });

    invalidateContentCache();
    revalidatePath("/", "layout");
    revalidatePath(`/${d.slug}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to update page." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("pages.manage");
    const { id } = await params;
    const page = await queryOne<{ id: number; slug: string; is_system: number }>(
      "SELECT id, slug, is_system FROM pages WHERE id = ? LIMIT 1",
      [Number(id)]
    );
    if (!page) return NextResponse.json({ error: "Page not found." }, { status: 404 });
    if (page.is_system === 1) {
      return NextResponse.json({ error: "System pages cannot be deleted. Set status to Draft instead." }, { status: 400 });
    }

    await execute("DELETE FROM pages WHERE id = ?", [page.id]);
    await logAuditEvent({
      user: admin,
      action: "delete",
      module: "pages",
      entityId: page.id,
      details: { slug: page.slug },
      ipAddress: getClientIp(request.headers),
    });

    revalidatePath("/");
    revalidatePath(`/${page.slug}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to delete page." }, { status: 500 });
  }
}
