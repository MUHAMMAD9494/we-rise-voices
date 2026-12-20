"use client";

import React, { useState } from "react";
import { Download, ExternalLink, FileText, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import type { ResourceCategory, ResourceFileType, ResourceItem } from "@/lib/types";
import { RESOURCE_CATEGORIES } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface FormState {
  title: string;
  summary: string;
  summary_ha: string;
  summary_kr: string;
  category: ResourceCategory;
  language: string;
  file_url: string;
  file_type: ResourceFileType;
  file_size_label: string;
  published_at: string;
  featured: boolean;
  is_published: boolean;
}

const emptyForm = (): FormState => ({
  title: "",
  summary: "",
  summary_ha: "",
  summary_kr: "",
  category: "Annual Report",
  language: "English",
  file_url: "",
  file_type: "PDF",
  file_size_label: "",
  published_at: new Date().toISOString().slice(0, 10),
  featured: false,
  is_published: true,
});

export function ResourcesManager({
  resources,
  canWrite,
  onRefresh,
}: {
  resources: ResourceItem[];
  canWrite: boolean;
  onRefresh: () => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setForm(emptyForm());
    setEditingId("new");
    setError(null);
  }

  function openEdit(r: ResourceItem) {
    setForm({
      title: r.title,
      summary: r.summary,
      summary_ha: r.summary_ha || "",
      summary_kr: r.summary_kr || "",
      category: r.category,
      language: r.language || "English",
      file_url: r.file_url,
      file_type: r.file_type,
      file_size_label: r.file_size_label || "",
      published_at: (r.published_at || "").slice(0, 10),
      featured: r.featured,
      is_published: r.is_published,
    });
    setEditingId(r.id);
    setError(null);
  }

  async function handleFileUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "resources");
      fd.append("kind", "document");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as {
        data?: { url: string; mime: string; size: number };
        url?: string;
        mime?: string;
        size?: number;
        error?: string;
      };
      if (!res.ok) {
        setError(json.error || "File upload failed.");
        return;
      }
      const d = json.data ?? json;
      const kb = Math.max(1, Math.round((d.size || file.size) / 1024));
      const sizeLabel = kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
      const fType: ResourceFileType = (d.mime || file.type).includes("pdf") ? "PDF" : "IMAGE";
      setForm((prev) => ({
        ...prev,
        file_url: d.url || prev.file_url,
        file_type: fType,
        file_size_label: sizeLabel,
      }));
    } catch {
      setError("Network error while uploading file.");
    } finally {
      setUploading(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url = editingId === "new" ? "/api/admin/resources" : `/api/admin/resources/${editingId}`;
      const method = editingId === "new" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Could not save resource.");
        return;
      }
      setEditingId(null);
      await onRefresh();
    } catch {
      setError("Network error while saving resource.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(r: ResourceItem) {
    if (!window.confirm(`Delete resource “${r.title}”?`)) return;
    const res = await fetch(`/api/admin/resources/${r.id}`, { method: "DELETE" });
    if (res.ok) await onRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Resource Library &amp; Institutional Publications
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Upload PDFs (Annual Reports, Policy Briefs, Safeguarding Guides, Toolkits) or link external documents for /resources.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/resources"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-900/15 bg-white px-4 py-2 text-xs font-bold text-cobalt-800 hover:bg-canvas"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>View /resources</span>
          </a>
          {canWrite && (
            <button
              type="button"
              onClick={openNew}
              className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Resource</span>
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-cobalt-900/10 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-cobalt-900/10 bg-canvas text-[11px] font-extrabold uppercase tracking-wider text-cobalt-900/60">
            <tr>
              <th className="px-4 py-3">Document</th>
              <th className="px-4 py-3">Category &amp; Language</th>
              <th className="px-4 py-3">Downloads</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cobalt-900/8">
            {resources.map((r) => (
              <tr key={r.id} className="hover:bg-canvas/60">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-700">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-bold text-cobalt-950">{r.title}</p>
                      <p className="text-[11px] text-cobalt-900/60">
                        {r.file_type}
                        {r.file_size_label ? ` · ${r.file_size_label}` : ""} · {formatDate(r.published_at)}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className="rounded-full bg-cobalt-50 px-2.5 py-0.5 text-[10px] font-bold text-cobalt-800">
                    {r.category}
                  </span>
                  <span className="ml-1.5 text-[11px] text-cobalt-900/70">{r.language}</span>
                  {!r.is_published && (
                    <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      Draft
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 font-mono font-bold text-teal-700">
                  {r.download_count || 0}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    <a
                      href={r.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open file"
                      className="rounded-lg border border-cobalt-900/12 p-1.5 text-cobalt-700 hover:bg-canvas"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                    {canWrite && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(r)}
                          className="rounded-lg border border-cobalt-900/12 p-1.5 text-cobalt-700 hover:bg-canvas cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(r)}
                          className="rounded-lg border border-rose-200 p-1.5 text-coral-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {resources.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-cobalt-900/60">
                  No documents uploaded yet. Click <strong>Add Resource</strong> to publish your first report, policy brief, or toolkit.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {editingId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-cobalt-950/70 p-4 backdrop-blur-sm overflow-y-auto"
          onClick={() => setEditingId(null)}
        >
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-7 shadow-2xl space-y-4 my-8"
          >
            <div className="flex items-center justify-between border-b border-cobalt-900/10 pb-3">
              <h3 className="font-display text-lg font-extrabold text-cobalt-950">
                {editingId === "new" ? "Add Institutional Resource" : "Edit Resource"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-full p-1.5 text-cobalt-700 hover:bg-canvas cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-coral-400/40 px-3.5 py-2.5 text-xs font-bold text-coral-600">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. WE RISE VOICES 2026 Borno Youth Advocacy Annual Report"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as ResourceCategory })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs font-semibold"
                >
                  {RESOURCE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Language</label>
                <select
                  value={form.language}
                  onChange={(e) => setForm({ ...form, language: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs font-semibold"
                >
                  <option value="English">English</option>
                  <option value="Hausa">Hausa</option>
                  <option value="Kanuri">Kanuri</option>
                  <option value="Multilingual">Multilingual (EN / HA / KR)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Summary (English) *</label>
              <textarea
                required
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Summary — Hausa (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.summary_ha}
                  onChange={(e) => setForm({ ...form, summary_ha: e.target.value })}
                  placeholder="Takaitaccen bayani da Hausa…"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Summary — Kanuri (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.summary_kr}
                  onChange={(e) => setForm({ ...form, summary_kr: e.target.value })}
                  placeholder="Bayan Kanuri…"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
            </div>

            {/* PDF Upload + URL */}
            <div className="rounded-2xl border border-cobalt-900/12 bg-canvas p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-cobalt-950">Document File (PDF up to 10 MB) or External Link *</span>
                <label className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-700 px-3.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-cobalt-600 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? "Uploading…" : "Upload PDF / Image"}</span>
                  <input
                    type="file"
                    accept="application/pdf,image/*"
                    disabled={uploading}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleFileUpload(f);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              <input
                required
                value={form.file_url}
                onChange={(e) => setForm({ ...form, file_url: e.target.value })}
                placeholder="Uploaded PDF URL or https://..."
                className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3 py-2 text-xs"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-bold text-cobalt-900 mb-1">File Type</label>
                  <select
                    value={form.file_type}
                    onChange={(e) => setForm({ ...form, file_type: e.target.value as ResourceFileType })}
                    className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3 py-1.5 text-xs"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX</option>
                    <option value="ZIP">ZIP</option>
                    <option value="IMAGE">IMAGE</option>
                    <option value="LINK">External Link</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-cobalt-900 mb-1">File Size Label</label>
                  <input
                    value={form.file_size_label}
                    onChange={(e) => setForm({ ...form, file_size_label: e.target.value })}
                    placeholder="e.g. 1.4 MB"
                    className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-cobalt-900 mb-1">Publication Date</label>
                  <input
                    type="date"
                    required
                    value={form.published_at}
                    onChange={(e) => setForm({ ...form, published_at: e.target.value })}
                    className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-cobalt-900">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                />
                Publish publicly on /resources
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Pin to top (Featured)
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-cobalt-900/10">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-full border border-cobalt-900/15 px-4 py-2 text-xs font-bold text-cobalt-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded-full bg-cobalt-700 px-5 py-2 text-xs font-extrabold text-white hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Saving…" : "Save Resource"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
