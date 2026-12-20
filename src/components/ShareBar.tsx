"use client";

import React, { useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function ShareBar({
  title,
  text,
  path,
  variant = "light",
}: {
  title: string;
  text?: string;
  path?: string;
  variant?: "light" | "dark";
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  function resolveUrl(): string {
    if (typeof window === "undefined") return "";
    if (!path) return window.location.href;
    if (path.startsWith("http")) return path;
    return `${window.location.origin}${path.startsWith("/") ? path : `/${path}`}`;
  }

  function openWhatsApp() {
    const url = resolveUrl();
    const msg = `${title}${text ? ` — ${text}` : ""}\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  }

  function openFacebook() {
    const url = resolveUrl();
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function openX() {
    const url = resolveUrl();
    const msg = `${title} · WE RISE VOICES`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(msg)}&url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function copyLink() {
    const url = resolveUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  async function nativeShare() {
    const url = resolveUrl();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: text || title, url });
        return;
      } catch {
        // user cancelled or unsupported — fall back to WhatsApp
      }
    }
    openWhatsApp();
  }

  const isDark = variant === "dark";
  const boxCls = isDark
    ? "border-white/15 bg-white/10 text-white"
    : "border-cobalt-900/10 bg-white text-cobalt-950 shadow-sm";
  const subBtnCls = isDark
    ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
    : "border-cobalt-900/12 bg-canvas text-cobalt-900 hover:bg-cobalt-50";

  return (
    <div className={`rounded-2xl border px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 ${boxCls}`}>
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
        <Share2 className={`h-4 w-4 ${isDark ? "text-sun-300" : "text-cobalt-600"}`} />
        <span>{t("share.label")}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={openWhatsApp}
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500 transition-colors"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>WhatsApp</span>
        </button>
        <button
          type="button"
          onClick={openFacebook}
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${subBtnCls}`}
        >
          Facebook
        </button>
        <button
          type="button"
          onClick={openX}
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${subBtnCls}`}
        >
          X
        </button>
        <button
          type="button"
          onClick={copyLink}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${subBtnCls}`}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? t("share.copied") : t("share.copy")}</span>
        </button>
        <button
          type="button"
          onClick={nativeShare}
          className={`sm:hidden inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${subBtnCls}`}
          aria-label="Share"
        >
          <Share2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
