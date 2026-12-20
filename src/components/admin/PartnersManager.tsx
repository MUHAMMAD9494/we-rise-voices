"use client";

import React, { useState } from "react";
import { Building2, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Partner, PartnerRelationship } from "@/lib/types";
import { PARTNER_RELATIONSHIP_LABELS } from "@/lib/types";
import { ImageUploadField } from "./ImageUploadField";

interface Props {
  partners: Partner[];
  canWrite: boolean;
  onRefresh: () => Promise<void>;
}

const emptyPartner = () => ({
  name: "",
  logo_url: "",
  logo_permission: false,
  description: "",
  relationship: "current" as PartnerRelationship,
  partnership_type: "",
  period_start: "",
  period_end: "",
  website_url: "",
  is_published: true,
  order: 10,
});

export function PartnersManager({ partners, canWrite, onRefresh }: Props) {
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState(emptyPartner());
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openNew = () => {
    setForm(emptyPartner());
    setError(null);
    setEditingId("new");
  };

  const openEdit = (p: Partner) => {
    setForm({
      name: p.name,
      logo_url: p.logo_url ?? "",
      logo_permission: p.logo_permission,
      description: p.description,
      relationship: p.relationship,
      partnership_type: p.partnership_type,
      period_start: p.period_start?.slice(0, 10) ?? "",
      period_end: p.period_end?.slice(0, 10) ?? "",
      website_url: p.website_url ?? "",
      is_published: p.is_published,
      order: p.order,
    });
    setError(null);
    setEditingId(p.id);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url = editingId === "new" ? "/api/admin/partners" : `/api/admin/partners/${editingId}`;
      const res = await fetch(url, {
        method: editingId === "new" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Could not save partner.");
        return;
      }
      setEditingId(null);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: Partner) => {
    if (!window.confirm(`Remove partner “${p.name}”?`)) return;
    const res = await fetch(`/api/admin/partners/${p.id}`, { method: "DELETE" });
    if (res.ok) await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Partners & Institutional Collaborations
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Distinguish Current Partners, Previous Partners, and Institutional Collaborations. Logos render only when permission is checked.
          </p>
        </div>
        {canWrite && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Partner</span>
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {partners.map((p) => (
          <div
            key={p.id}
            className="flex flex-col rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-cobalt-900/10 bg-canvas p-1.5">
                {p.logo_url && p.logo_permission ? (
                  <img src={p.logo_url} alt={p.name} className="h-full w-full object-contain" />
                ) : (
                  <Building2 className="h-5 w-5 text-cobalt-600" />
                )}
              </div>
              <span className="rounded-full bg-cobalt-50 px-2.5 py-0.5 text-[10px] font-bold text-cobalt-800">
                {PARTNER_RELATIONSHIP_LABELS[p.relationship]}
              </span>
            </div>

            <h3 className="mt-3 font-display text-base font-extrabold text-cobalt-950">{p.name}</h3>
            <p className="text-[11px] font-semibold text-teal-600">{p.partnership_type}</p>
            <p className="mt-2 line-clamp-2 flex-1 text-xs text-cobalt-900/70">{p.description}</p>

            <div className="mt-4 flex items-center justify-between border-t border-cobalt-900/8 pt-3 text-[11px]">
              <span className={p.is_published ? "font-bold text-teal-700" : "text-slate-500"}>
                {p.is_published ? "Published" : "Hidden"}
              </span>
              {canWrite && (
                <div className="flex gap-1.5">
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
            className="w-full max-w-xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-cobalt-900/10 pb-3">
              <h3 className="font-display text-xl font-extrabold text-cobalt-950">
                {editingId === "new" ? "Add Partner" : "Edit Partner"}
              </h3>
              <button type="button" onClick={() => setEditingId(null)} className="p-1.5 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Organisation Official Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Relationship Category</label>
                <select
                  value={form.relationship}
                  onChange={(e) => setForm({ ...form, relationship: e.target.value as PartnerRelationship })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2.5 text-xs"
                >
                  {Object.entries(PARTNER_RELATIONSHIP_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Partnership Focus / Type</label>
                <input
                  value={form.partnership_type}
                  onChange={(e) => setForm({ ...form, partnership_type: e.target.value })}
                  placeholder="e.g. Technical Support, Capacity Building"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-xs"
                />
              </div>
            </div>

            <ImageUploadField
              label="Organisation Logo"
              folder="partners"
              value={form.logo_url}
              onChange={(logo_url) => setForm({ ...form, logo_url })}
              onUploadingChange={setUploadingPhoto}
            />

            <label className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-950 cursor-pointer">
              <input
                type="checkbox"
                checked={form.logo_permission}
                onChange={(e) => setForm({ ...form, logo_permission: e.target.checked })}
                className="mt-0.5"
              />
              <span>
                Written permission has been granted by this organisation to display their logo publicly.
              </span>
            </label>

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Short Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Period Start</label>
                <input
                  type="date"
                  value={form.period_start}
                  onChange={(e) => setForm({ ...form, period_start: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Period End</label>
                <input
                  type="date"
                  value={form.period_end}
                  onChange={(e) => setForm({ ...form, period_end: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Display Order</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Website URL</label>
              <input
                type="url"
                value={form.website_url}
                onChange={(e) => setForm({ ...form, website_url: e.target.value })}
                placeholder="https://organisation.org"
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-cobalt-950 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              />
              Publish on Our Partners page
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
                {uploadingPhoto ? "Uploading photo…" : saving ? "Saving…" : "Save Partner"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
