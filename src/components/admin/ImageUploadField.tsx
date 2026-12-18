"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = "general",
  disabled = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  folder?: string;
  disabled?: boolean;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErr(data.error || "Upload failed.");
        return;
      }
      onChange(data.url);
    } catch {
      setErr("Network error during upload.");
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
          <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-cobalt-900/15 bg-canvas shrink-0">
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-cobalt-900/20 bg-canvas text-cobalt-400 shrink-0">
            <ImagePlus className="h-5 w-5" />
          </div>
        )}

        <div className="flex-1 min-w-[200px] space-y-1.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              disabled={disabled}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/media/uploads/... or https://..."
              className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3 py-2 text-xs text-cobalt-950 focus:border-cobalt-600 focus:outline-none"
            />
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={onFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-cobalt-50 border border-cobalt-600/20 px-3 py-2 text-xs font-bold text-cobalt-800 hover:bg-cobalt-100 disabled:opacity-50 cursor-pointer"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
              <span>{uploading ? "Uploading…" : "Upload"}</span>
            </button>
            {value && !disabled && (
              <button
                type="button"
                onClick={() => onChange("")}
                aria-label="Remove image"
                className="rounded-xl border border-rose-200 bg-rose-50 px-2.5 text-coral-600 hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {hint && <p className="text-[11px] text-cobalt-900/55">{hint}</p>}
          {err && <p className="text-[11px] font-semibold text-coral-600">{err}</p>}
        </div>
      </div>
    </div>
  );
}
