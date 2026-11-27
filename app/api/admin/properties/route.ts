import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidateContentCache } from "@/lib/cache/content-cache";
import { query, withTransaction } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { propertyMutationSchema } from "@/lib/validations/schemas";
import { getClientIp, sanitizeRichHtml, slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin("properties.manage");
    const [properties, categories] = await Promise.all([
      query<any>(
        `SELECT p.*, pc.name AS category_name
         FROM properties p
         JOIN property_categories pc ON pc.id = p.category_id
         ORDER BY p.sort_order ASC, p.id DESC`
      ),
      query<any>("SELECT * FROM property_categories ORDER BY sort_order ASC, id ASC"),
    ]);
    return NextResponse.json({ properties, categories });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to fetch properties." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin("properties.manage");
    const body = await request.json();
    const parsed = propertyMutationSchema.safeParse({
      ...body,
      slug: body.slug ? slugify(body.slug) : slugify(body.title || ""),
    });
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid property data." }, { status: 400 });
    }
    const d = parsed.data;

    const propertyId = await withTransaction(async (conn) => {
      const [res] = await conn.execute<any>(
        `INSERT INTO properties
          (category_id, title, slug, short_description, full_description, unit_size_label, min_area_sqft, max_area_sqft,
           starting_price_label, price_numeric, floor_level, tower_block, possession_status, availability_status,
           featured_image_url, floor_plan_url, brochure_url, rera_number, is_featured, is_published, sort_order,
           meta_title, meta_description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          d.category_id, d.title, d.slug, d.short_description || null, sanitizeRichHtml(d.full_description),
          d.unit_size_label || null, d.min_area_sqft || null, d.max_area_sqft || null,
          d.starting_price_label, d.price_numeric || null, d.floor_level || null, d.tower_block || null,
          d.possession_status || null, d.availability_status, d.featured_image_url || null,
          d.floor_plan_url || null, d.brochure_url || null, d.rera_number || "UPRERAPRJ960554",
          d.is_featured, d.is_published, d.sort_order, d.meta_title || null, d.meta_description || null,
        ]
      );
      const id = res.insertId as number;

      if (d.features?.length) {
        for (let i = 0; i < d.features.length; i++) {
          await conn.execute(
            "INSERT INTO property_features (property_id, feature_text, sort_order) VALUES (?, ?, ?)",
            [id, d.features[i], i + 1]
          );
        }
      }
      if (d.specifications?.length) {
        for (let i = 0; i < d.specifications.length; i++) {
          const s = d.specifications[i];
          await conn.execute(
            "INSERT INTO property_specifications (property_id, spec_group, spec_label, spec_value, sort_order) VALUES (?, ?, ?, ?, ?)",
            [id, s.spec_group, s.spec_label, s.spec_value, i + 1]
          );
        }
      }
      if (d.gallery_urls?.length) {
        for (let i = 0; i < d.gallery_urls.length; i++) {
          await conn.execute(
            "INSERT INTO property_images (property_id, image_url, is_primary, sort_order) VALUES (?, ?, ?, ?)",
            [id, d.gallery_urls[i], i === 0 ? 1 : 0, i + 1]
          );
        }
      }
      return id;
    });

    await logAuditEvent({ user: admin, action: "create", module: "properties", entityId: propertyId, details: { title: d.title }, ipAddress: getClientIp(request.headers) });
    invalidateContentCache();
    revalidatePath("/", "layout");
    revalidatePath(`/properties/${d.slug}`);
    return NextResponse.json({ success: true, id: propertyId }, { status: 201 });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (err.code === "ER_DUP_ENTRY") return NextResponse.json({ error: "A property with this slug already exists." }, { status: 409 });
    return NextResponse.json({ error: "Failed to create property." }, { status: 500 });
  }
}
