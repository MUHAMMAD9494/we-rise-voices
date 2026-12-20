"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Download, ExternalLink, QrCode, Save, Sparkles } from "lucide-react";
import type { ExecutiveDirectorProfile } from "@/lib/types";
import { ExecutiveDirectorQrCard } from "@/components/ExecutiveDirectorQrCard";
import { ImageUploadField } from "./ImageUploadField";

interface Props {
  director: ExecutiveDirectorProfile;
  canWrite: boolean;
  onRefresh: () => Promise<void>;
}

export function ExecutiveDirectorManager({ director, canWrite, onRefresh }: Props) {
  const [form, setForm] = useState({
    full_name: director.full_name,
    designation: director.designation,
    photo_url: director.photo_url ?? "",
    welcome_heading: director.welcome_heading,
    welcome_message: director.welcome_message,
    biography: director.biography,
    leadership_philosophy: director.leadership_philosophy,
    vision_for_wrv: director.vision_for_wrv,
    professional_background: director.professional_background,
    achievementsText: director.experience_and_achievements.join("\n"),
    quote: director.quote,
    popup_enabled: director.popup_enabled,
    popup_frequency: director.popup_frequency,
    popup_delay_ms: director.popup_delay_ms,
    is_placeholder: director.is_placeholder,
  });

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const payload = {
        full_name: form.full_name,
        designation: form.designation,
        photo_url: form.photo_url,
        welcome_heading: form.welcome_heading,
        welcome_message: form.welcome_message,
        biography: form.biography,
        leadership_philosophy: form.leadership_philosophy,
        vision_for_wrv: form.vision_for_wrv,
        professional_background: form.professional_background,
        experience_and_achievements: form.achievementsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        quote: form.quote,
        popup_enabled: form.popup_enabled,
        popup_frequency: form.popup_frequency,
        popup_delay_ms: Number(form.popup_delay_ms) || 900,
        is_placeholder: form.is_placeholder,
      };

      const res = await fetch("/api/admin/executive-director", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErr(json.error || "Could not update Executive Director profile.");
        return;
      }
      await onRefresh();
      setMsg("Executive Director profile and welcome popup updated across the live site.");
    } catch {
      setErr("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Executive Director Welcome &amp; Biography
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Manage the Executive Director&apos;s portrait, biography, homepage welcome popup, and display frequency.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ExecutiveDirectorQrCard
            compact
            director={{
              full_name: form.full_name,
              designation: form.designation,
              photo_url: form.photo_url || null,
            }}
          />
          <Link
            href="/about/executive-director"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-900/15 bg-white px-4 py-2 text-xs font-bold text-cobalt-800 hover:bg-canvas"
          >
            <span>Preview Profile Page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          {canWrite && (
            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{uploadingPhoto ? "Uploading photo…" : saving ? "Saving…" : "Save Changes"}</span>
            </button>
          )}
        </div>
      </div>

      {msg && (
        <div className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-bold text-teal-800 flex items-center gap-2">
          <Check className="h-4 w-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="rounded-2xl border border-coral-400/40 bg-rose-50 px-4 py-3 text-xs font-bold text-coral-600">
          {err}
        </div>
      )}

      {/* Executive Director Official ID Card QR Code Banner */}
      <div className="rounded-2xl border border-cobalt-600/20 bg-white p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/api/executive-director/qr?format=png"
            alt="Executive Director scannable QR code"
            className="h-20 w-20 rounded-xl border border-cobalt-900/12 bg-white p-1 shrink-0"
          />
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cobalt-800">
              <QrCode className="h-4 w-4 text-cobalt-600" />
              <span>Executive Director ID Card QR Code (WRV-ED-0001)</span>
            </p>
            <p className="text-xs text-cobalt-900/70">
              Permanent scannable QR code for the Executive Director&apos;s physical ID card. Editing the portrait, name, or biography never changes this QR code.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="/api/executive-director/qr?format=svg&download=1"
            download
            className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-cobalt-600"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download SVG</span>
          </a>
          <a
            href="/api/executive-director/qr?format=png&download=1"
            download
            className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-600/25 bg-cobalt-50 px-4 py-2 text-xs font-bold text-cobalt-800 hover:bg-cobalt-100"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PNG</span>
          </a>
        </div>
      </div>

      {/* Welcome Popup Visibility & Frequency Controls */}
      <div className="rounded-2xl border border-sun-400/50 bg-sun-50/70 p-5 space-y-4">
        <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-cobalt-900">
          <Sparkles className="h-4 w-4 text-sun-600" />
          <span>Homepage Welcome Popup Controls</span>
        </p>

        <div className="grid gap-4 sm:grid-cols-3 items-end">
          <label className="flex items-center gap-2.5 rounded-xl border border-cobalt-900/10 bg-white px-4 py-3 text-xs font-bold text-cobalt-950 cursor-pointer">
            <input
              type="checkbox"
              disabled={!canWrite}
              checked={form.popup_enabled}
              onChange={(e) => setForm({ ...form, popup_enabled: e.target.checked })}
              className="h-4 w-4 accent-cobalt-700"
            />
            <span>Enable Welcome Popup on Homepage</span>
          </label>

          <div>
            <label className="block text-[11px] font-bold text-cobalt-900 mb-1">
              Display Frequency
            </label>
            <select
              disabled={!canWrite}
              value={form.popup_frequency}
              onChange={(e) =>
                setForm({ ...form, popup_frequency: e.target.value as "session" | "visitor" })
              }
              className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2.5 text-xs font-semibold"
            >
              <option value="session">Once per browsing session (sessionStorage)</option>
              <option value="visitor">Once per visitor (localStorage)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-cobalt-900 mb-1">
              Display Delay After Load (ms)
            </label>
            <input
              type="number"
              min={0}
              max={10000}
              step={100}
              disabled={!canWrite}
              value={form.popup_delay_ms}
              onChange={(e) => setForm({ ...form, popup_delay_ms: Number(e.target.value) })}
              className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2.5 text-xs"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-amber-950 cursor-pointer">
          <input
            type="checkbox"
            disabled={!canWrite}
            checked={form.is_placeholder}
            onChange={(e) => setForm({ ...form, is_placeholder: e.target.checked })}
            className="h-4 w-4 accent-amber-600"
          />
          <span>
            Mark profile as placeholder (uncheck this box once the approved photograph &amp; biography are entered)
          </span>
        </label>
      </div>

      {/* Identity & Portrait */}
      <fieldset
        disabled={!canWrite}
        className="rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-5"
      >
        <legend className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
          Identity &amp; Portrait
        </legend>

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
            <label className="block text-xs font-bold text-cobalt-900 mb-1">
              Official Designation *
            </label>
            <input
              required
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <ImageUploadField
          label="Executive Director Portrait Photograph"
          folder="leadership"
          disabled={!canWrite}
          value={form.photo_url}
          onChange={(photo_url) => setForm({ ...form, photo_url })}
          onUploadingChange={setUploadingPhoto}
          hint="Recommended: dignified vertical portrait (4:5 ratio, JPG/PNG/WebP — auto-optimized on upload)."
        />

        <div>
          <label className="block text-xs font-bold text-cobalt-900 mb-1">Featured Pull-Quote</label>
          <input
            value={form.quote}
            onChange={(e) => setForm({ ...form, quote: e.target.value })}
            className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
          />
        </div>
      </fieldset>

      {/* Welcome Letter */}
      <fieldset
        disabled={!canWrite}
        className="rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-4"
      >
        <legend className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
          Welcome Message (Shown in Homepage Popup &amp; Profile Page)
        </legend>

        <div>
          <label className="block text-xs font-bold text-cobalt-900 mb-1">Welcome Heading *</label>
          <input
            required
            value={form.welcome_heading}
            onChange={(e) => setForm({ ...form, welcome_heading: e.target.value })}
            className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-cobalt-900 mb-1">
            Personal Welcome Message * (separate paragraphs with a blank line)
          </label>
          <textarea
            rows={9}
            required
            value={form.welcome_message}
            onChange={(e) => setForm({ ...form, welcome_message: e.target.value })}
            className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm leading-relaxed"
          />
        </div>
      </fieldset>

      {/* Full Biography & Leadership Details */}
      <fieldset
        disabled={!canWrite}
        className="rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-4"
      >
        <legend className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
          Full Executive Director Profile Page Content
        </legend>

        <div>
          <label className="block text-xs font-bold text-cobalt-900 mb-1">
            Comprehensive Biography
          </label>
          <textarea
            rows={5}
            value={form.biography}
            onChange={(e) => setForm({ ...form, biography: e.target.value })}
            className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-cobalt-900 mb-1">
              Leadership Philosophy
            </label>
            <textarea
              rows={4}
              value={form.leadership_philosophy}
              onChange={(e) => setForm({ ...form, leadership_philosophy: e.target.value })}
              className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-cobalt-900 mb-1">
              Vision for WE RISE VOICES
            </label>
            <textarea
              rows={4}
              value={form.vision_for_wrv}
              onChange={(e) => setForm({ ...form, vision_for_wrv: e.target.value })}
              className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-cobalt-900 mb-1">
            Professional Background
          </label>
          <textarea
            rows={4}
            value={form.professional_background}
            onChange={(e) => setForm({ ...form, professional_background: e.target.value })}
            className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-cobalt-900 mb-1">
            Relevant Experience &amp; Achievements (one item per line)
          </label>
          <textarea
            rows={4}
            value={form.achievementsText}
            onChange={(e) => setForm({ ...form, achievementsText: e.target.value })}
            className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-xs"
          />
        </div>
      </fieldset>

      {canWrite && (
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || uploadingPhoto}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{uploadingPhoto ? "Uploading photo…" : saving ? "Saving…" : "Save Changes"}</span>
          </button>
        </div>
      )}
    </form>
  );
}
