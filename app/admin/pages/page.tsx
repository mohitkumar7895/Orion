"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export default function AdminPageBuilderPage() {
  const [pages, setPages] = useState<any[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);
  const [pageDetail, setPageDetail] = useState<any | null>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [editingSection, setEditingSection] = useState<any | null>(null);
  const [creatingPage, setCreatingPage] = useState(false);
  const [newPageForm, setNewPageForm] = useState({ title: "", slug: "", hero_title: "", hero_subtitle: "", status: "published" });
  const [mediaTarget, setMediaTarget] = useState<"page_hero" | "section_bg" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: "page" | "section"; id: number; name: string } | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadPages = useCallback(async () => {
    const res = await fetch("/api/admin/pages");
    if (res.ok) {
      const data = await res.json();
      setPages(data.pages || []);
      if (!selectedPageId && data.pages?.[0]) {
        setSelectedPageId(data.pages[0].id);
      }
    }
  }, [selectedPageId]);

  const loadPageDetail = useCallback(async (id: number) => {
    const res = await fetch(`/api/admin/pages/${id}`);
    if (res.ok) {
      const data = await res.json();
      setPageDetail(data.page);
      setSections(data.sections || []);
      setTemplates(data.templates || []);
    }
  }, []);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  useEffect(() => {
    if (selectedPageId) loadPageDetail(selectedPageId);
  }, [selectedPageId, loadPageDetail]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  };

  const handleSavePage = async () => {
    if (!pageDetail) return;
    const res = await fetch(`/api/admin/pages/${pageDetail.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pageDetail),
    });
    if (res.ok) {
      flash("Page settings saved and published.");
      loadPages();
      loadPageDetail(pageDetail.id);
    }
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newPageForm, page_type: "custom" }),
    });
    if (res.ok) {
      const data = await res.json();
      setCreatingPage(false);
      setNewPageForm({ title: "", slug: "", hero_title: "", hero_subtitle: "", status: "published" });
      await loadPages();
      setSelectedPageId(data.id);
      flash("New custom CMS page created.");
    }
  };

  const handleAddSection = async (templateKey: string, templateName: string) => {
    if (!selectedPageId) return;
    const res = await fetch(`/api/admin/pages/${selectedPageId}/sections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        section_key: `${templateKey}_${Date.now().toString().slice(-4)}`,
        section_type: templateKey,
        title: templateName,
        text_theme: sections.length % 2 === 0 ? "dark" : "light",
        sort_order: sections.length + 1,
        is_enabled: 1,
      }),
    });
    if (res.ok) {
      flash(`Added "${templateName}" section.`);
      loadPageDetail(selectedPageId);
    }
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPageId || !editingSection) return;
    const res = await fetch(`/api/admin/pages/${selectedPageId}/sections`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingSection),
    });
    if (res.ok) {
      setEditingSection(null);
      flash("Section updated.");
      loadPageDetail(selectedPageId);
    }
  };

  const handleToggleSection = async (sec: any) => {
    if (!selectedPageId) return;
    await fetch(`/api/admin/pages/${selectedPageId}/sections`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...sec, is_enabled: sec.is_enabled ? 0 : 1 }),
    });
    loadPageDetail(selectedPageId);
  };

  const handleDuplicateSection = async (secId: number) => {
    if (!selectedPageId) return;
    const res = await fetch(`/api/admin/pages/${selectedPageId}/sections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ duplicate_section_id: secId }),
    });
    if (res.ok) {
      flash("Section duplicated.");
      loadPageDetail(selectedPageId);
    }
  };

  const persistReorder = async (next: any[]) => {
    setSections(next);
    if (!selectedPageId) return;
    await fetch(`/api/admin/pages/${selectedPageId}/sections`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((s) => s.id) }),
    });
    flash("Section order saved.");
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    persistReorder(next);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === "section" && selectedPageId) {
      await fetch(`/api/admin/pages/${selectedPageId}/sections?sectionId=${deleteTarget.id}`, {
        method: "DELETE",
      });
      loadPageDetail(selectedPageId);
      flash("Section deleted.");
    } else if (deleteTarget.type === "page") {
      await fetch(`/api/admin/pages/${deleteTarget.id}`, { method: "DELETE" });
      setSelectedPageId(null);
      await loadPages();
      flash("Custom page deleted.");
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-[#0F243E]">Website Page Builder</h1>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
            Dynamic Sections · Drag & Drop Ordering · Draft & Publish
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreatingPage(true)}
          className="inline-flex items-center gap-2 bg-[#0F243E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#1B395F] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Custom Page</span>
        </button>
      </div>

      {notice && (
        <div className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Page List */}
        <div className="border border-slate-200 bg-white p-4 shadow-sm lg:col-span-4">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
            All Website Pages ({pages.length})
          </p>
          <ul className="max-h-[70dvh] space-y-1.5 overflow-y-auto pr-1">
            {pages.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setSelectedPageId(p.id)}
                  className={`flex w-full items-center justify-between border px-3.5 py-2.5 text-left text-xs transition cursor-pointer ${
                    selectedPageId === p.id
                      ? "border-[#0F243E] bg-[#0F243E] text-white"
                      : "border-slate-200 bg-white text-[#16202C] hover:border-[#0F243E]/40 hover:bg-[#F8F6F2]"
                  }`}
                >
                  <div>
                    <p className="font-medium">{p.title}</p>
                    <p className={`text-[10px] ${selectedPageId === p.id ? "text-white/65" : "text-slate-500"}`}>
                      /{p.slug === "home" ? "" : p.slug}
                    </p>
                  </div>
                  <span className={`border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    selectedPageId === p.id
                      ? "border-[#D9B675]/60 text-[#D9B675]"
                      : "border-[#B88E4A]/40 bg-[#F8F6F2] text-[#8E6A34]"
                  }`}>
                    {p.status}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Selected Page & Section Canvas */}
        <div className="space-y-6 lg:col-span-8">
          {pageDetail && (
            <>
              {/* Page Metadata Editor */}
              <div className="border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-editorial text-2xl font-medium text-[#0F243E]">{pageDetail.title}</h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={pageDetail.slug === "home" ? "/" : `/${pageDetail.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#0F243E] hover:bg-slate-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </Link>
                    {!pageDetail.is_system && (
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({ type: "page", id: pageDetail.id, name: pageDetail.title })
                        }
                        className="border border-rose-300 px-3 py-2 text-[11px] font-semibold uppercase text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSavePage}
                      className="inline-flex items-center gap-1.5 bg-[#0F243E] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#1B395F] cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Page</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F243E]">Page Title</label>
                    <input
                      value={pageDetail.title || ""}
                      onChange={(e) => setPageDetail({ ...pageDetail, title: e.target.value })}
                      className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F243E]">Status</label>
                    <select
                      value={pageDetail.status || "published"}
                      onChange={(e) => setPageDetail({ ...pageDetail, status: e.target.value })}
                      className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F243E]">Hero Heading</label>
                    <input
                      value={pageDetail.hero_title || ""}
                      onChange={(e) => setPageDetail({ ...pageDetail, hero_title: e.target.value })}
                      className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F243E]">Hero Background Image</label>
                    <div className="mt-1 flex gap-2">
                      <input
                        value={pageDetail.hero_image_url || ""}
                        onChange={(e) => setPageDetail({ ...pageDetail, hero_image_url: e.target.value })}
                        className="flex-1 border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                      />
                      <button
                        type="button"
                        onClick={() => setMediaTarget("page_hero")}
                        className="border border-slate-300 px-3 text-[#0F243E] hover:bg-slate-50 cursor-pointer"
                        title="Pick from Media Library"
                      >
                        <ImageIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F243E]">Hero Subtitle</label>
                    <textarea
                      rows={2}
                      value={pageDetail.hero_subtitle || ""}
                      onChange={(e) => setPageDetail({ ...pageDetail, hero_subtitle: e.target.value })}
                      className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F243E]">
                      Page Body Content (HTML — sanitized & displayed live on this page)
                    </label>
                    <textarea
                      rows={4}
                      value={pageDetail.content_html || ""}
                      onChange={(e) => setPageDetail({ ...pageDetail, content_html: e.target.value })}
                      placeholder="Optional custom HTML content for About, Legal, or Custom CMS pages..."
                      className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-[#16202C]"
                    />
                  </div>
                </div>
              </div>

              {/* Section Stack with Drag & Drop */}
              <div className="border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6A34]">
                      Page Sections ({sections.length}) — Drag to Reorder
                    </h3>
                  </div>
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const key = e.target.value;
                      if (!key) return;
                      const tpl = templates.find((t) => t.template_key === key);
                      handleAddSection(key, tpl?.name || key);
                      e.target.value = "";
                    }}
                    className="border border-[#0F243E]/40 bg-white px-3 py-2 text-xs font-semibold text-[#0F243E]"
                  >
                    <option value="">+ Add Predefined Section...</option>
                    {templates.map((t) => (
                      <option key={t.template_key} value={t.template_key}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2.5">
                  {sections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      draggable
                      onDragStart={() => setDragIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragIdx === null || dragIdx === idx) return;
                        const next = [...sections];
                        const [moved] = next.splice(dragIdx, 1);
                        next.splice(idx, 0, moved);
                        setDragIdx(null);
                        persistReorder(next);
                      }}
                      className={`flex flex-wrap items-center justify-between gap-3 border px-4 py-3.5 transition ${
                        sec.is_enabled
                          ? "border-slate-200 bg-[#F8F6F2]/60"
                          : "border-slate-200 bg-slate-50 opacity-55"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <GripVertical className="h-4 w-4 cursor-grab text-slate-400" />
                        <div>
                          <p className="text-xs font-semibold text-[#0F243E]">
                            {idx + 1}. {sec.title || sec.section_type}
                          </p>
                          <p className="text-[10px] font-medium uppercase tracking-wider text-[#8E6A34]">
                            {sec.section_type} · {sec.text_theme} theme · {sec.animation_style}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => moveSection(idx, -1)} className="border border-slate-300 bg-white p-1.5 text-slate-600 hover:border-[#0F243E] cursor-pointer" title="Move Up">
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => moveSection(idx, 1)} className="border border-slate-300 bg-white p-1.5 text-slate-600 hover:border-[#0F243E] cursor-pointer" title="Move Down">
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => handleToggleSection(sec)} className="border border-slate-300 bg-white p-1.5 hover:border-[#0F243E] cursor-pointer" title="Enable / Disable">
                          {sec.is_enabled ? <Eye className="h-3.5 w-3.5 text-emerald-600" /> : <EyeOff className="h-3.5 w-3.5 text-slate-400" />}
                        </button>
                        <button type="button" onClick={() => handleDuplicateSection(sec.id)} className="border border-slate-300 bg-white p-1.5 text-slate-600 hover:border-[#0F243E] cursor-pointer" title="Duplicate Section">
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSection({ ...sec })}
                          className="border border-[#0F243E] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: "section", id: sec.id, name: sec.title || sec.section_type })}
                          className="border border-rose-300 bg-white p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete Section"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {sections.length === 0 && (
                    <p className="py-8 text-center text-xs text-slate-500">
                      No custom sections added yet. Choose a predefined section template above.
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Edit Section Modal */}
      <NativeModalDialog open={Boolean(editingSection)} onClose={() => setEditingSection(null)} title="Configure Section">
        {editingSection && (
          <form onSubmit={handleSaveSection} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Eyebrow</label>
                <input
                  value={editingSection.eyebrow || ""}
                  onChange={(e) => setEditingSection({ ...editingSection, eyebrow: e.target.value })}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Heading Title</label>
                <input
                  value={editingSection.title || ""}
                  onChange={(e) => setEditingSection({ ...editingSection, title: e.target.value })}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Subtitle</label>
              <input
                value={editingSection.subtitle || ""}
                onChange={(e) => setEditingSection({ ...editingSection, subtitle: e.target.value })}
                className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Description</label>
              <textarea
                rows={3}
                value={editingSection.description || ""}
                onChange={(e) => setEditingSection({ ...editingSection, description: e.target.value })}
                className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Theme</label>
                <select
                  value={editingSection.text_theme || "light"}
                  onChange={(e) => setEditingSection({ ...editingSection, text_theme: e.target.value })}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                >
                  <option value="light">Light (White / Ivory)</option>
                  <option value="dark">Royal Navy</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Animation Style</label>
                <select
                  value={editingSection.animation_style || "fade-up"}
                  onChange={(e) => setEditingSection({ ...editingSection, animation_style: e.target.value })}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                >
                  <option value="fade-up">Fade Up</option>
                  <option value="mask-reveal">Architectural Mask</option>
                  <option value="stagger">Staggered Reveal</option>
                  <option value="parallax-zoom">Parallax Zoom</option>
                  <option value="none">Disabled</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Primary CTA Label</label>
                <input
                  value={editingSection.cta_primary_label || ""}
                  onChange={(e) => setEditingSection({ ...editingSection, cta_primary_label: e.target.value })}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Background Image</label>
              <div className="mt-1 flex gap-2">
                <input
                  value={editingSection.background_image_url || ""}
                  onChange={(e) => setEditingSection({ ...editingSection, background_image_url: e.target.value })}
                  className="flex-1 border border-slate-300 bg-white px-3 py-2 text-xs text-[#16202C]"
                />
                <button
                  type="button"
                  onClick={() => setMediaTarget("section_bg")}
                  className="border border-slate-300 px-3 text-xs font-semibold text-[#0F243E] hover:bg-slate-50 cursor-pointer"
                >
                  Pick Media
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditingSection(null)} className="border border-slate-300 px-4 py-2 text-xs font-semibold text-[#0F243E] hover:bg-slate-50 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="bg-[#0F243E] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1B395F] cursor-pointer">
                Save Section
              </button>
            </div>
          </form>
        )}
      </NativeModalDialog>

      {/* New Page Modal */}
      <NativeModalDialog open={creatingPage} onClose={() => setCreatingPage(false)} title="Create New CMS Page">
        <form onSubmit={handleCreatePage} className="space-y-4">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Page Title *</label>
            <input
              required
              value={newPageForm.title}
              onChange={(e) => setNewPageForm({ ...newPageForm, title: e.target.value })}
              className="mt-1 w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#16202C]"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">URL Slug (auto if blank)</label>
            <input
              value={newPageForm.slug}
              onChange={(e) => setNewPageForm({ ...newPageForm, slug: e.target.value })}
              placeholder="e.g. corporate-leasing"
              className="mt-1 w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#16202C]"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">Hero Subtitle</label>
            <textarea
              rows={2}
              value={newPageForm.hero_subtitle}
              onChange={(e) => setNewPageForm({ ...newPageForm, hero_subtitle: e.target.value })}
              className="mt-1 w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#16202C]"
            />
          </div>
          <button type="submit" className="w-full bg-[#0F243E] py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1B395F] cursor-pointer">
            Create Page
          </button>
        </form>
      </NativeModalDialog>

      <MediaPicker
        open={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        onSelect={(url) => {
          if (mediaTarget === "page_hero" && pageDetail) setPageDetail({ ...pageDetail, hero_image_url: url });
          if (mediaTarget === "section_bg" && editingSection) setEditingSection({ ...editingSection, background_image_url: url });
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Confirm Deletion"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
