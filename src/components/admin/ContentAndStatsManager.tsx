"use client";

import React, { useState } from "react";
import { Bell, Check, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import type { SiteSettings, Stat, StatSource } from "@/lib/types";
import { STAT_SOURCE_LABELS } from "@/lib/types";
import type { ResolvedStat } from "@/lib/queries";
import { ImageUploadField } from "./ImageUploadField";

interface Props {
  settings: SiteSettings;
  stats: Stat[];
  resolvedStats: ResolvedStat[];
  sampleCount: number;
  canWriteContent: boolean;
  canWriteStats: boolean;
  canManageSystem: boolean;
  onRefresh: () => Promise<void>;
}

export function ContentAndStatsManager({
  settings,
  stats,
  resolvedStats,
  sampleCount,
  canWriteContent,
  canWriteStats,
  canManageSystem,
  onRefresh,
}: Props) {
  const [draft, setDraft] = useState<SiteSettings>(() => structuredClone(settings));
  const [statDraft, setStatDraft] = useState<Stat[]>(() => structuredClone(stats));
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [testingNotify, setTestingNotify] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [systemBusy, setSystemBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const updateDraft = (next: SiteSettings) => {
    setDraft(next);
    setDirty(true);
  };
  const updateStats = (next: Stat[]) => {
    setStatDraft(next);
    setDirty(true);
  };

  /** Saves BOTH statistics and website content/hero settings together so no changes are ever missed. */
  const saveAll = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (uploadingPhoto) return;
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      if (canWriteStats) {
        const res = await fetch("/api/admin/stats", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(statDraft),
        });
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setErr(json.error || "Failed to save statistics.");
          return;
        }
      }
      if (canWriteContent) {
        const res = await fetch("/api/admin/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setErr(json.error || "Failed to save website content.");
          return;
        }
      }
      await onRefresh();
      setDirty(false);
      setMsg("All website content, hero photograph, and statistics saved to the live site.");
    } catch {
      setErr("Network error while saving. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const notif = draft.notifications ?? {
    enabled: false,
    recipient_email: draft.contact.general_email || "",
    notify_on_enquiries: true,
    notify_on_applications: true,
    notify_on_event_rsvps: false,
    webhook_url: "",
  };

  const setNotif = (patch: Partial<NonNullable<SiteSettings["notifications"]>>) => {
    updateDraft({ ...draft, notifications: { ...notif, ...patch } });
  };

  const whatsapp = draft.whatsapp ?? {
    enabled: false,
    channel_url: "",
    title: "Follow WE RISE VOICES on WhatsApp",
    description:
      "Get official advocacy campaigns, town hall invitations, and youth opportunities across Borno State directly on WhatsApp.",
  };

  const setWhatsApp = (patch: Partial<NonNullable<SiteSettings["whatsapp"]>>) => {
    updateDraft({ ...draft, whatsapp: { ...whatsapp, ...patch } });
  };

  const testNotifications = async () => {
    setTestingNotify(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/notifications/test", { method: "POST" });
      const json = (await res.json().catch(() => ({}))) as {
        sentEmail?: boolean;
        sentWebhook?: boolean;
        errors?: string[];
        error?: string;
      };
      if (!res.ok) {
        setErr(json.error || "Test alert failed.");
        return;
      }
      if (json.sentEmail || json.sentWebhook) {
        setMsg(
          `Test alert sent! (Email: ${json.sentEmail ? "Sent" : "Skipped"}, Webhook: ${json.sentWebhook ? "Sent" : "Skipped"})`
        );
      } else {
        setErr(
          json.errors?.join(" ") ||
            "No alert channel was reached yet — save a Webhook URL (Slack/Discord/Zapier/Make) or set RESEND_API_KEY in Netlify first."
        );
      }
    } catch {
      setErr("Network error while testing notification alerts.");
    } finally {
      setTestingNotify(false);
    }
  };

  const runSystem = async (action: "clear_samples" | "restore_samples") => {
    const okConfirm = window.confirm(
      action === "clear_samples"
        ? "Remove all clearly labelled demonstration sample records? Your own created records will remain untouched."
        : "Restore demonstration sample records?"
    );
    if (!okConfirm) return;
    setSystemBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/system", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        setErr("System action failed.");
        return;
      }
      await onRefresh();
      setMsg(
        action === "clear_samples"
          ? "All sample placeholder records have been removed."
          : "Demonstration sample records restored."
      );
    } finally {
      setSystemBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
          Website Content, Statistics & Configuration
        </h2>
        <p className="text-xs text-cobalt-900/65">
          Update homepage copy, impact counters, mission & vision, contact email addresses, social media links, and support details.
        </p>
      </div>

      {msg && (
        <div className="rounded-2xl bg-teal-50 border border-teal-200 px-4 py-3 text-xs font-bold text-teal-800 flex items-center gap-2">
          <Check className="h-4 w-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="rounded-2xl bg-rose-50 border border-coral-400/40 px-4 py-3 text-xs font-bold text-coral-600">
          {err}
        </div>
      )}

      {dirty && !saving && (
        <div className="sticky top-3 z-20 rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 text-xs font-bold text-amber-950 shadow-md flex flex-wrap items-center justify-between gap-3">
          <span>You have unsaved changes (including any newly uploaded image).</span>
          {(canWriteContent || canWriteStats) && (
            <button
              type="button"
              disabled={saving || uploadingPhoto}
              onClick={() => void saveAll()}
              className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-700 px-5 py-2 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{uploadingPhoto ? "Uploading photo…" : "Save All Changes"}</span>
            </button>
          )}
        </div>
      )}

      {/* 1. Impact Statistics Manager */}
      <form
        onSubmit={saveAll}
        className="rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cobalt-900/10 pb-3">
          <div>
            <h3 className="font-display text-lg font-extrabold text-cobalt-950">
              Homepage Animated Impact Statistics
            </h3>
            <p className="text-xs text-cobalt-900/60">
              Leave manual figures empty to show &ldquo;—&rdquo; until verified data is ready.
            </p>
          </div>
          {(canWriteStats || canWriteContent) && (
            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-700 px-5 py-2 text-xs font-extrabold text-white hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{uploadingPhoto ? "Uploading…" : saving ? "Saving…" : "Save All Changes"}</span>
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {statDraft.map((st, idx) => {
            const liveVal = resolvedStats.find((r) => r.id === st.id)?.value;
            return (
              <div key={st.id} className="rounded-2xl border border-cobalt-900/10 bg-canvas p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <input
                    disabled={!canWriteStats}
                    value={st.label}
                    onChange={(e) => {
                      const next = [...statDraft];
                      next[idx] = { ...st, label: e.target.value };
                      updateStats(next);
                    }}
                    className="font-display text-sm font-extrabold text-cobalt-950 bg-transparent border-b border-cobalt-900/15 focus:border-cobalt-600 focus:outline-none"
                  />
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-cobalt-700">
                    Live: {liveVal === null || liveVal === undefined ? "—" : `${liveVal}${st.suffix}`}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold uppercase text-cobalt-800 mb-1">
                      Data Source
                    </label>
                    <select
                      disabled={!canWriteStats}
                      value={st.source}
                      onChange={(e) => {
                        const next = [...statDraft];
                        next[idx] = { ...st, source: e.target.value as StatSource };
                        updateStats(next);
                      }}
                      className="w-full rounded-lg border border-cobalt-900/15 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {Object.entries(STAT_SOURCE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-cobalt-800 mb-1">
                      Suffix
                    </label>
                    <input
                      disabled={!canWriteStats}
                      value={st.suffix}
                      onChange={(e) => {
                        const next = [...statDraft];
                        next[idx] = { ...st, suffix: e.target.value };
                        updateStats(next);
                      }}
                      placeholder="+, /27"
                      className="w-full rounded-lg border border-cobalt-900/15 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>

                {st.source === "manual" && (
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-cobalt-800 mb-1">
                      Verified Numeric Figure (blank = pending)
                    </label>
                    <input
                      type="number"
                      min={0}
                      disabled={!canWriteStats}
                      value={st.value === null ? "" : st.value}
                      onChange={(e) => {
                        const next = [...statDraft];
                        next[idx] = {
                          ...st,
                          value: e.target.value === "" ? null : Math.max(0, Number(e.target.value)),
                        };
                        updateStats(next);
                      }}
                      placeholder="Enter verified number"
                      className="w-full rounded-lg border border-cobalt-900/15 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                )}

                <label className="flex items-center gap-2 text-xs font-semibold text-cobalt-900 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={!canWriteStats}
                    checked={st.visible}
                    onChange={(e) => {
                      const next = [...statDraft];
                      next[idx] = { ...st, visible: e.target.checked };
                      updateStats(next);
                    }}
                  />
                  Show on homepage
                </label>
              </div>
            );
          })}
        </div>
      </form>

      {/* 2. Site Content, Mission/Vision, Contact & Support Editor */}
      <form
        onSubmit={saveAll}
        className="rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cobalt-900/10 pb-3">
          <h3 className="font-display text-lg font-extrabold text-cobalt-950">
            Homepage, About, Contact & Support Content
          </h3>
          {(canWriteContent || canWriteStats) && (
            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-700 px-5 py-2 text-xs font-extrabold text-white hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{uploadingPhoto ? "Uploading…" : saving ? "Saving…" : "Save Website Content"}</span>
            </button>
          )}
        </div>

        {/* Hero Section */}
        <fieldset disabled={!canWriteContent} className="space-y-4">
          <legend className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
            Homepage Hero Section
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Headline Start</label>
              <input
                value={draft.hero.headline}
                onChange={(e) => updateDraft({ ...draft, hero: { ...draft.hero, headline: e.target.value } })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Headline Accent (Gold Italic)</label>
              <input
                value={draft.hero.headline_accent}
                onChange={(e) => updateDraft({ ...draft, hero: { ...draft.hero, headline_accent: e.target.value } })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-cobalt-900 mb-1">Hero Supporting Statement</label>
            <textarea
              rows={2}
              value={draft.hero.description}
              onChange={(e) => updateDraft({ ...draft, hero: { ...draft.hero, description: e.target.value } })}
              className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
            />
          </div>
          <ImageUploadField
            label="Hero Background Photograph"
            folder="hero"
            disabled={!canWriteContent}
            value={draft.hero.background_image}
            onChange={(background_image) => updateDraft({ ...draft, hero: { ...draft.hero, background_image } })}
            onUploadingChange={setUploadingPhoto}
          />
          <div>
            <label className="block text-xs font-bold text-cobalt-900 mb-1">
              Optional Hero Background Video Embed URL (YouTube)
            </label>
            <input
              type="url"
              value={draft.hero.background_video_url}
              onChange={(e) => updateDraft({ ...draft, hero: { ...draft.hero, background_video_url: e.target.value } })}
              placeholder="Leave blank to use Hero Background Photograph"
              className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
            />
          </div>
        </fieldset>

        {/* Mission, Vision & Philosophy */}
        <fieldset disabled={!canWriteContent} className="space-y-4 border-t border-cobalt-900/10 pt-5">
          <legend className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
            Mission, Vision & Philosophy
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Our Mission</label>
              <textarea
                rows={3}
                value={draft.mission}
                onChange={(e) => updateDraft({ ...draft, mission: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Our Vision</label>
              <textarea
                rows={3}
                value={draft.vision}
                onChange={(e) => updateDraft({ ...draft, vision: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Philosophy Headline</label>
              <input
                value={draft.philosophy.title}
                onChange={(e) => updateDraft({ ...draft, philosophy: { ...draft.philosophy, title: e.target.value } })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Philosophy Description</label>
              <textarea
                rows={2}
                value={draft.philosophy.body}
                onChange={(e) => updateDraft({ ...draft, philosophy: { ...draft.philosophy, body: e.target.value } })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
              />
            </div>
          </div>
        </fieldset>

        {/* Contact Information & Official Emails */}
        <fieldset disabled={!canWriteContent} className="space-y-4 border-t border-cobalt-900/10 pt-5">
          <legend className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
            Official Contact Information & Social Links
          </legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">General Enquiries Email</label>
              <input
                type="email"
                value={draft.contact.general_email}
                onChange={(e) => updateDraft({ ...draft, contact: { ...draft.contact, general_email: e.target.value } })}
                placeholder="Verified email address"
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Partnership Enquiries Email</label>
              <input
                type="email"
                value={draft.contact.partnership_email}
                onChange={(e) => updateDraft({ ...draft, contact: { ...draft.contact, partnership_email: e.target.value } })}
                placeholder="Verified email address"
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Media Enquiries Email</label>
              <input
                type="email"
                value={draft.contact.media_email}
                onChange={(e) => updateDraft({ ...draft, contact: { ...draft.contact, media_email: e.target.value } })}
                placeholder="Verified email address"
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Location</label>
              <input
                value={draft.contact.location}
                onChange={(e) => updateDraft({ ...draft, contact: { ...draft.contact, location: e.target.value } })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Official Phone (optional)</label>
              <input
                value={draft.contact.phone}
                onChange={(e) => updateDraft({ ...draft, contact: { ...draft.contact, phone: e.target.value } })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Dynamic Social Media Links */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-cobalt-900">Social Media Links</label>
              {canWriteContent && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      socials: [...draft.socials, { platform: "YouTube", url: "" }],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-cobalt-50 px-3 py-1 text-[11px] font-bold text-cobalt-700 cursor-pointer"
                >
                  <Plus className="h-3 w-3" /> Add Channel
                </button>
              )}
            </div>
            {draft.socials.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={s.platform}
                  onChange={(e) => {
                    const next = [...draft.socials];
                    next[i] = { ...s, platform: e.target.value };
                    setDraft({ ...draft, socials: next });
                  }}
                  placeholder="YouTube, Facebook, Instagram, TikTok, X"
                  className="w-40 rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
                <input
                  type="url"
                  value={s.url}
                  onChange={(e) => {
                    const next = [...draft.socials];
                    next[i] = { ...s, url: e.target.value };
                    setDraft({ ...draft, socials: next });
                  }}
                  placeholder="https://..."
                  className="flex-1 rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({ ...draft, socials: draft.socials.filter((_, idx) => idx !== i) })
                  }
                  className="rounded-xl border border-rose-200 px-2.5 text-coral-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </fieldset>

        {/* Instant Email & Webhook Alerts */}
        <fieldset disabled={!canWriteContent} className="space-y-4 border-t border-cobalt-900/10 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <legend className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-700">
              <Bell className="h-3.5 w-3.5" />
              <span>Instant Admin Alerts (Email &amp; Webhook Notifications)</span>
            </legend>
            {canWriteContent && (
              <button
                type="button"
                disabled={testingNotify}
                onClick={() => void testNotifications()}
                className="rounded-full border border-cobalt-600/25 bg-cobalt-50 px-3.5 py-1 text-[11px] font-bold text-cobalt-800 hover:bg-cobalt-100 disabled:opacity-50 cursor-pointer"
              >
                {testingNotify ? "Testing…" : "Send Test Alert"}
              </button>
            )}
          </div>
          <p className="text-[11px] text-cobalt-900/65">
            Receive instant notifications whenever a donor, partner, or youth submits an enquiry, advocate application, or event RSVP. Paste a Slack / Discord / Zapier / Make webhook URL (works immediately) and/or configure <code className="font-mono">RESEND_API_KEY</code> on Netlify for direct email alerts.
          </p>

          <label className="flex items-center gap-2 text-xs font-bold text-cobalt-950 cursor-pointer">
            <input
              type="checkbox"
              checked={notif.enabled}
              onChange={(e) => setNotif({ enabled: e.target.checked })}
            />
            Enable instant admin alerts
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                Alert Recipient Email (used with Resend)
              </label>
              <input
                type="email"
                value={notif.recipient_email}
                onChange={(e) => setNotif({ recipient_email: e.target.value })}
                placeholder="official@werisevoices.org"
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                Webhook URL (Slack / Discord / Zapier / Make — optional)
              </label>
              <input
                type="url"
                value={notif.webhook_url}
                onChange={(e) => setNotif({ webhook_url: e.target.value })}
                placeholder="https://hooks.slack.com/... or https://discord.com/api/webhooks/..."
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold text-cobalt-900">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notif.notify_on_enquiries}
                onChange={(e) => setNotif({ notify_on_enquiries: e.target.checked })}
              />
              Alert on Contact &amp; Support Enquiries
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notif.notify_on_applications}
                onChange={(e) => setNotif({ notify_on_applications: e.target.checked })}
              />
              Alert on Advocate Applications (/join)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notif.notify_on_event_rsvps}
                onChange={(e) => setNotif({ notify_on_event_rsvps: e.target.checked })}
              />
              Alert on Event RSVPs (/events)
            </label>
          </div>
        </fieldset>

        {/* Official WhatsApp Channel Integration */}
        <fieldset disabled={!canWriteContent} className="space-y-4 border-t border-cobalt-900/10 pt-5">
          <legend className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Official WhatsApp Channel Banner (Optional)
          </legend>
          <p className="text-[11px] text-cobalt-900/65">
            Paste your official WE RISE VOICES WhatsApp Channel link (e.g. <code>https://whatsapp.com/channel/...</code>) to display a clean join callout on the website. Leave disabled until your official channel is active.
          </p>
          <label className="flex items-center gap-2 text-xs font-bold text-cobalt-950 cursor-pointer">
            <input
              type="checkbox"
              checked={whatsapp.enabled}
              onChange={(e) => setWhatsApp({ enabled: e.target.checked })}
            />
            Display Official WhatsApp Channel Banner on public pages
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                Official WhatsApp Channel URL
              </label>
              <input
                type="url"
                value={whatsapp.channel_url}
                onChange={(e) => setWhatsApp({ channel_url: e.target.value })}
                placeholder="https://whatsapp.com/channel/..."
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                Banner Headline
              </label>
              <input
                value={whatsapp.title}
                onChange={(e) => setWhatsApp({ title: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-cobalt-900 mb-1">
              Short Description
            </label>
            <input
              value={whatsapp.description}
              onChange={(e) => setWhatsApp({ description: e.target.value })}
              className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
            />
          </div>
        </fieldset>

        {/* Financial Support Configuration */}
        <fieldset disabled={!canWriteContent} className="space-y-3 border-t border-cobalt-900/10 pt-5">
          <legend className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
            Support Page — Verified Financial Details (Disabled by Default)
          </legend>
          <label className="flex items-center gap-2 text-xs font-bold text-cobalt-950 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.support.financial_enabled}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  support: { ...draft.support, financial_enabled: e.target.checked },
                })
              }
            />
            Display verified institutional financial support instructions on /support
          </label>
          {draft.support.financial_enabled && (
            <textarea
              rows={3}
              value={draft.support.financial_details}
              onChange={(e) =>
                updateDraft({
                  ...draft,
                  support: { ...draft.support, financial_details: e.target.value },
                })
              }
              placeholder="Enter only officially verified institutional instructions…"
              className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-xs"
            />
          )}
        </fieldset>

        {(canWriteContent || canWriteStats) && (
          <div className="flex justify-end border-t border-cobalt-900/10 pt-4">
            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{uploadingPhoto ? "Uploading photo…" : saving ? "Saving…" : "Save All Changes"}</span>
            </button>
          </div>
        )}
      </form>

      {/* 3. Sample Placeholder Governance */}
      {canManageSystem && (
        <div className="rounded-2xl border border-amber-300/70 bg-amber-50/70 p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-extrabold text-amber-950">
              Demonstration Sample Records ({sampleCount} active)
            </h3>
            <p className="mt-1 text-xs text-amber-900/80">
              Clear all sample placeholders in one click when launching with real verified advocates, media, programmes, and partners.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              disabled={systemBusy || sampleCount === 0}
              onClick={() => runSystem("clear_samples")}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-900 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-amber-800 disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All Samples</span>
            </button>
            <button
              type="button"
              disabled={systemBusy}
              onClick={() => runSystem("restore_samples")}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-900/25 bg-white px-4 py-2.5 text-xs font-bold text-amber-950 hover:bg-amber-100 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Restore Samples</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
