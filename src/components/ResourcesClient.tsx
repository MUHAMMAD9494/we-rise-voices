"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  Download,
  FileText,
  FolderOpen,
  Globe2,
  Palette,
  Search,
  Sparkles,
} from "lucide-react";
import type { ResourceItem, SiteSettings } from "@/lib/types";
import { RESOURCE_CATEGORIES } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

const BRAND_COLORS = [
  { name: "Institutional Cobalt", hex: "#024A86" },
  { name: "Sunrise Gold", hex: "#F59E0B" },
  { name: "Sahel Teal", hex: "#0D9488" },
  { name: "Deep Navy", hex: "#021E3A" },
];

export function ResourcesClient({
  resources,
  settings,
}: {
  resources: ResourceItem[];
  settings: SiteSettings;
}) {
  const { locale, t } = useI18n();
  const [category, setCategory] = useState<string>("All");
  const [language, setLanguage] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [copiedBoilerplate, setCopiedBoilerplate] = useState(false);

  const languages = useMemo(() => {
    const set = new Set<string>(["English", "Hausa", "Kanuri", "Multilingual"]);
    for (const r of resources) {
      if (r.language) set.add(r.language);
    }
    return ["All", ...Array.from(set)];
  }, [resources]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (category !== "All" && r.category !== category) return false;
      if (language !== "All" && r.language !== language) return false;
      if (q) {
        const hay = `${r.title} ${r.summary} ${r.category} ${r.language}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resources, category, language, query]);

  const officialBoilerplate = `WE RISE VOICES ("From Local Voices to Global Impact") is a youth-led advocacy, storytelling, and community engagement platform operating across Borno State, Nigeria, under its parent organisation ${settings.parent_org.name}. Guided by the philosophy "Amplify, Not Attack," WE RISE VOICES empowers young people across all 27 Local Government Areas of Borno State to advance human dignity, responsible civic participation, and constructive social change.`;

  async function copyBoilerplate() {
    try {
      await navigator.clipboard.writeText(officialBoilerplate);
      setCopiedBoilerplate(true);
      setTimeout(() => setCopiedBoilerplate(false), 2200);
    } catch {
      window.prompt("Copy official boilerplate:", officialBoilerplate);
    }
  }

  function localizedSummary(r: ResourceItem): string {
    if (locale === "ha" && r.summary_ha?.trim()) return r.summary_ha;
    if (locale === "kr" && r.summary_kr?.trim()) return r.summary_kr;
    return r.summary;
  }

  return (
    <div className="space-y-12">
      {/* Built-in Institutional Press & Media Kit Box */}
      <div className="rounded-[2rem] border border-cobalt-900/12 bg-white p-7 sm:p-9 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cobalt-900/10 pb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t("resources.pressKitBadge")}</span>
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-cobalt-950">
              {t("resources.pressKitTitle")}
            </h2>
            <p className="mt-1 text-sm text-cobalt-900/70 max-w-2xl">
              {t("resources.pressKitDesc")}
            </p>
          </div>
          <button
            type="button"
            onClick={copyBoilerplate}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-cobalt-600 transition-colors cursor-pointer"
          >
            {copiedBoilerplate ? <Check className="h-4 w-4 text-teal-300" /> : <Copy className="h-4 w-4" />}
            <span>{copiedBoilerplate ? t("resources.boilerplateCopied") : t("resources.copyBoilerplate")}</span>
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Official Logos */}
          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-cobalt-900/10 bg-canvas p-5 flex flex-col justify-between gap-4">
              <div className="flex h-20 items-center justify-center rounded-xl bg-white p-3 border border-cobalt-900/5">
                <img
                  src="/brand/we-rise-logo-light.png"
                  alt="WE RISE VOICES Official Logo"
                  className="max-h-14 w-auto object-contain"
                />
              </div>
              <div>
                <p className="font-display text-sm font-extrabold text-cobalt-950">
                  WE RISE VOICES Primary Logo
                </p>
                <p className="text-[11px] text-cobalt-900/65 mt-0.5">
                  High-resolution transparent PNG for press &amp; partner materials.
                </p>
                <a
                  href="/brand/we-rise-logo-light.png"
                  download="WE-RISE-VOICES-Official-Logo.png"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-cobalt-600/25 bg-white px-3.5 py-1.5 text-xs font-bold text-cobalt-800 hover:bg-cobalt-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PNG</span>
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-cobalt-900/10 bg-canvas p-5 flex flex-col justify-between gap-4">
              <div className="flex h-20 items-center justify-center rounded-xl bg-white p-3 border border-cobalt-900/5">
                <img
                  src="/brand/mbg-logo.png"
                  alt="MBG Dynamic Production Limited Logo"
                  className="max-h-14 w-auto object-contain"
                />
              </div>
              <div>
                <p className="font-display text-sm font-extrabold text-cobalt-950">
                  MBG Dynamic Production Limited
                </p>
                <p className="text-[11px] text-cobalt-900/65 mt-0.5">
                  Official parent organisation institutional mark.
                </p>
                <a
                  href="/brand/mbg-logo.png"
                  download="MBG-Dynamic-Production-Limited-Logo.png"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-cobalt-600/25 bg-white px-3.5 py-1.5 text-xs font-bold text-cobalt-800 hover:bg-cobalt-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PNG</span>
                </a>
              </div>
            </div>
          </div>

          {/* Brand Palette & Naming Standard */}
          <div className="lg:col-span-5 rounded-2xl border border-cobalt-900/10 bg-cobalt-950 p-5 text-white space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sun-300">
              <Palette className="h-4 w-4" />
              <span>Brand Colours &amp; Editorial Naming</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {BRAND_COLORS.map((c) => (
                <div
                  key={c.hex}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                >
                  <span
                    className="h-6 w-6 shrink-0 rounded-lg border border-white/25"
                    style={{ backgroundColor: c.hex }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-white">{c.name}</p>
                    <p className="font-mono text-[10px] text-cobalt-200">{c.hex}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] leading-relaxed text-cobalt-200/85 border-t border-white/10 pt-3">
              Official programme name: <strong className="text-white">WE RISE VOICES</strong>. Parent organisation:{" "}
              <strong className="text-white">{settings.parent_org.name}</strong>. Motto:{" "}
              <em className="text-sun-300">&ldquo;From Local Voices to Global Impact.&rdquo;</em>
            </p>
          </div>
        </div>
      </div>

      {/* Downloadable Publications & Reports Directory */}
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-cobalt-950 flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-cobalt-600" />
              <span>{t("resources.libraryTitle")}</span>
            </h2>
            <p className="mt-1 text-sm text-cobalt-900/65">
              {t("resources.librarySubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[210px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("resources.searchPlaceholder")}
                className="w-full rounded-full border border-cobalt-900/15 bg-white py-2 pl-10 pr-4 text-xs"
              />
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Filter by language"
              className="rounded-full border border-cobalt-900/15 bg-white px-4 py-2 text-xs font-bold text-cobalt-900"
            >
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === "All" ? t("resources.allLanguages") : lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {["All", ...RESOURCE_CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-cobalt-700 text-white shadow-sm"
                    : "border border-cobalt-900/12 bg-white text-cobalt-800 hover:bg-cobalt-50"
                }`}
              >
                {cat === "All" ? t("resources.allCategories") : cat}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cobalt-900/20 bg-white p-12 text-center space-y-2">
            <FolderOpen className="mx-auto h-10 w-10 text-cobalt-300" />
            <p className="font-display text-lg font-extrabold text-cobalt-950">
              {resources.length === 0 ? t("resources.emptyTitle") : t("resources.noMatchTitle")}
            </p>
            <p className="text-xs text-cobalt-900/65 max-w-md mx-auto">
              {resources.length === 0 ? t("resources.emptyDesc") : t("resources.noMatchDesc")}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-cobalt-50 border border-cobalt-600/20 px-3 py-0.5 text-[11px] font-extrabold text-cobalt-800">
                      {item.category}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sun-100 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-amber-950">
                      <FileText className="h-3 w-3" />
                      {item.file_type}
                      {item.file_size_label ? ` · ${item.file_size_label}` : ""}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-extrabold text-cobalt-950 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-cobalt-900/75">
                    {localizedSummary(item)}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-cobalt-900/10 flex items-center justify-between gap-3">
                  <div className="text-[11px] text-cobalt-900/60 space-y-0.5">
                    <p className="inline-flex items-center gap-1 font-semibold text-teal-700">
                      <Globe2 className="h-3 w-3" />
                      <span>{item.language}</span>
                    </p>
                    <p>
                      {formatDate(item.published_at)} · {item.download_count || 0} downloads
                    </p>
                  </div>
                  <a
                    href={`/api/resources/${item.id}/download`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cobalt-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-cobalt-600 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{t("resources.download")}</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
