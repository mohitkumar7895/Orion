"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

const EMPTY_PROP = {
  category_id: 1,
  title: "",
  slug: "",
  short_description: "",
  full_description: "",
  unit_size_label: "",
  starting_price_label: "Price on Request",
  floor_level: "",
  tower_block: "",
  possession_status: "",
  availability_status: "available",
  featured_image_url: "/images/office/grade-a-office.svg",
  floor_plan_url: "/images/floor-plans/office-floor-plan.svg",
  brochure_url: "/download-brochure",
  rera_number: "UPRERAPRJ960554",
  is_featured: 1,
  is_published: 1,
  sort_order: 1,
  meta_title: "",
  meta_description: "",
  featuresText: "",
};

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [pickerField, setPickerField] = useState<"featured_image_url" | "floor_plan_url" | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/properties");
    if (res.ok) {
      const data = await res.json();
      setProperties(data.properties || []);
      setCategories(data.categories || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openEdit = async (id: number) => {
    const res = await fetch(`/api/admin/properties/${id}`);
    if (res.ok) {
      const data = await res.json();
      const p = data.property;
      setEditing({
        ...p,
        featuresText: (p.features || []).map((f: any) => f.feature_text).join("\n"),
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const features = String(editing.featuresText || "")
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = { ...editing, features };
    const isEdit = Boolean(editing.id);
    const res = await fetch(isEdit ? `/api/admin/properties/${editing.id}` : "/api/admin/properties", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditing(null);
      load();
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await fetch(`/api/admin/properties/${deleteId}`, { method: "DELETE" });
    setDeleteId(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-[#0F243E]">Property Inventory Management</h1>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
            Commercial Spaces, Specifications, Floor Plans & SEO
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_PROP, category_id: categories[0]?.id || 1 })}
          className="inline-flex items-center gap-2 bg-[#0F243E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#1B395F] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Property</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-[#F8F6F2] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F243E]">
            <tr>
              <th className="px-4 py-3.5">Property</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Sizes & Pricing</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {properties.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <img src={p.featured_image_url || "/images/placeholders/default-luxury.svg"} alt={p.title} className="h-12 w-16 border border-slate-200 object-cover" />
                    <div>
                      <p className="font-medium text-[#0F243E]">{p.title}</p>
                      <p className="text-[11px] text-slate-500">/properties/{p.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 font-medium text-[#8E6A34]">{p.category_name}</td>
                <td className="px-4 py-4">
                  <p className="text-[#16202C]">{p.unit_size_label}</p>
                  <p className="text-[11px] text-slate-500">{p.starting_price_label}</p>
                </td>
                <td className="px-4 py-4">
                  <span className="border border-[#B88E4A]/40 bg-[#F8F6F2] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#8E6A34]">
                    {p.availability_status}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link href={`/properties/${p.slug}`} target="_blank" className="border border-slate-300 p-2 text-[#0F243E] hover:bg-slate-50" title="View Live">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button type="button" onClick={() => openEdit(p.id)} className="border border-[#0F243E] px-3 py-1.5 font-semibold uppercase text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer">
                      Edit
                    </button>
                    <button type="button" onClick={() => setDeleteId(p.id)} className="border border-rose-300 p-2 text-rose-600 hover:bg-rose-50 cursor-pointer">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <NativeModalDialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? "Edit Property" : "Create Property"} wide>
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Property Title *</label>
                <input required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Category *</label>
                <select value={editing.category_id} onChange={(e) => setEditing({ ...editing, category_id: Number(e.target.value) })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]">
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">URL Slug</label>
                <input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="auto-generated-from-title" className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Unit Size Range</label>
                <input value={editing.unit_size_label || ""} onChange={(e) => setEditing({ ...editing, unit_size_label: e.target.value })} placeholder="535 – 5,000+ Sq. Ft." className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Starting Price Label</label>
                <input value={editing.starting_price_label || ""} onChange={(e) => setEditing({ ...editing, starting_price_label: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Availability Status</label>
                <select value={editing.availability_status} onChange={(e) => setEditing({ ...editing, availability_status: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]">
                  <option value="available">Available</option>
                  <option value="limited">Limited Inventory</option>
                  <option value="enquire_only">Enquire Only</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="sold_out">Allocated / Sold Out</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Featured Image</label>
                <div className="mt-1 flex gap-2">
                  <input value={editing.featured_image_url || ""} onChange={(e) => setEditing({ ...editing, featured_image_url: e.target.value })} className="flex-1 border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
                  <button type="button" onClick={() => setPickerField("featured_image_url")} className="border border-slate-300 px-3 text-[#0F243E] hover:bg-slate-50 cursor-pointer"><ImageIcon className="h-4 w-4" /></button>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Floor Plan Image</label>
                <div className="mt-1 flex gap-2">
                  <input value={editing.floor_plan_url || ""} onChange={(e) => setEditing({ ...editing, floor_plan_url: e.target.value })} className="flex-1 border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
                  <button type="button" onClick={() => setPickerField("floor_plan_url")} className="border border-slate-300 px-3 text-[#0F243E] hover:bg-slate-50 cursor-pointer"><ImageIcon className="h-4 w-4" /></button>
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Short Summary</label>
              <textarea rows={2} value={editing.short_description || ""} onChange={(e) => setEditing({ ...editing, short_description: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Full Description (HTML allowed, sanitized server-side)</label>
              <textarea rows={4} value={editing.full_description || ""} onChange={(e) => setEditing({ ...editing, full_description: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Key Features (one per line)</label>
              <textarea rows={3} value={editing.featuresText || ""} onChange={(e) => setEditing({ ...editing, featuresText: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="border border-slate-300 px-5 py-2.5 text-xs font-semibold text-[#0F243E] hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button type="submit" className="bg-[#0F243E] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1B395F] cursor-pointer">Save Property</button>
            </div>
          </form>
        )}
      </NativeModalDialog>

      <MediaPicker
        open={pickerField !== null}
        onClose={() => setPickerField(null)}
        onSelect={(url) => editing && pickerField && setEditing({ ...editing, [pickerField]: url })}
      />
      <ConfirmDialog open={deleteId !== null} title="Delete Property" message="Permanently delete this property listing?" onCancel={() => setDeleteId(null)} onConfirm={handleDelete} />
    </div>
  );
}
