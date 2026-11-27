"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import type { AdminResourceConfig } from "@/lib/services/admin-resource-registry";

export default function AdminDynamicResourcePage() {
  const params = useParams();
  const resource = String(params.resource || "");
  const [config, setConfig] = useState<AdminResourceConfig | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [editing, setEditing] = useState<Record<string, any> | null>(null);
  const [pickerField, setPickerField] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    const res = await fetch(`/api/admin/resources/${resource}`);
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to load module.");
      return;
    }
    setConfig(data.config);
    setRows(data.rows || []);
  }, [resource]);

  useEffect(() => {
    if (resource) load();
  }, [resource, load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    const isEdit = Boolean(editing.id);
    const payload: Record<string, any> = { ...editing };

    // Parse JSON fields if edited as string
    if (config) {
      for (const f of config.fields) {
        if (f.type === "json" && typeof payload[f.name] === "string") {
          try {
            payload[f.name] = JSON.parse(payload[f.name]);
          } catch {
            setError(`Field "${f.label}" must be valid JSON.`);
            return;
          }
        }
      }
    }

    const res = await fetch(
      isEdit ? `/api/admin/resources/${resource}/${editing.id}` : `/api/admin/resources/${resource}`,
      {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Save failed.");
      return;
    }
    setEditing(null);
    load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await fetch(`/api/admin/resources/${resource}/${deleteId}`, { method: "DELETE" });
    setDeleteId(null);
    load();
  };

  const startCreate = () => {
    if (!config) return;
    const blank: Record<string, any> = {};
    for (const f of config.fields) {
      blank[f.name] = f.type === "boolean" ? 1 : f.type === "number" ? 0 : f.type === "select" ? f.options?.[0]?.value || "" : "";
    }
    setEditing(blank);
  };

  if (error && !config) {
    return <div className="border border-rose-300 bg-rose-50 p-6 text-sm text-rose-800">{error}</div>;
  }

  if (!config) {
    return <div className="h-48 animate-pulse border border-slate-200 bg-white" />;
  }

  const previewCols = rows[0]
    ? Object.keys(rows[0]).filter((k) => !k.endsWith("_html") && !k.endsWith("_json") && k !== "password_hash").slice(0, 5)
    : ["id"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-[#0F243E]">{config.label}</h1>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
            Dynamic MySQL CMS Module · {rows.length} Records
          </p>
        </div>
        {!config.readOnly && (
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-2 bg-[#0F243E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#1B395F] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add New</span>
          </button>
        )}
      </div>

      {error && (
        <div className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">{error}</div>
      )}

      <div className="overflow-x-auto border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-[#F8F6F2] text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F243E]">
            <tr>
              {previewCols.map((c) => (
                <th key={c} className="px-4 py-3.5">{c.replace(/_/g, " ")}</th>
              ))}
              {!config.readOnly && <th className="px-4 py-3.5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                {previewCols.map((c) => (
                  <td key={c} className="max-w-[260px] truncate px-4 py-3.5 text-slate-700">
                    {row[c] === null || row[c] === undefined ? "—" : String(row[c])}
                  </td>
                ))}
                {!config.readOnly && (
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const clone = { ...row };
                          for (const f of config.fields) {
                            if (f.type === "json" && typeof clone[f.name] === "object" && clone[f.name] !== null) {
                              clone[f.name] = JSON.stringify(clone[f.name], null, 2);
                            }
                          }
                          setEditing(clone);
                        }}
                        className="border border-[#0F243E] px-3 py-1.5 text-[10px] font-semibold uppercase text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(row.id)}
                        className="border border-rose-300 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={previewCols.length + 1} className="px-4 py-12 text-center text-slate-500">
                  No records found in {config.label}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Dynamic Editor Modal */}
      <NativeModalDialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? `Edit ${config.label}` : `Create ${config.label}`}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            {config.fields.map((field) => (
              <div key={field.name}>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#0F243E]">
                  {field.label} {field.required ? "*" : ""}
                </label>

                {field.type === "textarea" || field.type === "richtext" || field.type === "json" ? (
                  <textarea
                    rows={field.type === "textarea" ? 3 : 6}
                    required={field.required}
                    value={editing[field.name] ?? ""}
                    onChange={(e) => setEditing({ ...editing, [field.name]: e.target.value })}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-[#16202C]"
                  />
                ) : field.type === "select" ? (
                  <select
                    value={editing[field.name] ?? ""}
                    onChange={(e) => setEditing({ ...editing, [field.name]: e.target.value })}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]"
                  >
                    {(field.options || []).map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                ) : field.type === "boolean" ? (
                  <select
                    value={Number(editing[field.name] ?? 0)}
                    onChange={(e) => setEditing({ ...editing, [field.name]: Number(e.target.value) })}
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]"
                  >
                    <option value={1}>Enabled / Yes</option>
                    <option value={0}>Disabled / No</option>
                  </select>
                ) : field.type === "image" ? (
                  <div className="mt-1 flex gap-2">
                    <input
                      value={editing[field.name] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [field.name]: e.target.value })}
                      className="flex-1 border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerField(field.name)}
                      className="border border-slate-300 px-3 text-[#0F243E] hover:bg-slate-50 cursor-pointer"
                    >
                      <ImageIcon className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <input
                    type={field.type === "number" ? "number" : field.type === "date" ? "date" : field.type === "password" ? "password" : "text"}
                    required={field.required && !(field.type === "password" && editing.id)}
                    placeholder={field.placeholder}
                    value={editing[field.name] ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        [field.name]: field.type === "number" ? Number(e.target.value) : e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[#16202C]"
                  />
                )}
              </div>
            ))}

            <button
              type="submit"
              className="w-full bg-[#0F243E] py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1B395F] cursor-pointer"
            >
              Save Record
            </button>
          </form>
        )}
      </NativeModalDialog>

      <MediaPicker
        open={pickerField !== null}
        onClose={() => setPickerField(null)}
        onSelect={(url) => editing && pickerField && setEditing({ ...editing, [pickerField]: url })}
      />

      <ConfirmDialog
        open={deleteId !== null}
        title="Confirm Deletion"
        message={`Permanently delete record #${deleteId} from ${config.label}?`}
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
