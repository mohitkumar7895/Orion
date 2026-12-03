import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDbErrorMessage, query, withTransaction } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { buildLeadWhereClause } from "@/lib/leads/lead-filters";
import { getClientIp } from "@/lib/utils";
import { readJsonBody } from "@/lib/utils/request";

const bulkDeleteSchema = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1).max(200),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin("leads.manage");
    const { searchParams } = new URL(request.url);
    const { whereSql, params } = buildLeadWhereClause(searchParams);

    const [leads, staff] = await Promise.all([
      query<any>(
        `SELECT e.*, p.title AS property_title, u.full_name AS assigned_name,
                sv.preferred_date AS visit_date, sv.preferred_time AS visit_time
         FROM enquiries e
         LEFT JOIN properties p ON p.id = e.property_id
         LEFT JOIN admin_users u ON u.id = e.assigned_to
         LEFT JOIN site_visits sv ON sv.enquiry_id = e.id
         WHERE ${whereSql}
         ORDER BY e.created_at DESC
         LIMIT 500`,
        params
      ),
      query<any>("SELECT id, full_name, email FROM admin_users WHERE status = 'active' ORDER BY full_name ASC"),
    ]);

    return NextResponse.json({ leads, staff });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: getDbErrorMessage(err, "Failed to load leads.") }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await requireAdmin("leads.manage");
    const bodyResult = await readJsonBody(request);
    if (!bodyResult.ok) return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });

    const parsed = bulkDeleteSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Select at least one valid lead to delete." }, { status: 400 });
    }

    const ids = Array.from(new Set(parsed.data.ids));
    const placeholders = ids.map(() => "?").join(", ");

    let deletedCount = 0;
    await withTransaction(async (conn) => {
      const [res]: any = await conn.execute(`DELETE FROM enquiries WHERE id IN (${placeholders})`, ids);
      deletedCount = Number(res?.affectedRows || 0);
    });

    await logAuditEvent({
      user: admin,
      action: "bulk_delete_leads",
      module: "leads",
      details: { ids, deletedCount },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ success: true, deletedCount });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: getDbErrorMessage(err, "Failed to delete leads.") }, { status: 500 });
  }
}
