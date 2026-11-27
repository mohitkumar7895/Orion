import { NextResponse, type NextRequest } from "next/server";
import { query } from "@/lib/db/pool";
import { requireAdmin } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin("leads.manage");
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("q")?.trim();
    const status = searchParams.get("status")?.trim();
    const category = searchParams.get("category")?.trim();
    const dateFrom = searchParams.get("from")?.trim();
    const dateTo = searchParams.get("to")?.trim();

    const where: string[] = ["1=1"];
    const params: unknown[] = [];

    if (search) {
      where.push("(e.full_name LIKE ? OR e.phone LIKE ? OR e.email LIKE ? OR e.reference_code LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    if (status && status !== "all") {
      where.push("e.status = ?");
      params.push(status);
    }
    if (category && category !== "all") {
      where.push("e.category = ?");
      params.push(category);
    }
    if (dateFrom) {
      where.push("DATE(e.created_at) >= ?");
      params.push(dateFrom);
    }
    if (dateTo) {
      where.push("DATE(e.created_at) <= ?");
      params.push(dateTo);
    }

    const [leads, staff] = await Promise.all([
      query<any>(
        `SELECT e.*, p.title AS property_title, u.full_name AS assigned_name,
                sv.preferred_date AS visit_date, sv.preferred_time AS visit_time
         FROM enquiries e
         LEFT JOIN properties p ON p.id = e.property_id
         LEFT JOIN admin_users u ON u.id = e.assigned_to
         LEFT JOIN site_visits sv ON sv.enquiry_id = e.id
         WHERE ${where.join(" AND ")}
         ORDER BY e.created_at DESC
         LIMIT 200`,
        params
      ),
      query<any>("SELECT id, full_name, email FROM admin_users WHERE status = 'active' ORDER BY full_name ASC"),
    ]);

    return NextResponse.json({ leads, staff });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to load leads." }, { status: 500 });
  }
}
