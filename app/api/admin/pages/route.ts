import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidateContentCache } from "@/lib/cache/content-cache";
import { execute, query } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { pageMutationSchema } from "@/lib/validations/schemas";
import { getClientIp, sanitizeRichHtml, slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin("pages.manage");
    const pages = await query<any>(
      `SELECT p.*, (SELECT COUNT(*) FROM page_sections ps WHERE ps.page_id = p.id) AS section_count
       FROM pages p
       ORDER BY p.is_system DESC, p.id ASC`
    );
    return NextResponse.json({ pages });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to fetch pages." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin("pages.manage");
    const body = await request.json();
    const parsed = pageMutationSchema.safeParse({
      ...body,
      slug: body.slug ? slugify(body.slug) : slugify(body.title || ""),
    });
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid page data." }, { status: 400 });
    }

    const d = parsed.data;
    const res = await execute(
      `INSERT INTO pages (title, slug, page_type, template, hero_title, hero_subtitle, hero_image_url, excerpt, content_html, status, show_in_sitemap, published_at, created_by, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.title,
        d.slug,
        d.page_type,
        d.template,
        d.hero_title || d.title,
        d.hero_subtitle || null,
        d.hero_image_url || null,
        d.excerpt || null,
        sanitizeRichHtml(d.content_html),
        d.status,
        d.show_in_sitemap,
        d.status === "published" ? new Date() : null,
        admin.id,
        admin.id,
      ]
    );

    await logAuditEvent({
      user: admin,
      action: "create",
      module: "pages",
      entityId: res.insertId,
      details: { title: d.title, slug: d.slug },
      ipAddress: getClientIp(request.headers),
    });

    invalidateContentCache();
    revalidatePath("/", "layout");
    revalidatePath(`/${d.slug}`);
    return NextResponse.json({ success: true, id: res.insertId }, { status: 201 });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (err.code === "ER_DUP_ENTRY") return NextResponse.json({ error: "A page with this slug already exists." }, { status: 409 });
    return NextResponse.json({ error: "Failed to create page." }, { status: 500 });
  }
}
