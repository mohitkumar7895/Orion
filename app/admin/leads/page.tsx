"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";

const STATUSES = [
  "new",
  "contacted",
  "follow_up",
  "interested",
  "site_visit_scheduled",
  "converted",
  "not_interested",
  "closed",
];

const CATEGORIES = [
  "general_enquiry",
  "property_enquiry",
  "brochure_request",
  "site_visit",
  "callback_request",
  "investment_enquiry",
  "contact_form",
];

export default function AdminLeadsCrmPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const [activeDetail, setActiveDetail] = useState<any | null>(null);
  const [noteText, setNoteText] = useState("");
  const [nextStatus, setNextStatus] = useState("");
  const [assignedTo, setAssignedTo] = useState<string>("");
  const [followupAt, setFollowupAt] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (catFilter !== "all") params.set("category", catFilter);
    const res = await fetch(`/api/admin/leads?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setLeads(data.leads || []);
      setStaff(data.staff || []);
    }
  }, [q, statusFilter, catFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openLead = async (id: number) => {
    const res = await fetch(`/api/admin/leads/${id}`);
    if (res.ok) {
      const data = await res.json();
      setActiveDetail(data);
      setNextStatus(data.lead.status);
      setAssignedTo(data.lead.assigned_to ? String(data.lead.assigned_to) : "");
      setNoteText("");
      setFollowupAt("");
    }
  };

  const handleUpdateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDetail) return;
    const payload: any = {
      status: nextStatus,
      assigned_to: assignedTo ? Number(assignedTo) : null,
    };
    if (noteText.trim()) payload.note_text = noteText.trim();
    if (followupAt) {
      payload.followup = {
        followup_at: followupAt.replace("T", " ") + ":00",
        channel: "call",
        remarks: noteText.trim() || "Scheduled follow-up",
      };
    }

    const res = await fetch(`/api/admin/leads/${activeDetail.lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await load();
      await openLead(activeDetail.lead.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-[#0F243E]">Lead & Enquiry CRM</h1>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
            Pipeline Management · Staff Assignment · Follow-Ups · CSV Export
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            window.location.href = "/api/admin/leads/export";
          }}
          className="inline-flex items-center gap-2 bg-[#0F243E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#1B395F] cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, phone, email, or reference code..."
            className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-xs text-[#16202C]"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-slate-300 bg-white px-3 py-2.5 text-xs text-[#16202C]">
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="border border-slate-300 bg-white px-3 py-2.5 text-xs text-[#16202C]">
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}
        </select>
      </div>

      {/* Leads Table */}
      <div className="overflow-x-auto border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-[#F8F6F2] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F243E]">
            <tr>
              <th className="px-4 py-3.5">Reference</th>
              <th className="px-4 py-3.5">Client</th>
              <th className="px-4 py-3.5">Category & Interest</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Assigned</th>
              <th className="px-4 py-3.5 text-right">CRM</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-slate-50">
                <td className="px-4 py-4">
                  <p className="font-mono font-semibold text-[#8E6A34]">{lead.reference_code}</p>
                  <p className="text-[10px] text-slate-400">{lead.created_at}</p>
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium text-[#0F243E]">{lead.full_name}</p>
                  <p className="text-[11px] text-slate-600">{lead.phone}</p>
                  {lead.email && <p className="text-[11px] text-slate-500">{lead.email}</p>}
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium capitalize text-[#8E6A34]">{String(lead.category).replace(/_/g, " ")}</p>
                  <p className="text-[11px] text-slate-600">{lead.interested_property_type || lead.property_title || "General"}</p>
                  {lead.visit_date && (
                    <p className="text-[10px] font-medium text-emerald-700">Visit: {lead.visit_date} ({lead.visit_time})</p>
                  )}
                </td>
                <td className="px-4 py-4">
                  <span className="border border-[#B88E4A]/40 bg-[#F8F6F2] px-2.5 py-1 text-[10px] font-semibold uppercase text-[#8E6A34]">
                    {String(lead.status).replace(/_/g, " ")}
                  </span>
                </td>
                <td className="px-4 py-4 text-slate-600">{lead.assigned_name || "Unassigned"}</td>
                <td className="px-4 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => openLead(lead.id)}
                    className="border border-[#0F243E] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer"
                  >
                    Manage
                  </button>
                </td>
              </tr>
            ))}
            {leads.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                  No leads match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Lead CRM Drawer Modal */}
      <NativeModalDialog
        open={Boolean(activeDetail)}
        onClose={() => setActiveDetail(null)}
        title={activeDetail ? `${activeDetail.lead.full_name} (${activeDetail.lead.reference_code})` : "Lead CRM"}
        subtitle={activeDetail ? `${activeDetail.lead.phone} · ${activeDetail.lead.email || "No email"}` : undefined}
        wide
      >
        {activeDetail && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleUpdateLead} className="space-y-4 lg:col-span-6">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Pipeline Status</label>
                  <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]">
                    {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Assign Advisor</label>
                  <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]">
                    <option value="">Unassigned</option>
                    {staff.map((st) => <option key={st.id} value={st.id}>{st.full_name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Schedule Next Follow-Up</label>
                <input type="datetime-local" value={followupAt} onChange={(e) => setFollowupAt(e.target.value)} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]" />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Add Internal CRM Note</label>
                <textarea rows={3} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Call summary, client preferences, unit numbers discussed..." className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]" />
              </div>
              <button type="submit" className="w-full bg-[#0F243E] py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1B395F] cursor-pointer">
                Save CRM Update
              </button>

              <div className="space-y-1 border-t border-slate-200 pt-4 text-xs text-slate-600">
                <p><strong className="text-[#0F243E]">Message:</strong> {activeDetail.lead.message || "—"}</p>
                <p><strong className="text-[#0F243E]">Budget:</strong> {activeDetail.lead.budget_range || "—"}</p>
                <p><strong className="text-[#0F243E]">Source Page:</strong> {activeDetail.lead.source_page || "—"}</p>
                <p><strong className="text-[#0F243E]">UTM:</strong> {[activeDetail.lead.utm_source, activeDetail.lead.utm_medium, activeDetail.lead.utm_campaign].filter(Boolean).join(" / ") || "Direct"}</p>
              </div>
            </form>

            <div className="space-y-5 lg:col-span-6">
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">Internal Notes</h2>
                <ul className="mt-2 space-y-2 text-xs">
                  {(activeDetail.notes || []).map((n: any) => (
                    <li key={n.id} className="border border-slate-200 bg-[#F8F6F2] p-3">
                      <p className="text-[#16202C]">{n.note_text}</p>
                      <p className="mt-1 text-[10px] text-slate-500">{n.author_name || "Admin"} · {n.created_at}</p>
                    </li>
                  ))}
                  {(!activeDetail.notes || activeDetail.notes.length === 0) && (
                    <li className="text-slate-500">No notes added yet.</li>
                  )}
                </ul>
              </div>

              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">Status History</h2>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {(activeDetail.history || []).map((h: any) => (
                    <li key={h.id} className="border-b border-slate-100 pb-1.5 text-slate-600">
                      <span className="font-semibold text-[#0F243E]">{h.from_status || "created"} → {h.to_status}</span> — {h.remark} ({h.created_at})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </NativeModalDialog>
    </div>
  );
}
