import { NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db/pool";
import { requireAdmin } from "@/lib/auth/session";

export async function GET() {
  try {
    await requireAdmin("dashboard.view");

    const [
      totals,
      todayRow,
      newLeadsRow,
      contactedRow,
      siteVisitsRow,
      brochureReqRow,
      categoriesRow,
      propertiesRow,
      monthlyLeads,
      statusBreakdown,
      recentLeads,
      recentActivity,
    ] = await Promise.all([
      queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM enquiries"),
      queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM enquiries WHERE DATE(created_at) = CURDATE()"),
      queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM enquiries WHERE status = 'new'"),
      queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM enquiries WHERE status = 'contacted'"),
      queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM site_visits"),
      queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM brochure_downloads"),
      queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM property_categories WHERE is_active = 1"),
      queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM properties WHERE is_published = 1"),
      query<{ month: string; enquiries: number; site_visits: number }>(
        `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,
                COUNT(*) AS enquiries,
                SUM(CASE WHEN category = 'site_visit' THEN 1 ELSE 0 END) AS site_visits
         FROM enquiries
         WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
         GROUP BY DATE_FORMAT(created_at, '%Y-%m')
         ORDER BY month ASC`
      ),
      query<{ status: string; count: number }>(
        "SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status ORDER BY count DESC"
      ),
      query<any>(
        `SELECT id, reference_code, category, status, full_name, phone, email, interested_property_type, created_at
         FROM enquiries ORDER BY created_at DESC LIMIT 8`
      ),
      query<any>(
        `SELECT id, user_email, action, module, entity_id, created_at
         FROM audit_logs ORDER BY created_at DESC LIMIT 10`
      ),
    ]);

    return NextResponse.json({
      kpis: {
        totalEnquiries: Number(totals?.cnt ?? 0),
        todayEnquiries: Number(todayRow?.cnt ?? 0),
        newLeads: Number(newLeadsRow?.cnt ?? 0),
        contactedLeads: Number(contactedRow?.cnt ?? 0),
        siteVisitBookings: Number(siteVisitsRow?.cnt ?? 0),
        brochureRequests: Number(brochureReqRow?.cnt ?? 0),
        propertyCategories: Number(categoriesRow?.cnt ?? 0),
        publishedProperties: Number(propertiesRow?.cnt ?? 0),
      },
      monthlyLeads,
      statusBreakdown,
      recentLeads,
      recentActivity,
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to load dashboard metrics." }, { status: 500 });
  }
}
