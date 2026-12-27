"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ExternalLink,
  Eye,
  History,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import type {
  Lga,
  LuraProgrammeContent,
  Partner,
  Programme,
  ProgrammeRevision,
  ProgrammeStatus,
} from "@/lib/types";
import { PROGRAMME_STATUS_LABELS } from "@/lib/types";
import { DEFAULT_LURA_CONTENT, resolveLuraContent } from "@/lib/lura-content";
import { formatDate } from "@/lib/utils";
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
  category: "",
  status_label: "",
  geographical_focus: "",
  cta_label: "Explore Programme",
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
  is_published: false,
  revision_note: "",
  hasLuraProfile: false,
  luraHeadline: DEFAULT_LURA_CONTENT.headline,
  luraIntroText: DEFAULT_LURA_CONTENT.introduction_paragraphs.join("\n\n"),
  luraStage1Langs: DEFAULT_LURA_CONTENT.languages_stage_1.join(", "),
  luraStage2Langs: DEFAULT_LURA_CONTENT.languages_stage_2.join(", "),
  luraStage1Period: DEFAULT_LURA_CONTENT.stage_1_period,
  luraStage2Period: DEFAULT_LURA_CONTENT.stage_2_period,
  luraEmail: DEFAULT_LURA_CONTENT.contact.official_email,
  luraBase: null as LuraProgrammeContent | null,
  revisions: [] as ProgrammeRevision[],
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
    const isLura = p.slug === "lura" || Boolean(p.lura_profile);
    const resolvedLura = isLura ? resolveLuraContent(p.lura_profile) : null;
    setForm({
      name: p.name,
      tagline: p.tagline,
      category: p.category ?? "",
      status_label: p.status_label ?? "",
      geographical_focus: p.geographical_focus ?? "",
      cta_label: p.cta_label ?? "Explore Programme",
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
      revision_note: "",
      hasLuraProfile: isLura,
      luraHeadline: resolvedLura?.headline ?? DEFAULT_LURA_CONTENT.headline,
      luraIntroText: (resolvedLura?.introduction_paragraphs ?? DEFAULT_LURA_CONTENT.introduction_paragraphs).join("\n\n"),
      luraStage1Langs: (resolvedLura?.languages_stage_1 ?? DEFAULT_LURA_CONTENT.languages_stage_1).join(", "),
      luraStage2Langs: (resolvedLura?.languages_stage_2 ?? DEFAULT_LURA_CONTENT.languages_stage_2).join(", "),
      luraStage1Period: resolvedLura?.stage_1_period ?? DEFAULT_LURA_CONTENT.stage_1_period,
      luraStage2Period: resolvedLura?.stage_2_period ?? DEFAULT_LURA_CONTENT.stage_2_period,
      luraEmail: resolvedLura?.contact.official_email ?? DEFAULT_LURA_CONTENT.contact.official_email,
      luraBase: resolvedLura,
      revisions: p.revisions ?? [],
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

      const lura_profile: LuraProgrammeContent | undefined = form.hasLuraProfile
        ? {
            ...(form.luraBase ?? DEFAULT_LURA_CONTENT),
            headline: form.luraHeadline.trim() || DEFAULT_LURA_CONTENT.headline,
            introduction_paragraphs: form.luraIntroText
              .split(/\n{2,}/)
              .map((s) => s.trim())
              .filter(Boolean),
            languages_stage_1: form.luraStage1Langs
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            languages_stage_2: form.luraStage2Langs
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            stage_1_period: form.luraStage1Period.trim() || DEFAULT_LURA_CONTENT.stage_1_period,
            stage_2_period: form.luraStage2Period.trim() || DEFAULT_LURA_CONTENT.stage_2_period,
            contact: {
              ...(form.luraBase?.contact ?? DEFAULT_LURA_CONTENT.contact),
              official_email:
                form.luraEmail.trim() || DEFAULT_LURA_CONTENT.contact.official_email,
            },
          }
        : undefined;

      const payload = {
        name: form.name,
        tagline: form.tagline,
        category: form.category,
        status_label: form.status_label,
        geographical_focus: form.geographical_focus,
        cta_label: form.cta_label || "Explore Programme",
        description: form.description,
        objectives: form.objectivesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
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
        lura_profile,
        revision_note: form.revision_note,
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
            Programmes &amp; Campaigns
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Create, preview drafts, publish, and maintain revision history for programmes (including LURA) independently of advocate records.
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
        {programmes.map((p) => {
          const isLura = p.slug === "lura" || Boolean(p.lura_profile);
          return (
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
                <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                  <span className="rounded-full bg-cobalt-50 px-2.5 py-0.5 font-bold text-cobalt-800 truncate max-w-[180px]">
                    {p.status_label?.trim() || PROGRAMME_STATUS_LABELS[p.status]}
                  </span>
                  <span
                    className={
                      p.is_published
                        ? "rounded-full bg-teal-50 px-2 py-0.5 text-teal-700 font-bold"
                        : "rounded-full bg-amber-50 px-2 py-0.5 text-amber-800 font-bold"
                    }
                  >
                    {p.is_published ? "Published" : "Draft"}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-extrabold text-cobalt-950 flex items-center gap-1.5">
                  <span>{p.name}</span>
                  {isLura && (
                    <span className="rounded-full bg-[#061F3E] px-2 py-0.5 text-[9px] font-extrabold text-[#F4C430]">
                      LURA Architecture
                    </span>
                  )}
                </h3>
                <p className="text-xs font-semibold text-teal-600">{p.tagline}</p>
                <p className="mt-2 line-clamp-2 flex-1 text-xs text-cobalt-900/70">
                  {p.description}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-[10px] text-cobalt-900/55">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDate(p.published_at)}</span>
                  {p.revisions && p.revisions.length > 0 && (
                    <span>· {p.revisions.length} rev</span>
                  )}
                </p>

                <div className="mt-4 flex items-center justify-between gap-1.5 border-t border-cobalt-900/8 pt-3">
                  <Link
                    href={
                      p.is_published
                        ? `/programmes/${p.slug}`
                        : `/programmes/${p.slug}?preview=1`
                    }
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-lg border border-cobalt-900/12 px-2.5 py-1.5 text-[11px] font-bold text-cobalt-700 hover:bg-canvas"
                  >
                    {p.is_published ? (
                      <>
                        <ExternalLink className="h-3 w-3" />
                        <span>View Live</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3 text-amber-700" />
                        <span>Preview Draft</span>
                      </>
                    )}
                  </Link>
                  {canWrite && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        title="Edit programme"
                        className="rounded-lg border border-cobalt-900/12 p-1.5 text-cobalt-700 hover:bg-canvas cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(p)}
                        title="Delete programme"
                        className="rounded-lg border border-rose-200 p-1.5 text-coral-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editingId && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-cobalt-950/70 p-4 sm:py-10 backdrop-blur-sm"
          onClick={() => setEditingId(null)}
        >
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-cobalt-900/10 pb-3">
              <h3 className="font-display text-xl font-extrabold text-cobalt-950">
                {editingId === "new" ? "Create Programme" : `Edit Programme — ${form.name}`}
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
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Programme Category</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="e.g. Child Protection / Digital Safety / Prevention and Awareness"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Custom Phase / Status Label</label>
                <input
                  value={form.status_label}
                  onChange={(e) => setForm({ ...form, status_label: e.target.value })}
                  placeholder="e.g. Programme design and institutional readiness phase"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Geographical Focus Label</label>
                <input
                  value={form.geographical_focus}
                  onChange={(e) => setForm({ ...form, geographical_focus: e.target.value })}
                  placeholder="e.g. Maiduguri Metropolitan Council and Jere LGA, Borno State"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Publication Date</label>
                <input
                  type="date"
                  value={form.published_at}
                  onChange={(e) => setForm({ ...form, published_at: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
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
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Short Description (Programme Card)</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Objectives (one per line)</label>
                <textarea
                  rows={4}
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
                  rows={4}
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
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ProgrammeStatus })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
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
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
                >
                  <option value="teal">Deep Teal (LURA / MBG)</option>
                  <option value="cobalt">Cobalt Blue</option>
                  <option value="sun">Sunrise Gold</option>
                  <option value="coral">Sahel Coral</option>
                  <option value="violet">Royal Indigo</option>
                </select>
              </div>
            </div>

            {/* LURA Structured Content Editor (isolated to LURA programme — never touches advocate records) */}
            {form.hasLuraProfile && (
              <div className="rounded-2xl border border-teal-600/30 bg-teal-50/50 p-4 space-y-4">
                <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#061F3E]">
                  <ShieldCheck className="h-4 w-4 text-teal-700" />
                  <span>LURA Structured Page Content &amp; Language Roadmap</span>
                </p>

                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1">Page Headline</label>
                  <input
                    value={form.luraHeadline}
                    onChange={(e) => setForm({ ...form, luraHeadline: e.target.value })}
                    className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1">
                    Introduction Paragraphs (separate paragraphs with a blank line)
                  </label>
                  <textarea
                    rows={5}
                    value={form.luraIntroText}
                    onChange={(e) => setForm({ ...form, luraIntroText: e.target.value })}
                    className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2 text-xs"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-cobalt-900 mb-1">
                      Stage 1 – Year 1 Languages (comma-separated)
                    </label>
                    <input
                      value={form.luraStage1Langs}
                      onChange={(e) => setForm({ ...form, luraStage1Langs: e.target.value })}
                      className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-cobalt-900 mb-1">
                      Stage 2 – Planned Expansion Languages (comma-separated)
                    </label>
                    <input
                      value={form.luraStage2Langs}
                      onChange={(e) => setForm({ ...form, luraStage2Langs: e.target.value })}
                      className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-cobalt-900 mb-1">Stage 1 Timeline Label</label>
                    <input
                      value={form.luraStage1Period}
                      onChange={(e) => setForm({ ...form, luraStage1Period: e.target.value })}
                      className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-cobalt-900 mb-1">Stage 2 Timeline Label</label>
                    <input
                      value={form.luraStage2Period}
                      onChange={(e) => setForm({ ...form, luraStage2Period: e.target.value })}
                      className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-cobalt-900 mb-1">Official Institutional Contact Email</label>
                    <input
                      type="email"
                      value={form.luraEmail}
                      onChange={(e) => setForm({ ...form, luraEmail: e.target.value })}
                      className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {partners.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Related Partners (confirmed only)</label>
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
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Participating / Pilot LGAs</label>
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

            <div className="grid gap-3 sm:grid-cols-2 items-center">
              <label className="flex items-center gap-2 text-xs font-bold text-cobalt-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                />
                Publish Programme publicly (uncheck for Draft)
              </label>
              <div>
                <input
                  value={form.revision_note}
                  onChange={(e) => setForm({ ...form, revision_note: e.target.value })}
                  placeholder="Revision note (saved to history)…"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-1.5 text-xs"
                />
              </div>
            </div>

            {/* Revision History Log */}
            {form.revisions.length > 0 && (
              <div className="rounded-2xl border border-cobalt-900/10 bg-canvas p-4 space-y-2">
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-cobalt-800">
                  <History className="h-3.5 w-3.5 text-teal-600" />
                  <span>Revision History ({form.revisions.length})</span>
                </p>
                <div className="max-h-28 overflow-y-auto divide-y divide-cobalt-900/8 text-[11px]">
                  {form.revisions.slice(0, 10).map((rev, i) => (
                    <div key={rev.at + i} className="py-1.5 flex items-center justify-between gap-2">
                      <span className="font-medium text-cobalt-950">{rev.note}</span>
                      <span className="shrink-0 text-cobalt-900/55">
                        {formatDate(rev.at, { day: "2-digit", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
