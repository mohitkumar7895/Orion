"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Building2,
  Calendar,
  Download,
  FolderKanban,
  Mail,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface DashboardPayload {
  kpis: {
    totalEnquiries: number;
    todayEnquiries: number;
    newLeads: number;
    contactedLeads: number;
    siteVisitBookings: number;
    brochureRequests: number;
    propertyCategories: number;
    publishedProperties: number;
  };
  monthlyLeads: { month: string; enquiries: number; site_visits: number }[];
  statusBreakdown: { status: string; count: number }[];
  recentLeads: any[];
  recentActivity: any[];
}

export function DashboardClient() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).error || "Failed to load");
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="border border-rose-300 bg-rose-50 p-6 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse border border-slate-200 bg-white" />
        ))}
      </div>
    );
  }

  const kpiCards = [
    { label: "Total Enquiries", val: data.kpis.totalEnquiries, icon: Users },
    { label: "Today's Enquiries", val: data.kpis.todayEnquiries, icon: Sparkles },
    { label: "New Leads", val: data.kpis.newLeads, icon: Mail },
    { label: "Contacted Leads", val: data.kpis.contactedLeads, icon: Activity },
    { label: "Site Visit Bookings", val: data.kpis.siteVisitBookings, icon: Calendar },
    { label: "Brochure Requests", val: data.kpis.brochureRequests, icon: Download },
    { label: "Property Categories", val: data.kpis.propertyCategories, icon: FolderKanban },
    { label: "Published Properties", val: data.kpis.publishedProperties, icon: Building2 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-[#0F243E] sm:text-4xl">
            Executive Dashboard
          </h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
            Real-time CRM, Inventory & CMS Telemetry
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/pages"
            className="border border-[#0F243E]/30 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0F243E] hover:bg-[#F8F6F2]"
          >
            Open Page Builder
          </Link>
          <Link
            href="/admin/leads"
            className="bg-[#0F243E] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#1B395F]"
          >
            Manage Leads
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {c.label}
                </span>
                <Icon className="h-4 w-4 text-[#8E6A34]" />
              </div>
              <p className="mt-3 font-editorial text-4xl font-medium text-[#0F243E]">{c.val}</p>
            </div>
          );
        })}
      </div>

      {/* Monthly Analytics + Funnel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8">
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6A34]">
            Monthly Enquiry & Site Visit Trend
          </h2>
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyLeads}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#CBD5E1",
                    color: "#0F243E",
                  }}
                />
                <Bar dataKey="enquiries" name="Enquiries" fill="#0F243E" radius={[2, 2, 0, 0]} />
                <Bar dataKey="site_visits" name="Site Visits" fill="#B88E4A" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6A34]">
            Lead Status Distribution
          </h2>
          <ul className="mt-5 space-y-3 text-sm">
            {data.statusBreakdown.length === 0 ? (
              <li className="text-xs text-slate-500">No enquiries recorded yet.</li>
            ) : (
              data.statusBreakdown.map((st) => (
                <li
                  key={st.status}
                  className="flex items-center justify-between border-b border-slate-100 pb-2.5"
                >
                  <span className="capitalize text-slate-700">{st.status.replace(/_/g, " ")}</span>
                  <span className="font-mono font-semibold text-[#0F243E]">{st.count}</span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Recent Leads & Audit Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6A34]">
              Latest Enquiries
            </h2>
            <Link href="/admin/leads" className="text-xs font-semibold text-[#0F243E] hover:underline">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-2.5">Ref</th>
                  <th className="py-2.5">Client</th>
                  <th className="py-2.5">Category</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentLeads.map((lead) => (
                  <tr key={lead.id}>
                    <td className="py-3 font-mono font-semibold text-[#8E6A34]">{lead.reference_code}</td>
                    <td className="py-3">
                      <p className="font-medium text-[#0F243E]">{lead.full_name}</p>
                      <p className="text-[11px] text-slate-500">{lead.phone}</p>
                    </td>
                    <td className="py-3 capitalize text-slate-600">
                      {String(lead.category).replace(/_/g, " ")}
                    </td>
                    <td className="py-3">
                      <span className="border border-[#B88E4A]/40 bg-[#F8F6F2] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#8E6A34]">
                        {String(lead.status).replace(/_/g, " ")}
                      </span>
                    </td>
                  </tr>
                ))}
                {data.recentLeads.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-500">
                      No leads captured yet. Submit an enquiry on the website to test live CRM capture.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6A34]">
            Recent Admin Activity
          </h2>
          <ul className="space-y-3 text-xs">
            {data.recentActivity.map((act) => (
              <li key={act.id} className="border-b border-slate-100 pb-2.5">
                <span className="font-semibold text-[#0F243E]">{act.action}</span>{" "}
                <span className="text-slate-600">on {act.module}</span>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {act.user_email || "System"} · {act.created_at}
                </p>
              </li>
            ))}
            {data.recentActivity.length === 0 && (
              <li className="text-slate-500">No activity logged yet.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
