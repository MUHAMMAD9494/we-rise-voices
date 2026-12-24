"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, ExternalLink, Film, Globe, MapPin, Play, Search, X } from "lucide-react";
import type { MediaItem } from "@/lib/types";
import { VideoEmbedPlayer } from "./VideoEmbedPlayer";
import { SampleBadge } from "./PublicShell";
import { ShareBar } from "./ShareBar";
import { PLATFORM_LABELS } from "@/lib/embeds";
import { useI18n } from "@/lib/i18n";
import { cn, formatDate } from "@/lib/utils";

interface Props {
  items: MediaItem[];
  categories: string[];
  lgaNames: Record<string, string>;
  programmeNames: Record<string, { name: string; slug: string }>;
  initialSlug?: string;
  showSampleBadges: boolean;
  fallbackThumb?: string;
}

export function MediaCentreClient({
  items,
  categories,
  lgaNames,
  programmeNames,
  initialSlug,
  showSampleBadges,
  fallbackThumb = "/images/studio.jpg",
}: Props) {
  const { locale } = useI18n();
  const localizedDesc = (m: MediaItem) => {
    if (locale === "ha" && m.summary_ha?.trim()) return m.summary_ha;
    if (locale === "kr" && m.summary_kr?.trim()) return m.summary_kr;
    return m.description;
  };
  const initialSelected =
    (initialSlug ? items.find((i) => i.slug === initialSlug) : null) ??
    items.find((i) => i.featured) ??
    items[0] ??
    null;

  const [active, setActive] = useState<MediaItem | null>(initialSelected);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [language, setLanguage] = useState("all");
  const [format, setFormat] = useState<"all" | "long" | "short">("all");

  const languages = useMemo(
    () => Array.from(new Set(items.map((i) => i.language).filter(Boolean))).sort(),
    [items]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((m) => {
      if (category !== "all" && m.category !== category) return false;
      if (language !== "all" && m.language !== language) return false;
      if (format !== "all" && m.format !== format) return false;
      if (q) {
        const hay = `${m.title} ${m.description} ${m.category} ${m.language} ${m.lga_id ? lgaNames[m.lga_id] ?? "" : ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, search, category, language, format, lgaNames]);

  return (
    <div className="space-y-12">
      {/* Featured Cinema Player */}
      {active && (
        <div className="rounded-[2rem] border border-cobalt-900/12 bg-cobalt-950 p-5 sm:p-8 text-white shadow-2xl">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7">
              <VideoEmbedPlayer key={active.id} item={active} fallbackThumb={fallbackThumb} />
            </div>
            <div className="lg:col-span-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-sun-400 px-3 py-1 text-[11px] font-extrabold text-cobalt-950">
                  {active.category}
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-cobalt-100">
                  {active.format === "short" ? "Short-form" : "Full-length"} · {PLATFORM_LABELS[active.platform]}
                </span>
                <SampleBadge show={showSampleBadges && active.is_sample} />
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                {active.title}
              </h2>
              <p className="text-sm leading-relaxed text-cobalt-100/85">{localizedDesc(active)}</p>

              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs text-cobalt-200/80">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-teal-400" />
                  {active.language}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-sun-400" />
                  {formatDate(active.published_at)}
                </span>
                {active.lga_id && (
                  <Link
                    href={`/presence/${active.lga_id}`}
                    className="inline-flex items-center gap-1.5 text-sun-300 hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {lgaNames[active.lga_id] ?? active.lga_id}
                  </Link>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-3">
                {active.programme_id && programmeNames[active.programme_id] && (
                  <Link
                    href={`/programmes/${programmeNames[active.programme_id].slug}`}
                    className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
                  >
                    Programme: {programmeNames[active.programme_id].name}
                  </Link>
                )}
                {active.video_url && (
                  <a
                    href={active.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-sun-400 px-4 py-2 text-xs font-extrabold text-cobalt-950 hover:bg-sun-300"
                  >
                    <span>Open Original Video</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <div className="pt-2">
                <ShareBar
                  title={active.title}
                  text={localizedDesc(active).slice(0, 120)}
                  path={`/media?item=${active.slug}`}
                  variant="dark"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search & Category Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer",
              category === "all"
                ? "bg-cobalt-700 text-white shadow"
                : "bg-white border border-cobalt-900/12 text-cobalt-900 hover:bg-cobalt-50"
            )}
          >
            All Categories ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer",
                category === cat
                  ? "bg-cobalt-700 text-white shadow"
                  : "bg-white border border-cobalt-900/12 text-cobalt-900 hover:bg-cobalt-50"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-12 rounded-2xl border border-cobalt-900/10 bg-white p-4 shadow-sm">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos, stories, campaigns, LGAs…"
              aria-label="Search media archive"
              className="w-full rounded-xl border border-cobalt-900/15 bg-canvas py-2.5 pl-10 pr-4 text-sm text-cobalt-950 focus:border-cobalt-600 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Filter by language"
              className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-sm text-cobalt-950 focus:border-cobalt-600 focus:outline-none"
            >
              <option value="all">All Languages</option>
              {languages.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3 flex gap-2">
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as "all" | "long" | "short")}
              aria-label="Filter by video format"
              className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-sm text-cobalt-950 focus:border-cobalt-600 focus:outline-none"
            >
              <option value="all">All Formats</option>
              <option value="long">Long-form</option>
              <option value="short">Short-form / Reels</option>
            </select>
            {(search || category !== "all" || language !== "all" || format !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setLanguage("all");
                  setFormat("all");
                }}
                aria-label="Reset media filters"
                className="rounded-xl border border-cobalt-900/15 px-3 text-cobalt-700 hover:bg-cobalt-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Media Grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isSelected = active?.id === item.id;
            return (
              <article
                key={item.id}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-3xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
                  isSelected ? "border-cobalt-600 ring-2 ring-cobalt-600/20" : "border-cobalt-900/10"
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActive(item);
                    window.scrollTo({ top: 140, behavior: "smooth" });
                  }}
                  className="relative h-52 w-full overflow-hidden bg-cobalt-950 text-left cursor-pointer"
                >
                  <img
                    src={item.thumbnail_url || fallbackThumb}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-cobalt-950/80 via-cobalt-950/20 to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-cobalt-900">
                      {item.category}
                    </span>
                    <span className="rounded-full bg-cobalt-950/75 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                      {PLATFORM_LABELS[item.platform]}
                    </span>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sun-400 text-cobalt-950 shadow-xl transition-transform duration-300 group-hover:scale-110">
                      <Play className="h-6 w-6 fill-cobalt-950 ml-0.5" />
                    </span>
                  </div>
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-cobalt-900/60">
                    <span>
                      {item.language} · {formatDate(item.published_at)}
                    </span>
                    <SampleBadge show={showSampleBadges && item.is_sample} />
                  </div>
                  <h3 className="mt-2 font-display text-lg font-extrabold text-cobalt-950 group-hover:text-cobalt-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-cobalt-900/75">
                    {item.description}
                  </p>
                  {item.lga_id && (
                    <p className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-teal-600">
                      <MapPin className="h-3.5 w-3.5" />
                      {lgaNames[item.lga_id] ?? item.lga_id}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-cobalt-900/20 bg-white p-14 text-center">
          <Film className="mx-auto h-10 w-10 text-cobalt-400" />
          <p className="mt-3 font-display text-xl font-bold text-cobalt-950">
            No media items match your filter.
          </p>
        </div>
      )}
    </div>
  );
}
