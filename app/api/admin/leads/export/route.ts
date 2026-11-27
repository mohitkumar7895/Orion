import { NextResponse } from "next/server";
import { query } from "@/lib/db/pool";
import { requireAdmin } from "@/lib/auth/session";
import { escapeCsvCell } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin("leads.manage");
    const rows = await query<any>(
      `SELECT e.reference_code, e.created_at, e.category, e.status, e.full_name, e.phone, e.email,
              e.interested_property_type, e.budget_range, e.message, e.source_page,
              e.utm_source, e.utm_medium, e.utm_campaign, u.full_name AS assigned_to
       FROM enquiries e
       LEFT JOIN admin_users u ON u.id = e.assigned_to
       ORDER BY e.created_at DESC`
    );

    const headers = [
      "Reference",
      "Created At",
      "Category",
      "Status",
      "Full Name",
      "Phone",
      "Email",
      "Interested Space",
      "Budget",
      "Message",
      "Source Page",
      "UTM Source",
      "UTM Medium",
      "UTM Campaign",
      "Assigned Staff",
    ];

    const lines = [
      headers.join(","),
      ...rows.map((r) =>
        [
          r.reference_code,
          r.created_at,
          r.category,
          r.status,
          r.full_name,
          r.phone,
          r.email,
          r.interested_property_type,
          r.budget_range,
          r.message,
          r.source_page,
          r.utm_source,
          r.utm_medium,
          r.utm_campaign,
          r.assigned_to,
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    return new NextResponse(lines.join("\r\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="orion-one32-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to export CSV." }, { status: 500 });
  }
}
