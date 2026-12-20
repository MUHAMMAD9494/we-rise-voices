"use client";

import React, { useState } from "react";
import { Pencil, Play, Plus, Trash2, X } from "lucide-react";
import type { Advocate, Lga, MediaItem, Programme } from "@/lib/types";
import { PLATFORM_LABELS } from "@/lib/embeds";
import { ImageUploadField } from "./ImageUploadField";
import { formatDate } from "@/lib/utils";

interface Props {
  media: MediaItem[];
  categories: string[];
  languages: string[];
  programmes: Programme[];
  lgas: Lga[];
  advocates: Advocate[];
  canWrite: boolean;
  onRefresh: () => Promise<void>;
}

const emptyMedia = (cat: string) => ({
  title: "",
  description: "",
  summary_ha: "",
  summary_kr: "",
  thumbnail_url: "",
  video_url: "",
  category: cat,
  language: "English",
  format: "long" as "long" | "short",
  published_at: new Date().toISOString().slice(0, 10),
  programme_id: "",
  lga_id: "",
  advocate_ids: [] as string[],
  featured: false,
  is_published: true,
});

export function MediaManager({
  media,
  categories,
  languages,
  programmes,
  lgas,
  advocates,
  canWrite,
  onRefresh,
}: Props) {
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState(emptyMedia(categories[0] || "Advocacy Videos"));
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openNew = () => {
    setForm(emptyMedia(categories[0] || "Advocacy Videos"));
    setError(null);
    setEditingId("new");
  };

  const openEdit = (m: MediaItem) => {
    setForm({
      title: m.title,
      description: m.description,
      summary_ha: m.summary_ha ?? "",
      summary_kr: m.summary_kr ?? "",
      thumbnail_url: m.thumbnail_url ?? "",
      video_url: m.video_url,
      category: m.category,
      language: m.language,
      format: m.format,
      published_at: m.published_at.slice(0, 10),
      programme_id: m.programme_id ?? "",
      lga_id: m.lga_id ?? "",
      advocate_ids: m.advocate_ids,
      featured: m.featured,
      is_published: m.is_published,
    });
    setError(null);
    setEditingId(m.id);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url = editingId === "new" ? "/api/admin/media" : `/api/admin/media/${editingId}`;
      const method = editingId === "new" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          published_at: new Date(form.published_at).toISOString(),
          programme_id: form.programme_id || null,
          lga_id: form.lga_id || null,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Could not save media item.");
        return;
      }
      setEditingId(null);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (m: MediaItem) => {
    if (!window.confirm(`Delete media item “${m.title}”?`)) return;
    const res = await fetch(`/api/admin/media/${m.id}`, { method: "DELETE" });
    if (res.ok) await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Media & Video Management
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Embed videos from YouTube, Facebook, Instagram, and TikTok with custom thumbnails, categories, and LGA/advocate links.
          </p>
        </div>
        {canWrite && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Video / Story</span>
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {media.map((m) => (
          <div
            key={m.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-cobalt-900/10 bg-white shadow-sm"
          >
            <div className="relative h-36 bg-cobalt-950">
              <img
                src={m.thumbnail_url || "/images/studio.jpg"}
                alt={m.title}
                className="h-full w-full object-cover opacity-85"
              />
              <div className="absolute left-3 top-3 flex gap-1.5">
                <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-cobalt-950">
                  {m.category}
                </span>
                <span className="rounded-full bg-cobalt-950/80 px-2.5 py-0.5 text-[10px] font-bold text-sun-300">
                  {PLATFORM_LABELS[m.platform]}
                </span>
              </div>
              {m.featured && (
                <span className="absolute right-3 top-3 rounded-full bg-sun-400 px-2 py-0.5 text-[10px] font-extrabold text-cobalt-950">
                  Featured
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-center justify-between text-[11px] text-cobalt-900/55">
                <span>
                  {m.language} · {formatDate(m.published_at)}
                </span>
                <span className={m.is_published ? "text-teal-700 font-bold" : "text-slate-500"}>
                  {m.is_published ? "Published" : "Draft"}
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-sm font-extrabold text-cobalt-950">
                {m.title}
              </h3>
              <p className="mt-1 line-clamp-2 flex-1 text-xs text-cobalt-900/70">{m.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-cobalt-900/8 pt-3">
                <span className="text-[11px] text-cobalt-900/55 truncate max-w-[160px]">
                  {m.video_url ? (
                    <span className="inline-flex items-center gap-1 text-teal-700 font-semibold">
                      <Play className="h-3 w-3" /> Video linked
                    </span>
                  ) : (
                    "No video URL yet"
                  )}
                </span>
                {canWrite && (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="rounded-lg border border-cobalt-900/12 p-1.5 text-cobalt-700 hover:bg-canvas cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(m)}
                      className="rounded-lg border border-rose-200 p-1.5 text-coral-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {editingId && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-cobalt-950/70 p-4 sm:py-10 backdrop-blur-sm"
          onClick={() => setEditingId(null)}
        >
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-cobalt-900/10 pb-3">
              <h3 className="font-display text-xl font-extrabold text-cobalt-950">
                {editingId === "new" ? "Add Video / Media Story" : "Edit Media Item"}
              </h3>
              <button type="button" onClick={() => setEditingId(null)} className="p-1.5 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                External Video URL (YouTube, Facebook, Instagram, or TikTok)
              </label>
              <input
                type="url"
                value={form.video_url}
                onChange={(e) => setForm({ ...form, video_url: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=... or TikTok / Instagram / Facebook link"
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <ImageUploadField
              label="Thumbnail Image (optional — auto-fetched for YouTube if blank)"
              folder="media"
              value={form.thumbnail_url}
              onChange={(thumbnail_url) => setForm({ ...form, thumbnail_url })}
              onUploadingChange={setUploadingPhoto}
            />

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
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

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  {categories.map((c) => (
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
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  {languages.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Format</label>
                <select
                  value={form.format}
                  onChange={(e) => setForm({ ...form, format: e.target.value as "long" | "short" })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  <option value="long">Long-form (16:9)</option>
                  <option value="short">Short-form / Reel (9:16)</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Published Date</label>
                <input
                  type="date"
                  value={form.published_at}
                  onChange={(e) => setForm({ ...form, published_at: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Related Programme</label>
                <select
                  value={form.programme_id}
                  onChange={(e) => setForm({ ...form, programme_id: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  <option value="">None</option>
                  {programmes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Related LGA</label>
                <select
                  value={form.lga_id}
                  onChange={(e) => setForm({ ...form, lga_id: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  <option value="">State-wide / None</option>
                  {lgas.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {advocates.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1.5">
                  Featured Advocates (click to toggle)
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto rounded-xl border border-cobalt-900/10 bg-canvas p-2.5">
                  {advocates.map((a) => {
                    const checked = form.advocate_ids.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            advocate_ids: checked
                              ? form.advocate_ids.filter((x) => x !== a.id)
                              : [...form.advocate_ids, a.id],
                          })
                        }
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                          checked ? "bg-cobalt-700 text-white" : "bg-white text-cobalt-900 border border-cobalt-900/12"
                        }`}
                      >
                        {a.full_name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-6 text-xs font-bold text-cobalt-950">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                />
                Published publicly
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Feature as main spotlight video
              </label>
            </div>

            {error && <p className="text-xs font-bold text-coral-600">{error}</p>}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-full border border-cobalt-900/15 px-5 py-2 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploadingPhoto}
                className="rounded-full bg-cobalt-700 px-6 py-2 text-xs font-extrabold text-white hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
              >
                {uploadingPhoto ? "Uploading photo…" : saving ? "Saving…" : "Save Media"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
