"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Pencil,
  Plus,
  QrCode,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import type {
  Advocate,
  AdvocateStatus,
  EducationStage,
  LeadershipLevel,
  Lga,
  SocialLink,
  StateRecord,
} from "@/lib/types";
import { EDUCATION_LABELS, LEADERSHIP_LABELS } from "@/lib/types";
import { AdvocateAvatar } from "@/components/AdvocateAvatar";
import { AdvocateQrCard } from "@/components/AdvocateQrCard";
import { ImageUploadField } from "./ImageUploadField";

interface Props {
  advocates: Advocate[];
  lgas: Lga[];
  states?: StateRecord[];
  interestOptions: string[];
  languageOptions: string[];
  canWrite: boolean;
  canDelete: boolean;
  onRefresh: () => Promise<void>;
  onOpenCertificate?: (advocateId: string) => void;
  onOpenLetter?: (advocateId: string) => void;
  onOpenPost?: (advocateId: string) => void;
}

interface AdvocateFormState {
  full_name: string;
  position: string;
  leadership: LeadershipLevel;
  state_id: string;
  lga_id: string;
  state: string;
  short_bio: string;
  biography: string;
  education_stage: EducationStage;
  interestsText: string;
  languagesText: string;
  show_languages: boolean;
  photo_url: string;
  photo_public: boolean;
  contributionsText: string;
  socials: SocialLink[];
  socials_approved: boolean;
  status: AdvocateStatus;
  cohort: string;
  is_published: boolean;
  is_restricted: boolean;
  featured: boolean;
  joined_on: string;
  consent_obtained: boolean;
  consent_date: string;
  is_minor: boolean;
  guardian_consent: boolean;
  consent_notes: string;
}

const emptyForm = (defaultLga: string): AdvocateFormState => ({
  full_name: "",
  position: "Youth Advocate",
  leadership: "advocate",
  state_id: "borno",
  lga_id: defaultLga,
  state: "Borno State",
  short_bio: "",
  biography: "",
  education_stage: "undergraduate",
  interestsText: "Education, Human Rights",
  languagesText: "English, Hausa",
  show_languages: true,
  photo_url: "",
  photo_public: true,
  contributionsText: "",
  socials: [],
  socials_approved: false,
  status: "active",
  cohort: "",
  is_published: false,
  is_restricted: false,
  featured: false,
  joined_on: "",
  consent_obtained: false,
  consent_date: "",
  is_minor: false,
  guardian_consent: false,
  consent_notes: "",
});

function toForm(a: Advocate): AdvocateFormState {
  return {
    full_name: a.full_name,
    position: a.position,
    leadership: a.leadership,
    state_id: a.state_id || "borno",
    lga_id: a.lga_id,
    state: a.state,
    short_bio: a.short_bio,
    biography: a.biography,
    education_stage: a.education_stage,
    interestsText: a.interests.join(", "),
    languagesText: a.languages.join(", "),
    show_languages: a.show_languages,
    photo_url: a.photo_url ?? "",
    photo_public: a.photo_public,
    contributionsText: a.contributions.join("\n"),
    socials: a.socials,
    socials_approved: a.socials_approved,
    status: a.status,
    cohort: a.cohort ?? "",
    is_published: a.is_published,
    is_restricted: a.is_restricted,
    featured: a.featured,
    joined_on: a.joined_on ?? "",
    consent_obtained: a.consent.consent_obtained,
    consent_date: a.consent.consent_date ?? "",
    is_minor: a.consent.is_minor,
    guardian_consent: a.consent.guardian_consent,
    consent_notes: a.consent.notes,
  };
}

