"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, Trash2 } from "lucide-react";

const MAX_RAW_BYTES = 1.2 * 1024 * 1024; // Compress anything larger than 1.2 MB for fast mobile uploads
const MAX_DIMENSION = 1920;
const SUPPORTED_DIRECT_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

/**
 * Optimizes large or non-standard smartphone photos in the browser before upload
 * so uploads stay fast on mobile connections and never fail the 5 MB server limit.
 */
async function prepareImageForUpload(file: File): Promise<File> {
  // Preserve small animated GIFs or already-compact supported images directly
  if (file.type === "image/gif" && file.size <= 4.5 * 1024 * 1024) {
    return file;
  }
  if (SUPPORTED_DIRECT_TYPES.has(file.type) && file.size <= MAX_RAW_BYTES) {
    return file;
  }

  // Decode via browser image pipeline and re-encode cleanly on canvas
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("decode-failed"));
      el.src = bitmapUrl;
    });

    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const outMime = file.type === "image/png" && file.size <= 3 * 1024 * 1024 ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outMime, outMime === "image/jpeg" ? 0.86 : undefined)
    );
    if (!blob) return file;

    const ext = outMime === "image/png" ? "png" : "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
    return new File([blob], `${baseName}.${ext}`, { type: outMime });
  } catch {
    // Fall back to original file if browser cannot decode into canvas
    return file;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export function ImageUploadField({
  label,
  value,
  onChange,
  onUploadingChange,
  folder = "general",
  disabled = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  onUploadingChange?: (busy: boolean) => void;
  folder?: string;
  disabled?: boolean;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [justUploaded, setJustUploaded] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    onUploadingChange?.(uploading);
  }, [uploading, onUploadingChange]);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setErr(null);
    setJustUploaded(false);
    setUploading(true);
    try {
      const prepared = await prepareImageForUpload(rawFile);
      if (prepared.size > 5 * 1024 * 1024) {
        setErr("Image is still larger than 5 MB after compression. Please choose a smaller photo.");
        return;
      }
      const fd = new FormData();
      fd.append("file", prepared);
      fd.append("folder", folder);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErr(data.error || `Upload failed (HTTP ${res.status}). Please try again.`);
        return;
      }
      onChange(data.url);
      setJustUploaded(true);
    } catch {
      setErr("Network error during upload. Check your connection and try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-cobalt-900">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-cobalt-900/15 bg-canvas shrink-0">
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-cobalt-950/55 text-white">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            )}
          </div>
        ) : (
          <div className="relative flex h-20 w-20 items-center justify-center rounded-xl border border-dashed border-cobalt-900/20 bg-canvas text-cobalt-400 shrink-0">
            {uploading ? <Loader2 className="h-5 w-5 animate-spin text-cobalt-600" /> : <ImagePlus className="h-5 w-5" />}
          </div>
        )}

        <div className="flex-1 min-w-[200px] space-y-1.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              disabled={disabled || uploading}
              onChange={(e) => {
                setJustUploaded(false);
                onChange(e.target.value);
              }}
              placeholder="/media/uploads/... or https://..."
              className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3 py-2 text-xs text-cobalt-950 focus:border-cobalt-600 focus:outline-none"
            />
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={onFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-cobalt-50 border border-cobalt-600/20 px-3.5 py-2 text-xs font-bold text-cobalt-800 hover:bg-cobalt-100 disabled:opacity-50 cursor-pointer"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
              <span>{uploading ? "Uploading…" : value ? "Change Photo" : "Upload"}</span>
            </button>
            {value && !disabled && !uploading && (
              <button
                type="button"
                onClick={() => {
                  setJustUploaded(false);
                  onChange("");
                }}
                aria-label="Remove image"
                className="rounded-xl border border-rose-200 bg-rose-50 px-2.5 text-coral-600 hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {hint && <p className="text-[11px] text-cobalt-900/55">{hint}</p>}
          {justUploaded && (
            <p className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-1 text-[11px] font-bold text-teal-800">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>Photo uploaded! Click Save to publish it to the live website.</span>
            </p>
          )}
          {err && (
            <p className="rounded-lg bg-rose-50 border border-coral-400/40 px-2.5 py-1.5 text-xs font-bold text-coral-600">
              {err}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
