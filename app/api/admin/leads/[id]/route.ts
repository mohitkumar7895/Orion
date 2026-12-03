import { NextResponse, type NextRequest } from "next/server";
import { getDbErrorMessage, query, queryOne, withTransaction } from "@/lib/db/pool";
import { logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { leadUpdateSchema } from "@/lib/validations/schemas";
import { getClientIp } from "@/lib/utils";
import { parsePositiveId, readJsonBody } from "@/lib/utils/request";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin("leads.manage");
    const { id } = await params;
    const leadId = parsePositiveId(id);
    if (!leadId) return NextResponse.json({ error: "Invalid lead ID." }, { status: 400 });
    const lead = await queryOne<any>(
      `SELECT e.*, p.title AS property_title, u.full_name AS assigned_name
       FROM enquiries e
       LEFT JOIN properties p ON p.id = e.property_id
       LEFT JOIN admin_users u ON u.id = e.assigned_to
       WHERE e.id = ? LIMIT 1`,
      [leadId]
    );
    if (!lead) return NextResponse.json({ error: "Lead not found." }, { status: 404 });

    const [notes, followups, history, visits] = await Promise.all([
      query<any>(
        `SELECT n.*, u.full_name AS author_name FROM lead_notes n LEFT JOIN admin_users u ON u.id = n.author_id WHERE n.enquiry_id = ? ORDER BY n.created_at DESC`,
        [lead.id]
      ),
      query<any>(
        `SELECT f.*, u.full_name AS assigned_name FROM lead_followups f LEFT JOIN admin_users u ON u.id = f.assigned_to WHERE f.enquiry_id = ? ORDER BY f.followup_at DESC`,
        [lead.id]
      ),
      query<any>(
        `SELECT h.*, u.full_name AS changed_by_name FROM lead_status_history h LEFT JOIN admin_users u ON u.id = h.changed_by WHERE h.enquiry_id = ? ORDER BY h.created_at DESC`,
        [lead.id]
      ),
      query<any>("SELECT * FROM site_visits WHERE enquiry_id = ? ORDER BY created_at DESC", [lead.id]),
    ]);

    return NextResponse.json({ lead, notes, followups, history, visits });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: getDbErrorMessage(err, "Failed to load lead details.") }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("leads.manage");
    const { id } = await params;
    const leadId = parsePositiveId(id);
    if (!leadId) return NextResponse.json({ error: "Invalid lead ID." }, { status: 400 });
    const bodyResult = await readJsonBody(request);
    if (!bodyResult.ok) return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    const body = bodyResult.data;

    const parsed = leadUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid lead update." }, { status: 400 });
    }
    const d = parsed.data;

    const current = await queryOne<{ status: string }>("SELECT status FROM enquiries WHERE id = ? LIMIT 1", [leadId]);
    if (!current) return NextResponse.json({ error: "Lead not found." }, { status: 404 });

    await withTransaction(async (conn) => {
      const sets: string[] = [];
      const vals: unknown[] = [];

      if (d.status && d.status !== current.status) {
        sets.push("status = ?");
        vals.push(d.status);
        await conn.execute(
          "INSERT INTO lead_status_history (enquiry_id, from_status, to_status, changed_by, remark) VALUES (?, ?, ?, ?, ?)",
          [leadId, current.status, d.status, admin.id, d.remark || "Status updated by advisor"]
        );
      }
      if (d.assigned_to !== undefined) {
        sets.push("assigned_to = ?");
        vals.push(d.assigned_to);
      }
      if (d.next_followup_at !== undefined) {
        sets.push("next_followup_at = ?");
        vals.push(d.next_followup_at);
      }

      if (sets.length > 0) {
        vals.push(leadId);
        await conn.execute(`UPDATE enquiries SET ${sets.join(", ")} WHERE id = ?`, vals as any[]);
      }

      if (d.note_text) {
        await conn.execute(
          "INSERT INTO lead_notes (enquiry_id, author_id, note_text) VALUES (?, ?, ?)",
          [leadId, admin.id, d.note_text]
        );
      }

      if (d.followup) {
        await conn.execute(
          "INSERT INTO lead_followups (enquiry_id, assigned_to, followup_at, channel, remarks) VALUES (?, ?, ?, ?, ?)",
          [leadId, d.assigned_to ?? admin.id, d.followup.followup_at, d.followup.channel, d.followup.remarks || null]
        );
        await conn.execute("UPDATE enquiries SET next_followup_at = ? WHERE id = ?", [d.followup.followup_at, leadId]);
      }
    });

    await logAuditEvent({ user: admin, action: "update_lead", module: "leads", entityId: leadId, details: { status: d.status }, ipAddress: getClientIp(request.headers) });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to update lead." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin("leads.manage");
    const { id } = await params;
    const leadId = parsePositiveId(id);
    if (!leadId) return NextResponse.json({ error: "Invalid lead ID." }, { status: 400 });

    const existing = await queryOne<{ id: number; reference_code: string; full_name: string }>(
      "SELECT id, reference_code, full_name FROM enquiries WHERE id = ? LIMIT 1",
      [leadId]
    );
    if (!existing) return NextResponse.json({ error: "Lead not found." }, { status: 404 });

    await withTransaction(async (conn) => {
      await conn.execute("DELETE FROM enquiries WHERE id = ?", [leadId]);
    });

    await logAuditEvent({
      user: admin,
      action: "delete_lead",
      module: "leads",
      entityId: leadId,
      details: { reference_code: existing.reference_code, full_name: existing.full_name },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: getDbErrorMessage(err, "Failed to delete lead.") }, { status: 500 });
  }
}
