"use client";

import React, { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { Lga, Partner, Programme, ProgrammeStatus } from "@/lib/types";
import { PROGRAMME_STATUS_LABELS } from "@/lib/types";
import { ImageUploadField } from "./ImageUploadField";

interface Props {
  programmes: Programme[];
  partners: Partner[];
  lgas: Lga[];
  canWrite: boolean;
  onRefresh: () => Promise<void>;
}

const emptyPrg = () => ({
  name: "",
  tagline: "",
  description: "",
  objectivesText: "",
  target_audience: "",
  cover_image: "",
  activitiesText: "",
  partner_ids: [] as string[],
  lga_ids: [] as string[],
  status: "planned" as ProgrammeStatus,
  accent: "cobalt" as Programme["accent"],
  published_at: new Date().toISOString().slice(0, 10),
  is_published: true,
});

export function ProgrammesManager({ programmes, partners, lgas, canWrite, onRefresh }: Props) {
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState(emptyPrg());
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openNew = () => {
    setForm(emptyPrg());
    setError(null);
    setEditingId("new");
  };

  const openEdit = (p: Programme) => {
    setForm({
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      objectivesText: p.objectives.join("\n"),
      target_audience: p.target_audience,
      cover_image: p.cover_image ?? "",
      activitiesText: p.activities.map((a) => `${a.title} | ${a.description}`).join("\n"),
      partner_ids: p.partner_ids,
      lga_ids: p.lga_ids,
      status: p.status,
      accent: p.accent,
      published_at: p.published_at.slice(0, 10),
      is_published: p.is_published,
    });
    setError(null);
    setEditingId(p.id);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const activities = form.activitiesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [title, ...rest] = line.split("|");
          return { title: title.trim(), date: null, description: rest.join("|").trim() };
        });

      const payload = {
        name: form.name,
        tagline: form.tagline,
        description: form.description,
        objectives: form.objectivesText.split("\n").map((s) => s.trim()).filter(Boolean),
        target_audience: form.target_audience,
        cover_image: form.cover_image,
        gallery: [],
        media_ids: [],
        activities,
        partner_ids: form.partner_ids,
        lga_ids: form.lga_ids,
        status: form.status,
        accent: form.accent,
        published_at: new Date(form.published_at).toISOString(),
        is_published: form.is_published,
      };

      const url = editingId === "new" ? "/api/admin/programmes" : `/api/admin/programmes/${editingId}`;
      const res = await fetch(url, {
        method: editingId === "new" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Could not save programme.");
        return;
      }
      setEditingId(null);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: Programme) => {
    if (!window.confirm(`Delete programme “${p.name}”?`)) return;
    const res = await fetch(`/api/admin/programmes/${p.id}`, { method: "DELETE" });
    if (res.ok) await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Programmes & Campaigns
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Create and manage advocacy programmes, objectives, activities, and linked LGAs/partners.
          </p>
        </div>
        {canWrite && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Programme</span>
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {programmes.map((p) => (
          <div
            key={p.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-cobalt-900/10 bg-white shadow-sm"
          >
            <img
              src={p.cover_image || "/images/borno-sunrise.jpg"}
              alt={p.name}
              className="h-36 w-full object-cover"
            />
            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-center justify-between text-[11px]">
                <span className="rounded-full bg-cobalt-50 px-2.5 py-0.5 font-bold text-cobalt-800">
                  {PROGRAMME_STATUS_LABELS[p.status]}
                </span>
                <span className={p.is_published ? "text-teal-700 font-bold" : "text-slate-500"}>
                  {p.is_published ? "Published" : "Draft"}
                </span>
              </div>
              <h3 className="mt-2 font-display text-base font-extrabold text-cobalt-950">{p.name}</h3>
              <p className="text-xs font-semibold text-teal-600">{p.tagline}</p>
              <p className="mt-2 line-clamp-2 flex-1 text-xs text-cobalt-900/70">{p.description}</p>
              {canWrite && (
                <div className="mt-4 flex justify-end gap-1.5 border-t border-cobalt-900/8 pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="rounded-lg border border-cobalt-900/12 p-1.5 text-cobalt-700 hover:bg-canvas cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(p)}
                    className="rounded-lg border border-rose-200 p-1.5 text-coral-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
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
                {editingId === "new" ? "Create Programme" : "Edit Programme"}
              </h3>
              <button type="button" onClick={() => setEditingId(null)} className="p-1.5 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Programme Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Short Tagline</label>
                <input
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <ImageUploadField
              label="Cover Photograph"
              folder="programmes"
              value={form.cover_image}
              onChange={(cover_image) => setForm({ ...form, cover_image })}
              onUploadingChange={setUploadingPhoto}
            />

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Description</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Objectives (one per line)</label>
                <textarea
                  rows={3}
                  value={form.objectivesText}
                  onChange={(e) => setForm({ ...form, objectivesText: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Activities (one per line: Title | Description)
                </label>
                <textarea
                  rows={3}
                  value={form.activitiesText}
                  onChange={(e) => setForm({ ...form, activitiesText: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Target Audience</label>
                <input
                  value={form.target_audience}
                  onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ProgrammeStatus })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  {Object.entries(PROGRAMME_STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Card Accent</label>
                <select
                  value={form.accent}
                  onChange={(e) => setForm({ ...form, accent: e.target.value as Programme["accent"] })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  <option value="cobalt">Cobalt Blue</option>
                  <option value="sun">Sunrise Gold</option>
                  <option value="teal">MBG Teal</option>
                  <option value="coral">Sahel Coral</option>
                  <option value="violet">Royal Indigo</option>
                </select>
              </div>
            </div>

            {partners.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Related Partners</label>
                <div className="flex flex-wrap gap-1.5">
                  {partners.map((prt) => {
                    const on = form.partner_ids.includes(prt.id);
                    return (
                      <button
                        key={prt.id}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            partner_ids: on
                              ? form.partner_ids.filter((x) => x !== prt.id)
                              : [...form.partner_ids, prt.id],
                          })
                        }
                        className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                          on ? "bg-cobalt-700 text-white" : "bg-canvas text-cobalt-900 border border-cobalt-900/12"
                        }`}
                      >
                        {prt.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Participating LGAs</label>
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto rounded-xl border border-cobalt-900/10 bg-canvas p-2">
                {lgas.map((l) => {
                  const on = form.lga_ids.includes(l.id);
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          lga_ids: on ? form.lga_ids.filter((x) => x !== l.id) : [...form.lga_ids, l.id],
                        })
                      }
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                        on ? "bg-teal-600 text-white" : "bg-white text-cobalt-900"
                      }`}
                    >
                      {l.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-cobalt-950 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              />
              Publish Programme publicly
            </label>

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
                {uploadingPhoto ? "Uploading photo…" : saving ? "Saving…" : "Save Programme"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
