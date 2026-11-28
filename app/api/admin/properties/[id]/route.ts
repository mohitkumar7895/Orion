import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidateContentCache } from "@/lib/cache/content-cache";
import { execute, getDbErrorMessage, query, queryOne, withTransaction } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { propertyMutationSchema } from "@/lib/validations/schemas";
import { getClientIp, sanitizeRichHtml, slugify } from "@/lib/utils";
import { parsePositiveId, readJsonBody } from "@/lib/utils/request";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin("properties.manage");
    const { id } = await params;
    const propertyId = parsePositiveId(id);
    if (!propertyId) return NextResponse.json({ error: "Invalid property ID." }, { status: 400 });
    const prop = await queryOne<any>("SELECT * FROM properties WHERE id = ? LIMIT 1", [propertyId]);
    if (!prop) return NextResponse.json({ error: "Property not found." }, { status: 404 });

    const [features, specifications, images] = await Promise.all([
      query<any>("SELECT * FROM property_features WHERE property_id = ? ORDER BY sort_order ASC", [prop.id]),
      query<any>("SELECT * FROM property_specifications WHERE property_id = ? ORDER BY sort_order ASC", [prop.id]),
      query<any>("SELECT * FROM property_images WHERE property_id = ? ORDER BY sort_order ASC", [prop.id]),
    ]);
    return NextResponse.json({ property: { ...prop, features, specifications, images } });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: getDbErrorMessage(err, "Failed to load property.") }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("properties.manage");
    const { id } = await params;
    const propertyId = parsePositiveId(id);
    if (!propertyId) return NextResponse.json({ error: "Invalid property ID." }, { status: 400 });
    const bodyResult = await readJsonBody(request);
    if (!bodyResult.ok) return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    const body = bodyResult.data;
    const parsed = propertyMutationSchema.safeParse({
      ...body,
      slug: body.slug ? slugify(body.slug) : slugify(body.title || ""),
    });
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid property update." }, { status: 400 });
    }
    const d = parsed.data;

    await withTransaction(async (conn) => {
      await conn.execute(
        `UPDATE properties
         SET category_id = ?, title = ?, slug = ?, short_description = ?, full_description = ?,
             unit_size_label = ?, min_area_sqft = ?, max_area_sqft = ?, starting_price_label = ?,
             price_numeric = ?, floor_level = ?, tower_block = ?, possession_status = ?,
             availability_status = ?, featured_image_url = ?, floor_plan_url = ?, brochure_url = ?,
             rera_number = ?, is_featured = ?, is_published = ?, sort_order = ?, meta_title = ?, meta_description = ?
         WHERE id = ?`,
        [
          d.category_id, d.title, d.slug, d.short_description || null, sanitizeRichHtml(d.full_description),
          d.unit_size_label || null, d.min_area_sqft || null, d.max_area_sqft || null,
          d.starting_price_label, d.price_numeric || null, d.floor_level || null, d.tower_block || null,
          d.possession_status || null, d.availability_status, d.featured_image_url || null,
          d.floor_plan_url || null, d.brochure_url || null, d.rera_number || "UPRERAPRJ960554",
          d.is_featured, d.is_published, d.sort_order, d.meta_title || null, d.meta_description || null, propertyId,
        ]
      );

      if (d.features) {
        await conn.execute("DELETE FROM property_features WHERE property_id = ?", [propertyId]);
        for (let i = 0; i < d.features.length; i++) {
          await conn.execute(
            "INSERT INTO property_features (property_id, feature_text, sort_order) VALUES (?, ?, ?)",
            [propertyId, d.features[i], i + 1]
          );
        }
      }

      if (d.specifications) {
        await conn.execute("DELETE FROM property_specifications WHERE property_id = ?", [propertyId]);
        for (let i = 0; i < d.specifications.length; i++) {
          const s = d.specifications[i];
          await conn.execute(
            "INSERT INTO property_specifications (property_id, spec_group, spec_label, spec_value, sort_order) VALUES (?, ?, ?, ?, ?)",
            [propertyId, s.spec_group, s.spec_label, s.spec_value, i + 1]
          );
        }
      }

      if (d.gallery_urls) {
        await conn.execute("DELETE FROM property_images WHERE property_id = ?", [propertyId]);
        for (let i = 0; i < d.gallery_urls.length; i++) {
          await conn.execute(
            "INSERT INTO property_images (property_id, image_url, is_primary, sort_order) VALUES (?, ?, ?, ?)",
            [propertyId, d.gallery_urls[i], i === 0 ? 1 : 0, i + 1]
          );
        }
      }
    });

    await logAuditEvent({ user: admin, action: "update", module: "properties", entityId: propertyId, details: { slug: d.slug }, ipAddress: getClientIp(request.headers) });
    invalidateContentCache();
    revalidatePath("/", "layout");
    revalidatePath(`/properties/${d.slug}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to update property." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("properties.manage");
    const { id } = await params;
    await execute("DELETE FROM properties WHERE id = ?", [Number(id)]);
    await logAuditEvent({ user: admin, action: "delete", module: "properties", entityId: id, ipAddress: getClientIp(request.headers) });
    invalidateContentCache();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to delete property." }, { status: 500 });
  }
}
