"use client";

import React from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import type { WhatsAppChannelSettings } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

export function WhatsAppChannelBanner({
  config,
  compact = false,
}: {
  config?: WhatsAppChannelSettings;
  compact?: boolean;
}) {
  const { t } = useI18n();
  if (!config?.enabled || !config.channel_url) return null;

  return (
    <div
      className={`rounded-3xl border border-emerald-500/25 bg-gradient-to-r from-emerald-950 via-teal-900 to-cobalt-900 text-white shadow-lg ${
        compact ? "p-5" : "p-6 sm:p-8"
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
            <MessageCircle className="h-6 w-6" />
          </span>
          <div className="space-y-1">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-emerald-300">
              {t("whatsapp.eyebrow")}
            </p>
            <h3 className={`font-display font-extrabold ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>
              {config.title || "Follow WE RISE VOICES on WhatsApp"}
            </h3>
            {config.description && (
              <p className="text-xs sm:text-sm text-emerald-100/85 max-w-2xl leading-relaxed">
                {config.description}
              </p>
            )}
          </div>
        </div>

        <a
          href={config.channel_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-xs font-extrabold text-emerald-950 hover:bg-emerald-400 transition-colors shadow-md"
        >
          <MessageCircle className="h-4 w-4" />
          <span>{t("whatsapp.cta")}</span>
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