export function AdvocatesManager({
  advocates,
  lgas,
  states = [],
  canWrite,
  canDelete,
  onRefresh,
  onOpenCertificate,
  onOpenLetter,
  onOpenPost,
}: Props) {
  const lgaById = useMemo(() => new Map(lgas.map((l) => [l.id, l.name])), [lgas]);
  const [search, setSearch] = useState("");
  const [lgaFilter, setLgaFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AdvocateStatus>("all");
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<AdvocateFormState>(emptyForm("maiduguri"));
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qrAdvocate, setQrAdvocate] = useState<Advocate | null>(null);

  const activeCount = useMemo(() => advocates.filter((a) => a.status === "active").length, [advocates]);
  const alumniCount = useMemo(() => advocates.filter((a) => a.status === "alumni").length, [advocates]);
  const inactiveCount = useMemo(() => advocates.filter((a) => a.status === "inactive").length, [advocates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return advocates.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (lgaFilter && a.lga_id !== lgaFilter) return false;
      if (q && !`${a.full_name} ${a.code} ${a.position} ${a.cohort ?? ""} ${lgaById.get(a.lga_id) ?? ""}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [advocates, search, lgaFilter, statusFilter, lgaById]);

  const blockers = useMemo(() => {
    const b: string[] = [];
    if (!form.consent_obtained) b.push("Publication consent must be checked.");
    if (form.is_minor && !form.guardian_consent) b.push("Advocate is under 18 — parental/guardian consent is required.");
    if (form.is_restricted) b.push("Safeguarding restriction hold is active.");
    return b;
  }, [form]);

  const openNew = () => {
    setForm(emptyForm("maiduguri"));
    setError(null);
    setEditingId("new");
  };

  const openEdit = (a: Advocate) => {
    setForm(toForm(a));
    setError(null);
    setEditingId(a.id);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        full_name: form.full_name,
        position: form.position,
        leadership: form.leadership,
        state_id: form.state_id || "borno",
        lga_id: form.lga_id,
        state: form.state || "Borno State",
        short_bio: form.short_bio,
        biography: form.biography,
        education_stage: form.education_stage,
        interests: form.interestsText.split(",").map((s) => s.trim()).filter(Boolean),
        languages: form.languagesText.split(",").map((s) => s.trim()).filter(Boolean),
        show_languages: form.show_languages,
        photo_url: form.photo_url,
        photo_public: form.photo_public,
        contributions: form.contributionsText.split("\n").map((s) => s.trim()).filter(Boolean),
        socials: form.socials.filter((s) => s.platform.trim() && s.url.trim()),
        socials_approved: form.socials_approved,
        status: form.status,
        cohort: form.cohort,
        is_published: form.is_published,
        is_restricted: form.is_restricted,
        featured: form.featured,
        joined_on: form.joined_on,
        consent: {
          consent_obtained: form.consent_obtained,
          consent_date: form.consent_date,
          is_minor: form.is_minor,
          guardian_consent: form.guardian_consent,
          notes: form.consent_notes,
        },
      };

      const url = editingId === "new" ? "/api/admin/advocates" : `/api/admin/advocates/${editingId}`;
      const method = editingId === "new" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Could not save advocate.");
        return;
      }
      setEditingId(null);
      await onRefresh();
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (a: Advocate) => {
    if (!window.confirm(`Permanently delete advocate “${a.full_name}” (${a.code})?`)) return;
    const res = await fetch(`/api/admin/advocates/${a.id}`, { method: "DELETE" });
    if (res.ok) await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Advocate Management & QR Credentials
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Create, verify consent, publish profiles, assign LGAs, and generate official scannable QR codes per advocate.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/admin/advocates/qr-bulk?format=svg"
            download
            title="Download a single ZIP containing print-ready SVG QR codes for all published advocates + Executive Director + manifest.csv"
            className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-600/25 bg-cobalt-50 px-4 py-2 text-xs font-extrabold text-cobalt-800 hover:bg-cobalt-100 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>All QR (SVG ZIP)</span>
          </a>
          <a
            href="/api/admin/advocates/qr-bulk?format=png"
            download
            title="Download a single ZIP containing high-resolution PNG QR codes for all published advocates + Executive Director + manifest.csv"
            className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-900/15 bg-white px-4 py-2 text-xs font-bold text-cobalt-800 hover:bg-canvas transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>All QR (PNG ZIP)</span>
          </a>
          {canWrite && (
            <button
              type="button"
              onClick={openNew}
              className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Advocate</span>
            </button>
          )}
        </div>
      </div>

      {/* Status Group Tabs (Active vs Alumni separation) + Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["all", `All (${advocates.length})`],
            ["active", `Active Advocates (${activeCount})`],
            ["alumni", `Alumni Network (${alumniCount})`],
            ["inactive", `Inactive (${inactiveCount})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setStatusFilter(key)}
            className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
              statusFilter === key
                ? key === "alumni"
                  ? "bg-[#0A2C56] text-[#F6B828] shadow"
                  : "bg-cobalt-700 text-white shadow"
                : "border border-cobalt-900/12 bg-white text-cobalt-800 hover:bg-cobalt-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, code (WRV-BO-…) or LGA…"
            className="w-full rounded-xl border border-cobalt-900/15 bg-white py-2.5 pl-10 pr-4 text-xs"
          />
        </div>
        <select
          value={lgaFilter}
          onChange={(e) => setLgaFilter(e.target.value)}
          className="rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2.5 text-xs font-semibold"
        >
          <option value="">All 27 LGAs</option>
          {lgas.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      {/* Advocates Table */}
      <div className="overflow-x-auto rounded-2xl border border-cobalt-900/10 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-cobalt-900/10 bg-canvas text-[11px] uppercase tracking-wider text-cobalt-700">
            <tr>
              <th className="px-4 py-3">Advocate</th>
              <th className="px-4 py-3">LGA / Position</th>
              <th className="px-4 py-3">Safeguarding & Status</th>
              <th className="px-4 py-3 text-right">QR & Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cobalt-900/8">
            {filtered.map((a) => (
              <tr key={a.id} className="hover:bg-cobalt-50/40">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <AdvocateAvatar name={a.full_name} photoUrl={a.photo_url} size="sm" />
                    <div>
                      <p className="font-bold text-cobalt-950 flex items-center gap-2">
                        <span>{a.full_name}</span>
                        {a.is_sample && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            Sample
                          </span>
                        )}
                      </p>
                      <p className="font-mono text-[11px] text-cobalt-900/55">{a.code}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-cobalt-900">{lgaById.get(a.lga_id) ?? a.lga_id}</p>
                  <p className="text-[11px] text-teal-700">{a.position}</p>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                        a.status === "alumni"
                          ? "bg-[#0A2C56] text-[#F6B828]"
                          : a.status === "active"
                          ? "bg-cobalt-100 text-cobalt-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {a.status === "alumni" ? "Alumni" : a.status === "active" ? "Active" : "Inactive"}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        a.is_published && !a.is_restricted
                          ? "bg-teal-100 text-teal-800"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {a.is_published && !a.is_restricted ? "Published" : "Draft / Hidden"}
                    </span>
                    {a.consent.is_minor && (
                      <span className="rounded-full bg-sun-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                        Under 18 {a.consent.guardian_consent ? "✓ Guardian" : "⚠ Needs Guardian"}
                      </span>
                    )}
                    {a.is_restricted && (
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold text-coral-600">
                        Restricted
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setQrAdvocate(a)}
                      title="Generate & Download Advocate QR Code"
                      className="inline-flex items-center gap-1 rounded-lg border border-cobalt-600/20 bg-cobalt-50 px-2.5 py-1.5 text-[11px] font-bold text-cobalt-800 hover:bg-cobalt-100 cursor-pointer"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      <span>QR</span>
                    </button>
                    {onOpenCertificate ? (
                      <button
                        type="button"
                        onClick={() => onOpenCertificate(a.id)}
                        title="Open Official WE RISE VOICES Certificate Studio for this advocate"
                        className="inline-flex items-center gap-1 rounded-lg border border-sun-400/50 bg-sun-50 px-2 py-1.5 text-[11px] font-bold text-amber-950 hover:bg-sun-100 cursor-pointer"
                      >
                        <Award className="h-3.5 w-3.5 text-amber-700" />
                        <span className="hidden xl:inline">Cert</span>
                      </button>
                    ) : (
                      <Link
                        href={`/admin/certificate?advocateId=${encodeURIComponent(a.id)}`}
                        target="_blank"
                        title="Open Official WE RISE VOICES Certificate for this advocate"
                        className="inline-flex items-center gap-1 rounded-lg border border-sun-400/50 bg-sun-50 px-2 py-1.5 text-[11px] font-bold text-amber-950 hover:bg-sun-100"
                      >
                        <Award className="h-3.5 w-3.5 text-amber-700" />
                        <span className="hidden xl:inline">Cert</span>
                      </Link>
                    )}
                    {onOpenLetter ? (
                      <button
                        type="button"
                        onClick={() => onOpenLetter(a.id)}
                        title="Open Official Verification Letter (ID Card Template) for this advocate"
                        className="inline-flex items-center gap-1 rounded-lg border border-teal-500/30 bg-teal-50 px-2 py-1.5 text-[11px] font-bold text-teal-900 hover:bg-teal-100 cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5 text-teal-700" />
                        <span className="hidden xl:inline">Letter</span>
                      </button>
                    ) : (
                      <Link
                        href={`/admin/letter?advocateId=${encodeURIComponent(a.id)}`}
                        target="_blank"
                        title="Open Official Verification Letter (ID Card Template) for this advocate"
                        className="inline-flex items-center gap-1 rounded-lg border border-teal-500/30 bg-teal-50 px-2 py-1.5 text-[11px] font-bold text-teal-900 hover:bg-teal-100"
                      >
                        <FileText className="h-3.5 w-3.5 text-teal-700" />
                        <span className="hidden xl:inline">Letter</span>
                      </Link>
                    )}
                    {onOpenPost ? (
                      <button
                        type="button"
                        onClick={() => onOpenPost(a.id)}
                        title="Open Official Spotlight Social Post (ID Card & Certificate Design)"
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-50 px-2 py-1.5 text-[11px] font-bold text-indigo-900 hover:bg-indigo-100 cursor-pointer"
                      >
                        <ImageIcon className="h-3.5 w-3.5 text-indigo-700" />
                        <span className="hidden xl:inline">Post</span>
                      </button>
                    ) : (
                      <a
                        href={`/api/admin/advocates/post-card?advocateId=${encodeURIComponent(a.id)}&download=1`}
                        download
                        title="Download Official Spotlight Social Post PNG"
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-50 px-2 py-1.5 text-[11px] font-bold text-indigo-900 hover:bg-indigo-100"
                      >
                        <ImageIcon className="h-3.5 w-3.5 text-indigo-700" />
                        <span className="hidden xl:inline">Post</span>
                      </a>
                    )}
                    {a.is_published && !a.is_restricted && (
                      <Link
                        href={`/advocates/${a.slug}`}
                        target="_blank"
                        title="View public profile"
                        className="rounded-lg border border-cobalt-900/12 p-1.5 text-cobalt-700 hover:bg-canvas"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    {canWrite && (
                      <button
                        type="button"
                        onClick={() => openEdit(a)}
                        title="Edit advocate"
                        className="rounded-lg border border-cobalt-900/12 p-1.5 text-cobalt-700 hover:bg-canvas cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(a)}
                        title="Delete advocate"
                        className="rounded-lg border border-rose-200 p-1.5 text-coral-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-cobalt-900/60">
                  No advocates found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* QR Code Generator Modal */}
      {qrAdvocate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-cobalt-950/70 p-4 backdrop-blur-sm"
          onClick={() => setQrAdvocate(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-white p-6 pt-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-cobalt-800">
                Official Advocate QR Card
              </span>
              <button
                type="button"
                onClick={() => setQrAdvocate(null)}
                aria-label="Close QR modal"
                className="rounded-full border border-cobalt-900/15 bg-canvas p-1.5 text-cobalt-900 hover:bg-cobalt-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <AdvocateQrCard
              advocate={{
                slug: qrAdvocate.slug,
                code: qrAdvocate.code,
                full_name: qrAdvocate.full_name,
                position: qrAdvocate.position,
                lga_name: lgaById.get(qrAdvocate.lga_id) ?? qrAdvocate.lga_id,
                state: qrAdvocate.state,
                photo_url: qrAdvocate.photo_url,
              }}
            />
          </div>
        </div>
      )}

      {/* Create / Edit Advocate Modal */}
      {editingId && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-cobalt-950/70 p-4 sm:py-10 backdrop-blur-sm"
          onClick={() => setEditingId(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <div className="flex items-center justify-between border-b border-cobalt-900/10 pb-4">
              <h3 className="font-display text-xl font-extrabold text-cobalt-950">
                {editingId === "new" ? "Add New Advocate" : "Edit Advocate Profile"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-full p-2 text-cobalt-700 hover:bg-cobalt-50 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Full Name *</label>
                <input
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Official Position *</label>
                <input
                  required
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              {states.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1">State *</label>
                  <select
                    value={form.state_id}
                    onChange={(e) => {
                      const st = states.find((s) => s.id === e.target.value);
                      setForm({
                        ...form,
                        state_id: e.target.value,
                        state: st?.official_name || form.state,
                        lga_id: e.target.value === "borno" ? lgas[0]?.id || "maiduguri" : "",
                      });
                    }}
                    className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                  >
                    {states
                      .slice()
                      .sort((a, b) => (a.id === "borno" ? -1 : b.id === "borno" ? 1 : a.name.localeCompare(b.name)))
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.official_name} ({s.zone})
                        </option>
                      ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Local Government Area {form.state_id === "borno" ? "*" : "(optional)"}
                </label>
                {form.state_id === "borno" ? (
                  <select
                    value={form.lga_id}
                    onChange={(e) => setForm({ ...form, lga_id: e.target.value })}
                    className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                  >
                    {lgas.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.official_name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={form.lga_id}
                    onChange={(e) => setForm({ ...form, lga_id: e.target.value })}
                    placeholder="LGA or City"
                    className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                  />
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Leadership Level</label>
                <select
                  value={form.leadership}
                  onChange={(e) => setForm({ ...form, leadership: e.target.value as LeadershipLevel })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                >
                  {Object.entries(LEADERSHIP_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Educational Stage</label>
                <select
                  value={form.education_stage}
                  onChange={(e) => setForm({ ...form, education_stage: e.target.value as EducationStage })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                >
                  {Object.entries(EDUCATION_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Advocate Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as AdvocateStatus })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                >
                  <option value="active">Active (appears in /advocates)</option>
                  <option value="alumni">Alumni (appears in separate /alumni section)</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Cohort / Service Term (optional — great for Alumni)
                </label>
                <input
                  value={form.cohort}
                  onChange={(e) => setForm({ ...form, cohort: e.target.value })}
                  placeholder="e.g. Cohort 1 · 2025–2026"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <ImageUploadField
              label="Profile Photograph"
              folder="advocates"
              value={form.photo_url}
              onChange={(photo_url) => setForm({ ...form, photo_url })}
              onUploadingChange={setUploadingPhoto}
              hint="Any JPG, PNG or WebP photo (auto-optimized on upload). Displayed publicly when approved below."
            />

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Short Biography (for directory cards)</label>
              <textarea
                rows={2}
                value={form.short_bio}
                onChange={(e) => setForm({ ...form, short_bio: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Full Biography (never include home address, phone, or school name)</label>
              <textarea
                rows={4}
                value={form.biography}
                onChange={(e) => setForm({ ...form, biography: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Advocacy Interests (comma-separated)</label>
                <input
                  value={form.interestsText}
                  onChange={(e) => setForm({ ...form, interestsText: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Languages Spoken (comma-separated)</label>
                <input
                  value={form.languagesText}
                  onChange={(e) => setForm({ ...form, languagesText: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Contributions to WE RISE VOICES (one per line)</label>
              <textarea
                rows={3}
                value={form.contributionsText}
                onChange={(e) => setForm({ ...form, contributionsText: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            {/* Safeguarding & Consent Panel */}
            <div className="rounded-2xl border border-amber-300/70 bg-amber-50/70 p-4 space-y-3">
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-950">
                <ShieldAlert className="h-4 w-4 text-amber-700" />
                <span>Safeguarding, Consent & Publication Controls</span>
              </p>

              <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
                <label className="flex items-center gap-2 font-semibold text-cobalt-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.consent_obtained}
                    onChange={(e) => setForm({ ...form, consent_obtained: e.target.checked })}
                    className="h-4 w-4 accent-cobalt-700"
                  />
                  Informed consent obtained
                </label>
                <label className="flex items-center gap-2 font-semibold text-cobalt-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_minor}
                    onChange={(e) => setForm({ ...form, is_minor: e.target.checked })}
                    className="h-4 w-4 accent-amber-600"
                  />
                  Advocate is under 18 (minor)
                </label>
                {form.is_minor && (
                  <label className="flex items-center gap-2 font-semibold text-cobalt-950 cursor-pointer sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={form.guardian_consent}
                      onChange={(e) => setForm({ ...form, guardian_consent: e.target.checked })}
                      className="h-4 w-4 accent-teal-600"
                    />
                    Verified parental / legal guardian consent recorded (required for minors)
                  </label>
                )}
                <label className="flex items-center gap-2 font-semibold text-cobalt-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.photo_public}
                    onChange={(e) => setForm({ ...form, photo_public: e.target.checked })}
                    className="h-4 w-4 accent-cobalt-700"
                  />
                  Approve photograph for public display
                </label>
                <label className="flex items-center gap-2 font-semibold text-cobalt-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.show_languages}
                    onChange={(e) => setForm({ ...form, show_languages: e.target.checked })}
                    className="h-4 w-4 accent-cobalt-700"
                  />
                  Show languages publicly
                </label>
                <label className="flex items-center gap-2 font-semibold text-coral-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_restricted}
                    onChange={(e) => setForm({ ...form, is_restricted: e.target.checked })}
                    className="h-4 w-4 accent-coral-500"
                  />
                  Restrict / withhold profile (safeguarding hold)
                </label>
                <label className="flex items-center gap-2 font-semibold text-cobalt-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 accent-cobalt-700"
                  />
                  Feature on Homepage
                </label>
              </div>

              <div className="pt-2 border-t border-amber-300/60 flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm font-extrabold text-cobalt-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    disabled={blockers.length > 0 && !form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                    className="h-4 w-4 accent-teal-600"
                  />
                  Publish Advocate to Public Directory & Borno Map
                </label>
              </div>

              {blockers.length > 0 && (
                <p className="flex items-start gap-1.5 text-[11px] font-semibold text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Publication blocked until resolved: {blockers.join(" ")}</span>
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-coral-500/40 bg-rose-50 px-4 py-3 text-xs font-bold text-coral-600">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-full border border-cobalt-900/15 px-5 py-2.5 text-xs font-bold text-cobalt-800 hover:bg-canvas cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploadingPhoto}
                className="rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
              >
                {uploadingPhoto ? "Uploading photo…" : saving ? "Saving…" : "Save Advocate"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
