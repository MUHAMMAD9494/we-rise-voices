"use client";

import React, { useEffect, useState } from "react";
import { Check, Image as ImageIcon, RotateCcw, Save, Sparkles } from "lucide-react";
import type { SiteImages, SiteSettings } from "@/lib/types";
import {
  DEFAULT_SITE_IMAGES,
  SITE_IMAGE_SLOTS,
  isAiDefaultImage,
  resolveSiteImages,
} from "@/lib/site-images";
import { ImageUploadField } from "./ImageUploadField";

interface Props {
  settings: SiteSettings;
  canWrite: boolean;
  onRefresh: () => Promise<void>;
}

export function SiteImagesManager({ settings, canWrite, onRefresh }: Props) {
  const [draft, setDraft] = useState<SiteImages>(() => resolveSiteImages(settings));
  const [syncLegacy, setSyncLegacy] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setDraft(resolveSiteImages(settings));
    setDirty(false);
  }, [settings]);

  const isUploading = uploadingCount > 0;

  const setSlot = (key: keyof SiteImages, url: string) => {
    setDraft((prev) => ({ ...prev, [key]: url }));
    setDirty(true);
    setMsg(null);
  };

  const resetSlot = (key: keyof SiteImages) => {
    setSlot(key, DEFAULT_SITE_IMAGES[key]);
  };

  const handleUploadingChange = (active: boolean) => {
    setUploadingCount((c) => Math.max(0, c + (active ? 1 : -1)));
  };

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isUploading) {
      setErr("Please wait a moment for the photo upload to finish before saving.");
      return;
    }
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/images", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: draft,
          sync_legacy_ai_refs: syncLegacy,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        synced_items?: number;
        error?: string;
      };
      if (!res.ok) {
        setErr(json.error || "Could not save site photos.");
        return;
      }
      setDirty(false);
      await onRefresh();
      const extra =
        json.synced_items && json.synced_items > 0
          ? ` Also replaced ${json.synced_items} matching default thumbnail(s) in Media/Programmes.`
          : "";
      setMsg(`All site photos saved and published live!${extra}`);
    } catch {
      setErr("Network error while saving site photos.");
    } finally {
      setSaving(false);
    }
  };

  const customCount = SITE_IMAGE_SLOTS.filter((s) => !isAiDefaultImage(draft[s.key])).length;
  const aiRemaining = SITE_IMAGE_SLOTS.length - customCount;

  return (
    <form onSubmit={save} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2">
            <ImageIcon className="h-6 w-6 text-cobalt-600" />
            <span>Site Photos &amp; Editorial Imagery</span>
          </h2>
          <p className="text-xs text-cobalt-900/65 mt-0.5">
            Replace every built-in AI editorial photograph across the Homepage, About Us, Support, Media Centre, and Programmes with your real WE RISE VOICES photography.
          </p>
        </div>

        {canWrite && (
          <button
            type="submit"
            disabled={saving || isUploading}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>
              {isUploading ? "Uploading photo…" : saving ? "Saving…" : "Save All Site Photos"}
            </span>
          </button>
        )}
      </div>

      {/* Replacement Progress Strip */}
      <div className="rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-extrabold text-cobalt-950 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sun-500" />
            <span>
              {customCount} of {SITE_IMAGE_SLOTS.length} site photos replaced with your real photography
            </span>
          </p>
          <p className="text-[11px] text-cobalt-900/65">
            {aiRemaining === 0
              ? "Every editorial photo slot now uses your own custom photography!"
              : `${aiRemaining} slot${aiRemaining === 1 ? "" : "s"} still showing built-in AI default images. Upload a real photo on any card below, then click Save All Site Photos.`}
          </p>
        </div>
        <div className="w-full sm:w-52">
          <div className="h-2.5 rounded-full bg-canvas overflow-hidden">
            <div
              className="h-full rounded-full bg-teal-600 transition-all duration-300"
              style={{ width: `${Math.round((customCount / SITE_IMAGE_SLOTS.length) * 100)}%` }}
            />
          </div>
        </div>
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
          <span>You have unsaved photo replacements. Click Save to publish them live on the website.</span>
          {canWrite && (
            <button
              type="submit"
              disabled={saving || isUploading}
              className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-700 px-5 py-2 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isUploading ? "Uploading…" : "Save All Site Photos"}</span>
            </button>
          )}
        </div>
      )}

      {/* Sync option */}
      <label className="flex items-start gap-2.5 rounded-2xl border border-cobalt-600/15 bg-cobalt-50/50 p-4 text-xs text-cobalt-900 cursor-pointer">
        <input
          type="checkbox"
          checked={syncLegacy}
          onChange={(e) => setSyncLegacy(e.target.checked)}
          className="mt-0.5"
        />
        <span>
          <strong className="text-cobalt-950">
            Also replace matching default AI photos in existing Media &amp; Programmes
          </strong>{" "}
          — automatically updates any existing video thumbnail or programme cover that is still using one of the old default AI files (your custom uploaded thumbnails are never touched).
        </span>
      </label>

      {/* All 9 Editable Photo Slot Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {SITE_IMAGE_SLOTS.map((slot) => {
          const currentUrl = draft[slot.key] || slot.defaultPath;
          const isAi = isAiDefaultImage(currentUrl);
          return (
            <div
              key={slot.key}
              className="overflow-hidden rounded-3xl border border-cobalt-900/10 bg-white shadow-sm flex flex-col"
            >
              {/* Large Preview Banner */}
              <div className="relative h-48 bg-cobalt-950 overflow-hidden">
                <img
                  src={currentUrl}
                  alt={slot.label}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cobalt-950/75 via-transparent to-cobalt-950/20" />
                <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                  <span
                    className={`rounded-full px-3 py-0.5 text-[10px] font-extrabold shadow ${
                      isAi
                        ? "bg-amber-400 text-amber-950"
                        : "bg-emerald-500 text-white"
                    }`}
                  >
                    {isAi ? "AI Default Photo" : "Real Custom Photo ✓"}
                  </span>
                  <span className="rounded-full bg-cobalt-950/75 px-2.5 py-0.5 text-[10px] font-bold text-cobalt-100 backdrop-blur-sm">
                    {slot.aspectHint}
                  </span>
                </div>
                <div className="absolute inset-x-3.5 bottom-3 text-white">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-sun-300">
                    {slot.location}
                  </p>
                  <h3 className="font-display text-base font-extrabold leading-tight">
                    {slot.label}
                  </h3>
                </div>
              </div>

              {/* Controls */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-xs text-cobalt-900/70 leading-relaxed">{slot.description}</p>

                <ImageUploadField
                  label="Upload Replacement Photo or Paste URL"
                  folder="site"
                  disabled={!canWrite}
                  value={currentUrl}
                  onChange={(url) => setSlot(slot.key, url || slot.defaultPath)}
                  onUploadingChange={handleUploadingChange}
                />

                {!isAi && canWrite && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => resetSlot(slot.key)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-cobalt-700 hover:text-coral-600 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset to default image</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Save */}
      {canWrite && (
        <div className="flex justify-end border-t border-cobalt-900/10 pt-4">
          <button
            type="submit"
            disabled={saving || isUploading}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>
              {isUploading ? "Uploading photo…" : saving ? "Saving…" : "Save All Site Photos"}
            </span>
          </button>
        </div>
      )}
    </form>
  );
}
