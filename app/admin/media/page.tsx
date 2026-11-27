"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Search, Trash2, Upload } from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import type { MediaItem } from "@/lib/types";
import { formatFileSize } from "@/lib/utils";

export default function AdminMediaLibraryPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [uploadCategory, setUploadCategory] = useState("gallery");
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(
      `/api/admin/media?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`
    );
    if (res.ok) {
      const data = await res.json();
      setItems(data.items || []);
    }
  }, [q, category]);

  useEffect(() => {
    load();
  }, [load]);

  const uploadFiles = async (files: FileList | null, replaceId?: number) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("category", uploadCategory);
        if (replaceId) fd.append("replace_id", String(replaceId));
        const res = await fetch("/api/admin/media/upload", { method: "POST", body: fd });
        if (!res.ok) {
          const json = await res.json();
          setError(json.error || "Upload failed");
        }
      }
      await load();
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await fetch(`/api/admin/media/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setEditing(null);
    load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await fetch(`/api/admin/media/${deleteId}`, { method: "DELETE" });
    setDeleteId(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-medium text-[#0F243E]">Media Library</h1>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
          Drag-and-Drop Uploads · File Replacement · ALT Text & Focal Points
        </p>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          uploadFiles(e.dataTransfer.files);
        }}
        className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 bg-white p-8 text-center transition hover:border-[#0F243E]"
      >
        <Upload className="h-8 w-8 text-[#8E6A34]" />
        <p className="mt-3 text-sm text-[#0F243E]">
          Drag & drop official project images, floor plans, videos (MP4/WebM), or PDF brochures here
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            className="border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
          >
            {["hero", "logo", "exterior", "interior", "office", "retail", "studio", "amenities", "gallery", "floor-plans", "construction", "brochure"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <label className="bg-[#0F243E] px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1B395F] cursor-pointer">
            {uploading ? "Uploading..." : "Select Files"}
            <input type="file" multiple accept="image/*,video/mp4,video/webm,application/pdf" className="hidden" onChange={(e) => uploadFiles(e.target.files)} />
          </label>
        </div>
        {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search media by title, filename, or ALT text..."
            className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-xs text-[#16202C]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-slate-300 bg-white px-3 py-2.5 text-xs text-[#16202C]"
        >
          <option value="all">All Categories</option>
          {["hero", "logo", "exterior", "interior", "office", "retail", "studio", "amenities", "gallery", "floor-plans", "construction", "brochure", "general"].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.id} className="overflow-hidden border border-slate-200 bg-white shadow-sm">
            <div className="relative aspect-[4/3] bg-[#F8F6F2]">
              {item.media_type === "image" ? (
                <img src={item.public_url} alt={item.alt_text || item.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-xs font-semibold uppercase tracking-widest text-[#8E6A34]">
                  {item.media_type}
                </div>
              )}
              {item.is_placeholder === 1 && (
                <span className="absolute left-2 top-2 bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800">
                  Placeholder
                </span>
              )}
            </div>
            <div className="p-4 text-xs">
              <p className="truncate font-semibold text-[#0F243E]">{item.title}</p>
              <p className="mt-1 truncate text-[11px] text-slate-500">
                {item.category} · {formatFileSize(item.file_size)}
              </p>
              <div className="mt-4 flex items-center justify-between gap-2">
                <button type="button" onClick={() => setEditing({ ...item })} className="border border-[#0F243E] px-3 py-1.5 text-[10px] font-semibold uppercase text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer">
                  Edit Meta
                </button>
                <label className="inline-flex items-center gap-1 border border-slate-300 px-2.5 py-1.5 text-[10px] font-semibold uppercase text-slate-700 hover:border-[#0F243E] cursor-pointer">
                  <RefreshCw className="h-3 w-3" />
                  <span>Replace</span>
                  <input type="file" className="hidden" onChange={(e) => uploadFiles(e.target.files, item.id)} />
                </label>
                <button type="button" onClick={() => setDeleteId(item.id)} className="border border-rose-300 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <NativeModalDialog open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Media Details">
        {editing && (
          <form onSubmit={handleSaveMeta} className="space-y-4">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Public URL</label>
              <input readOnly value={editing.public_url} className="mt-1 w-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600" />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Title</label>
              <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Descriptive ALT Text (SEO & Accessibility)</label>
              <input value={editing.alt_text || ""} onChange={(e) => setEditing({ ...editing, alt_text: e.target.value })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Focal X (%)</label>
                <input type="number" min="0" max="100" value={editing.focal_point_x} onChange={(e) => setEditing({ ...editing, focal_point_x: Number(e.target.value) })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Focal Y (%)</label>
                <input type="number" min="0" max="100" value={editing.focal_point_y} onChange={(e) => setEditing({ ...editing, focal_point_y: Number(e.target.value) })} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]" />
              </div>
            </div>
            <button type="submit" className="w-full bg-[#0F243E] py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1B395F] cursor-pointer">
              Save Metadata
            </button>
          </form>
        )}
      </NativeModalDialog>

      <ConfirmDialog open={deleteId !== null} title="Delete Media File" message="Remove this file from the Media Library?" onCancel={() => setDeleteId(null)} onConfirm={handleDelete} />
    </div>
  );
}
