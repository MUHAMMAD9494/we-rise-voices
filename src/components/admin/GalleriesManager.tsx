"use client";

import React, { useState } from "react";
import { Camera, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import type { Advocate, GalleryAlbum, GalleryPhoto, Lga, Programme } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface FormState {
  title: string;
  summary: string;
  event_date: string;
  lga_id: string;
  programme_id: string;
  advocate_ids: string[];
  photos: GalleryPhoto[];
  is_published: boolean;
}

const emptyForm = (): FormState => ({
  title: "",
  summary: "",
  event_date: new Date().toISOString().slice(0, 10),
  lga_id: "",
  programme_id: "",
  advocate_ids: [],
  photos: [],
  is_published: true,
});

async function compressToJpeg(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size < 650 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82)
    );
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function GalleriesManager({
  galleries,
  lgas,
  programmes,
  advocates,
  canWrite,
  onRefresh,
}: {
  galleries: GalleryAlbum[];
  lgas: Lga[];
  programmes: Programme[];
  advocates: Advocate[];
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

  function openEdit(g: GalleryAlbum) {
    setForm({
      title: g.title,
      summary: g.summary,
      event_date: (g.event_date || "").slice(0, 10),
      lga_id: g.lga_id || "",
      programme_id: g.programme_id || "",
      advocate_ids: g.advocate_ids ?? [],
      photos: g.photos.map((p) => ({ ...p })),
      is_published: g.is_published,
    });
    setEditingId(g.id);
    setError(null);
  }

  async function uploadPhotos(fileList: FileList) {
    setUploading(true);
    setError(null);
    const added: GalleryPhoto[] = [];
    try {
      for (const rawFile of Array.from(fileList).slice(0, 12)) {
        const file = await compressToJpeg(rawFile);
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "gallery");
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const json = (await res.json().catch(() => ({}))) as {
          data?: { url: string };
          url?: string;
          error?: string;
        };
        if (!res.ok) {
          setError(json.error || `Upload failed for ${rawFile.name}`);
          continue;
        }
        const url = json.data?.url || json.url;
        if (url) {
          added.push({
            id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            url,
            caption: "",
            credit: "WE RISE VOICES Media",
          });
        }
      }
      if (added.length > 0) {
        setForm((prev) => ({ ...prev, photos: [...prev.photos, ...added] }));
      }
    } finally {
      setUploading(false);
    }
  }

  function toggleAdvocate(id: string) {
    setForm((prev) => ({
      ...prev,
      advocate_ids: prev.advocate_ids.includes(id)
        ? prev.advocate_ids.filter((x) => x !== id)
        : [...prev.advocate_ids, id],
    }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (form.photos.length === 0) {
      setError("Upload at least one photo before saving the gallery.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const url = editingId === "new" ? "/api/admin/galleries" : `/api/admin/galleries/${editingId}`;
      const method = editingId === "new" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          lga_id: form.lga_id || null,
          programme_id: form.programme_id || null,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Could not save photo gallery.");
        return;
      }
      setEditingId(null);
      await onRefresh();
    } catch {
      setError("Network error while saving photo gallery.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(g: GalleryAlbum) {
    if (!window.confirm(`Delete photo gallery “${g.title}”?`)) return;
    const res = await fetch(`/api/admin/galleries/${g.id}`, { method: "DELETE" });
    if (res.ok) await onRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Field Photo Galleries &amp; Advocate Tagging
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Upload event and outreach photo albums, tag participating advocates so galleries automatically appear on their public profiles.
          </p>
        </div>
        {canWrite && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Photo Gallery</span>
          </button>
        )}
      </div>

      {galleries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cobalt-900/20 bg-white p-10 text-center text-xs text-cobalt-900/65 space-y-2">
          <Camera className="mx-auto h-8 w-8 text-cobalt-300" />
          <p>No field photo albums yet. Click <strong>New Photo Gallery</strong> to upload your first community outreach album.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {galleries.map((g) => (
            <div
              key={g.id}
              className="overflow-hidden rounded-2xl border border-cobalt-900/10 bg-white shadow-sm flex flex-col"
            >
              <div className="relative h-40 bg-cobalt-950">
                {g.photos[0] && (
                  <img src={g.photos[0].url} alt={g.title} className="h-full w-full object-cover" />
                )}
                <span className="absolute right-3 top-3 rounded-full bg-cobalt-950/80 px-2.5 py-0.5 text-[10px] font-bold text-sun-300">
                  {g.photos.length} photos
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col space-y-2">
                <div className="flex items-center justify-between text-[11px] text-cobalt-900/60">
                  <span>{formatDate(g.event_date)}</span>
                  <span className={g.is_published ? "text-teal-700 font-bold" : "text-slate-500"}>
                    {g.is_published ? "Published" : "Draft"}
                  </span>
                </div>
                <h3 className="font-display text-sm font-extrabold text-cobalt-950">{g.title}</h3>
                <p className="text-xs text-cobalt-900/70 line-clamp-2 flex-1">{g.summary}</p>
                <div className="pt-3 border-t border-cobalt-900/8 flex items-center justify-between">
                  <span className="text-[11px] text-cobalt-900/60">
                    {g.advocate_ids.length} tagged {g.advocate_ids.length === 1 ? "advocate" : "advocates"}
                  </span>
                  {canWrite && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(g)}
                        className="rounded-lg border border-cobalt-900/12 p-1.5 text-cobalt-700 hover:bg-canvas cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(g)}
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
      )}

      {editingId && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-cobalt-950/70 p-4 sm:py-8 backdrop-blur-sm"
          onClick={() => setEditingId(null)}
        >
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-cobalt-900/10 pb-3">
              <h3 className="font-display text-xl font-extrabold text-cobalt-950">
                {editingId === "new" ? "New Field Photo Gallery" : "Edit Photo Gallery"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="p-1.5 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-coral-400/40 px-3.5 py-2.5 text-xs font-bold text-coral-600">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Album Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Maiduguri Youth Civic Dialogue — December 2026"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Activity Date *</label>
                <input
                  type="date"
                  required
                  value={form.event_date}
                  onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Borno LGA (Optional)</label>
                <select
                  value={form.lga_id}
                  onChange={(e) => setForm({ ...form, lga_id: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  <option value="">State-wide / Multiple LGAs</option>
                  {lgas.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Linked Programme (Optional)</label>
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
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Album Summary</label>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
                />
              </div>
            </div>

            {/* Multi-photo Uploader */}
            <div className="rounded-2xl border border-cobalt-900/12 bg-canvas p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-cobalt-950">
                  Album Photographs ({form.photos.length})
                </span>
                <label className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-700 px-4 py-1.5 text-[11px] font-extrabold text-white hover:bg-cobalt-600 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? "Uploading…" : "Upload Photos (Multi-Select)"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploading}
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) void uploadPhotos(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {form.photos.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {form.photos.map((ph, idx) => (
                    <div
                      key={ph.id}
                      className="rounded-xl border border-cobalt-900/10 bg-white p-2.5 space-y-2"
                    >
                      <div className="relative h-28 overflow-hidden rounded-lg bg-canvas">
                        <img src={ph.url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              photos: prev.photos.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute right-1.5 top-1.5 rounded-full bg-rose-600 p-1 text-white cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <input
                        value={ph.caption}
                        onChange={(e) => {
                          const next = [...form.photos];
                          next[idx] = { ...ph, caption: e.target.value };
                          setForm({ ...form, photos: next });
                        }}
                        placeholder="Photo caption (optional)"
                        className="w-full rounded-lg border border-cobalt-900/15 px-2.5 py-1 text-[11px]"
                      />
                      <input
                        value={ph.credit}
                        onChange={(e) => {
                          const next = [...form.photos];
                          next[idx] = { ...ph, credit: e.target.value };
                          setForm({ ...form, photos: next });
                        }}
                        placeholder="Photo credit"
                        className="w-full rounded-lg border border-cobalt-900/15 px-2.5 py-1 text-[11px]"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tag Advocates */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-cobalt-900">
                Tag Participating Advocates (auto-links this gallery to their public profiles)
              </p>
              <div className="max-h-36 overflow-y-auto rounded-2xl border border-cobalt-900/12 bg-canvas p-3 grid gap-1.5 sm:grid-cols-2">
                {advocates.map((adv) => (
                  <label key={adv.id} className="flex items-center gap-2 text-xs text-cobalt-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.advocate_ids.includes(adv.id)}
                      onChange={() => toggleAdvocate(adv.id)}
                    />
                    <span className="truncate font-semibold">{adv.full_name}</span>
                    <span className="font-mono text-[10px] text-cobalt-900/55">({adv.code})</span>
                  </label>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-cobalt-900 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              />
              Publish publicly in Media &amp; Stories → Field Photo Galleries
            </label>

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
                {saving ? "Saving…" : "Save Photo Gallery"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
