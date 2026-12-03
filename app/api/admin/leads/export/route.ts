import { NextResponse, type NextRequest } from "next/server";
import { query } from "@/lib/db/pool";
import { requireAdmin } from "@/lib/auth/session";
import { buildLeadWhereClause } from "@/lib/leads/lead-filters";
import { buildXlsxWorkbook } from "@/lib/leads/xlsx-export";
import { escapeCsvCell } from "@/lib/utils";

const EXPORT_HEADERS = [
  "Reference",
  "Created At",
  "Category",
  "Status",
  "Full Name",
  "Phone",
  "Email",
  "Interested Space",
  "Budget",
  "Visit Date",
  "Visit Time",
  "Message",
  "Source Page",
  "UTM Source",
  "UTM Medium",
  "UTM Campaign",
  "Assigned Staff",
];

function mapLeadRow(r: any): unknown[] {
  return [
    r.reference_code,
    r.created_at,
    r.category,
    r.status,
    r.full_name,
    r.phone,
    r.email,
    r.interested_property_type,
    r.budget_range,
    r.visit_date,
    r.visit_time,
    r.message,
    r.source_page,
    r.utm_source,
    r.utm_medium,
    r.utm_campaign,
    r.assigned_to,
  ];
}

export async function GET(request: NextRequest) {
  try {
    await requireAdmin("leads.manage");
    const { searchParams } = new URL(request.url);
    const format = (searchParams.get("format") || "csv").toLowerCase();
    const { whereSql, params } = buildLeadWhereClause(searchParams);

    const rows = await query<any>(
      `SELECT e.reference_code, e.created_at, e.category, e.status, e.full_name, e.phone, e.email,
              e.interested_property_type, e.budget_range, sv.preferred_date AS visit_date, sv.preferred_time AS visit_time,
              e.message, e.source_page, e.utm_source, e.utm_medium, e.utm_campaign, u.full_name AS assigned_to
       FROM enquiries e
       LEFT JOIN admin_users u ON u.id = e.assigned_to
       LEFT JOIN site_visits sv ON sv.enquiry_id = e.id
       WHERE ${whereSql}
       ORDER BY e.created_at DESC`,
      params
    );

    const mappedRows = rows.map(mapLeadRow);
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (format === "xlsx" || format === "excel") {
      const xlsxBuffer = buildXlsxWorkbook({
        sheetName: "Orion One32 Leads",
        headers: EXPORT_HEADERS,
        rows: mappedRows,
      });

      return new NextResponse(new Uint8Array(xlsxBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="orion-one32-leads-${dateStamp}.xlsx"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const lines = [
      EXPORT_HEADERS.join(","),
      ...mappedRows.map((row) => row.map(escapeCsvCell).join(",")),
    ];

    return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="orion-one32-leads-${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to export leads." }, { status: 500 });
  }
}
