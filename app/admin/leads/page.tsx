"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Calendar, Download, FileSpreadsheet, RotateCcw, Search, Trash2 } from "lucide-react";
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

type DeleteTarget =
  | { mode: "single"; lead: { id: number; full_name: string; reference_code: string } }
  | { mode: "bulk"; ids: number[] };

export default function AdminLeadsCrmPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [activeDetail, setActiveDetail] = useState<any | null>(null);
  const [noteText, setNoteText] = useState("");
  const [nextStatus, setNextStatus] = useState("");
  const [assignedTo, setAssignedTo] = useState<string>("");
  const [followupAt, setFollowupAt] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const buildFilterParams = useCallback(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (catFilter !== "all") params.set("category", catFilter);
    if (dateFrom) params.set("from", dateFrom);
    if (dateTo) params.set("to", dateTo);
    return params;
  }, [q, statusFilter, catFilter, dateFrom, dateTo]);

  const load = useCallback(async () => {
    setFeedbackError(null);
    const params = buildFilterParams();
    const res = await fetch(`/api/admin/leads?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      const loadedLeads = data.leads || [];
      setLeads(loadedLeads);
      setStaff(data.staff || []);
      const visibleIds = new Set(loadedLeads.map((l: any) => Number(l.id)));
      setSelectedIds((prev) => prev.filter((id) => visibleIds.has(id)));
    }
  }, [buildFilterParams]);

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

  const handleExport = (format: "xlsx" | "csv") => {
    const params = buildFilterParams();
    params.set("format", format);
    window.location.href = `/api/admin/leads/export?${params.toString()}`;
  };

  const toggleSelectAll = () => {
    if (leads.length === 0) return;
    if (selectedIds.length === leads.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(leads.map((l) => Number(l.id)));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedbackError(null);
    try {
      let res: Response;
      if (deleteTarget.mode === "single") {
        res = await fetch(`/api/admin/leads/${deleteTarget.lead.id}`, { method: "DELETE" });
      } else {
        res = await fetch("/api/admin/leads", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: deleteTarget.ids }),
        });
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setFeedbackError(errData.error || "Failed to delete lead(s).");
        return;
      }

      if (deleteTarget.mode === "single" && activeDetail?.lead?.id === deleteTarget.lead.id) {
        setActiveDetail(null);
      }
      if (deleteTarget.mode === "bulk") {
        setSelectedIds([]);
      }
      setDeleteTarget(null);
      await load();
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Boolean(q || statusFilter !== "all" || catFilter !== "all" || dateFrom || dateTo);
  const clearFilters = () => {
    setQ("");
    setStatusFilter("all");
    setCatFilter("all");
    setDateFrom("");
    setDateTo("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-[#0F243E]">Lead & Enquiry CRM</h1>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
            Pipeline Management · Staff Assignment · Follow-Ups · Excel &amp; CSV Export
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setDeleteTarget({ mode: "bulk", ids: selectedIds })}
              className="inline-flex items-center gap-2 bg-rose-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-rose-800 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleExport("xlsx")}
            className="inline-flex items-center gap-2 bg-[#0F243E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#1B395F] cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#E6C88B]" />
            <span>Export Excel</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport("csv")}
            className="inline-flex items-center gap-2 border border-[#0F243E] bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0F243E] transition hover:bg-[#F8F6F2] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {feedbackError && (
        <div className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          {feedbackError}
        </div>
      )}

      {/* Filters */}
      <div className="space-y-3 border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, phone, email, or reference code..."
              className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-xs text-[#16202C]"
            />
          </div>
          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="w-full border border-slate-300 bg-white px-3 py-2.5 text-xs text-[#16202C]"
            >
              <option value="all">All Statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              aria-label="Filter by category"
              className="w-full border border-slate-300 bg-white px-3 py-2.5 text-xs text-[#16202C]"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <div className="relative flex items-center border border-slate-300 bg-white px-2.5 py-1.5">
              <Calendar className="mr-2 h-3.5 w-3.5 shrink-0 text-[#8E6A34]" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <span className="block text-[9px] font-semibold uppercase tracking-wider text-slate-500">From Date</span>
                <input
                  type="date"
                  value={dateFrom}
                  max={dateTo || undefined}
                  onChange={(e) => setDateFrom(e.target.value)}
                  aria-label="From Date"
                  className="w-full bg-transparent text-xs text-[#16202C] focus:outline-none"
                />
              </div>
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="relative flex items-center border border-slate-300 bg-white px-2.5 py-1.5">
              <Calendar className="mr-2 h-3.5 w-3.5 shrink-0 text-[#8E6A34]" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <span className="block text-[9px] font-semibold uppercase tracking-wider text-slate-500">To Date</span>
                <input
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  onChange={(e) => setDateTo(e.target.value)}
                  aria-label="To Date"
                  className="w-full bg-transparent text-xs text-[#16202C] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            Showing <strong className="text-[#0F243E]">{leads.length}</strong> lead{leads.length === 1 ? "" : "s"}
            {(dateFrom || dateTo) && (
              <>
                {" "}· Date range:{" "}
                <strong className="text-[#0F243E]">{dateFrom || "Start"}</strong> to{" "}
                <strong className="text-[#0F243E]">{dateTo || "Today"}</strong>
              </>
            )}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#8E6A34] hover:text-[#0F243E] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Leads Table */}
      <div className="overflow-x-auto border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-[#F8F6F2] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F243E]">
            <tr>
              <th className="w-10 px-4 py-3.5">
                <input
                  type="checkbox"
                  checked={leads.length > 0 && selectedIds.length === leads.length}
                  onChange={toggleSelectAll}
                  aria-label="Select all leads"
                  className="h-4 w-4 accent-[#0F243E] cursor-pointer"
                />
              </th>
              <th className="px-4 py-3.5">Reference</th>
              <th className="px-4 py-3.5">Client</th>
              <th className="px-4 py-3.5">Category &amp; Interest</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Assigned</th>
              <th className="px-4 py-3.5 text-right">CRM</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => {
              const isSelected = selectedIds.includes(Number(lead.id));
              return (
                <tr key={lead.id} className={isSelected ? "bg-[#F8F6F2]/70" : "hover:bg-slate-50"}>
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectOne(Number(lead.id))}
                      aria-label={`Select lead ${lead.reference_code}`}
                      className="h-4 w-4 accent-[#0F243E] cursor-pointer"
                    />
                  </td>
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
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openLead(lead.id)}
                        className="border border-[#0F243E] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer"
                      >
                        Manage
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${lead.full_name}`}
                        title="Delete Lead"
                        onClick={() =>
                          setDeleteTarget({
                            mode: "single",
                            lead: {
                              id: Number(lead.id),
                              full_name: lead.full_name,
                              reference_code: lead.reference_code,
                            },
                          })
                        }
                        className="inline-flex items-center justify-center border border-slate-300 p-1.5 text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {leads.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                  No leads match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      <NativeModalDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title={deleteTarget?.mode === "bulk" ? "Delete Selected Leads" : "Delete Lead"}
        subtitle="This action permanently deletes the lead record, CRM notes, follow-ups, and status history."
      >
        {deleteTarget && (
          <div className="space-y-5 text-xs text-slate-700">
            <p>
              {deleteTarget.mode === "bulk" ? (
                <>
                  Are you sure you want to delete{" "}
                  <strong className="text-[#0F243E]">{deleteTarget.ids.length} selected leads</strong>?
                </>
              ) : (
                <>
                  Are you sure you want to delete{" "}
                  <strong className="text-[#0F243E]">{deleteTarget.lead.full_name}</strong>{" "}
                  (<span className="font-mono text-[#8E6A34]">{deleteTarget.lead.reference_code}</span>)?
                </>
              )}
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="border border-slate-300 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="bg-rose-700 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-rose-800 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        )}
      </NativeModalDialog>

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
              <div className="flex flex-wrap gap-2.5">
                <button type="submit" className="flex-1 bg-[#0F243E] py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1B395F] cursor-pointer">
                  Save CRM Update
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({
                      mode: "single",
                      lead: {
                        id: Number(activeDetail.lead.id),
                        full_name: activeDetail.lead.full_name,
                        reference_code: activeDetail.lead.reference_code,
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold uppercase tracking-widest text-rose-700 hover:bg-rose-700 hover:text-white cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>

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
