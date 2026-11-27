"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

const EMPTY_BANNER = {
  title: "",
  eyebrow: "ORION ONE32 · SECTOR 132, NOIDA",
  subtitle: "",
  location_label: "Plot No. A-9, Sector 132, Noida Expressway",
  media_type: "image",
  media_url: "/images/hero/hero-main.svg",
  alt_text: "",
  primary_cta_label: "Explore Spaces",
  primary_cta_url: "#spaces",
  secondary_cta_label: "Download Brochure",
  secondary_cta_url: "/download-brochure",
  tertiary_cta_label: "Book a Site Visit",
  tertiary_cta_url: "/book-site-visit",
  overlay_opacity: 0.52,
  animation_preset: "cinematic-zoom",
  sort_order: 1,
  is_active: 1,
};

export default function AdminHeroBannersPage() {
  const [banners, setBanners] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/hero-banners");
    if (res.ok) {
      const data = await res.json();
      setBanners(data.banners || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const isEdit = Boolean(editing.id);
    const res = await fetch(isEdit ? `/api/admin/hero-banners/${editing.id}` : "/api/admin/hero-banners", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      setEditing(null);
      load();
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await fetch(`/api/admin/hero-banners/${deleteId}`, { method: "DELETE" });
    setDeleteId(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-[#0F243E]">Hero Banner Management</h1>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
            Multi-Slide Fullscreen Cinematic Banners
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_BANNER, sort_order: banners.length + 1 })}
          className="inline-flex items-center gap-2 bg-[#0F243E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#1B395F] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Hero Slide</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {banners.map((b) => (
          <div key={b.id} className="overflow-hidden border border-slate-200 bg-white shadow-sm">
            <div className="relative aspect-[16/9] bg-[#F8F6F2]">
              <img src={b.media_url} alt={b.title} className="h-full w-full object-cover" />
              <span className="absolute left-3 top-3 bg-[#0F243E]/90 px-2.5 py-1 text-[10px] font-semibold uppercase text-white">
                Order #{b.sort_order} · {b.is_active ? "Active" : "Disabled"}
              </span>
            </div>
            <div className="p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">{b.eyebrow}</p>
              <h2 className="mt-1 font-editorial text-2xl font-medium text-[#0F243E]">{b.title}</h2>
              <p className="mt-2 line-clamp-2 text-xs text-slate-600">{b.subtitle}</p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing({ ...b })}
                  className="border border-[#0F243E] px-4 py-2 text-xs font-semibold uppercase text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer"
                >
                  Edit Slide
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(b.id)}
                  className="border border-rose-300 p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <NativeModalDialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? "Edit Hero Banner" : "Add Hero Banner"}>
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Main Heading *</label>
              <input required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Eyebrow</label>
                <input value={editing.eyebrow || ""} onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Location Label</label>
                <input value={editing.location_label || ""} onChange={(e) => setEditing({ ...editing, location_label: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Subtitle</label>
              <textarea rows={2} value={editing.subtitle || ""} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Background Media URL *</label>
              <div className="mt-1 flex gap-2">
                <input required value={editing.media_url} onChange={(e) => setEditing({ ...editing, media_url: e.target.value })} className="flex-1 border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
                <button type="button" onClick={() => setPickerOpen(true)} className="border border-slate-300 px-3 text-[#0F243E] hover:bg-slate-50 cursor-pointer">
                  <ImageIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Order</label>
                <input type="number" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Overlay (0–0.9)</label>
                <input type="number" step="0.05" min="0" max="0.9" value={editing.overlay_opacity} onChange={(e) => setEditing({ ...editing, overlay_opacity: Number(e.target.value) })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Status</label>
                <select value={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: Number(e.target.value) })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]">
                  <option value={1}>Active</option>
                  <option value={0}>Hidden</option>
                </select>
              </div>
            </div>
            <button type="submit" className="w-full bg-[#0F243E] py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1B395F] cursor-pointer">
              Save Hero Slide
            </button>
          </form>
        )}
      </NativeModalDialog>

      <MediaPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={(url) => editing && setEditing({ ...editing, media_url: url })} />
      <ConfirmDialog open={deleteId !== null} title="Delete Hero Banner" message="Remove this hero banner slide?" onCancel={() => setDeleteId(null)} onConfirm={handleDelete} />
    </div>
  );
}
