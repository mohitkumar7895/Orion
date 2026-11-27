"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Search, Upload } from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";
import type { MediaItem } from "@/lib/types";

interface MediaPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string, item?: MediaItem) => void;
  currentUrl?: string | null;
}

export function MediaPicker({ open, onClose, onSelect, currentUrl }: MediaPickerProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [queryText, setQueryText] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/media?q=${encodeURIComponent(queryText)}`);
    if (res.ok) {
      const data = await res.json();
      setItems(data.items || []);
    }
  }, [queryText]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "cms");
      const res = await fetch("/api/admin/media/upload", { method: "POST", body: fd });
      if (res.ok) {
        const data = await res.json();
        await load();
        if (data.publicUrl) {
          onSelect(data.publicUrl);
          onClose();
        }
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <NativeModalDialog open={open} onClose={onClose} title="Media Library Picker" subtitle="Select an existing asset or upload a new file." wide>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search by title, filename, or alt text..."
            className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-[#16202C] focus:border-[#0F243E] focus:outline-none"
          />
        </div>
        <label className="inline-flex items-center gap-2 bg-[#0F243E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#1B395F] cursor-pointer">
          <Upload className="h-4 w-4" />
          <span>{uploading ? "Uploading..." : "Upload New"}</span>
          <input type="file" accept="image/*,video/mp4,application/pdf" className="hidden" onChange={handleUpload} />
        </label>
      </div>

      <div className="grid max-h-[55dvh] grid-cols-2 gap-4 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => {
          const selected = currentUrl === item.public_url;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.public_url, item);
                onClose();
              }}
              className={`group relative overflow-hidden border text-left transition cursor-pointer ${
                selected ? "border-[#0F243E] ring-2 ring-[#0F243E]" : "border-slate-200 hover:border-[#0F243E]"
              }`}
            >
              <div className="aspect-[4/3] bg-[#F8F6F2]">
                {item.media_type === "image" ? (
                  <img src={item.public_url} alt={item.alt_text || item.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs font-semibold uppercase tracking-widest text-[#8E6A34]">
                    {item.media_type}
                  </div>
                )}
              </div>
              <div className="bg-white p-2.5">
                <p className="truncate text-xs font-medium text-[#0F243E]">{item.title}</p>
                <p className="truncate text-[10px] text-slate-500">{item.category}</p>
              </div>
              {selected && (
                <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center bg-[#0F243E] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
      {items.length === 0 && (
        <p className="py-12 text-center text-sm text-slate-500">
          No media files found. Upload an image above or run <code>npm run media:import</code>.
        </p>
      )}
    </NativeModalDialog>
  );
}
