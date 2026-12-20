"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Users } from "lucide-react";
import type { PublicEvent } from "@/lib/queries";
import { EVENT_STATUS_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

export function EventsExplorerClient({ events }: { events: PublicEvent[] }) {
  const { locale, t } = useI18n();
  const [tab, setTab] = useState<"all" | "upcoming" | "past">("all");
  const [category, setCategory] = useState("");

  const localizedSummary = (ev: PublicEvent) => {
    if (locale === "ha" && ev.summary_ha?.trim()) return ev.summary_ha;
    if (locale === "kr" && ev.summary_kr?.trim()) return ev.summary_kr;
    return ev.summary;
  };

  const categories = useMemo(
    () => Array.from(new Set(events.map((e) => e.category))).sort(),
    [events]
  );

  const filtered = useMemo(() => {
    const now = Date.now();
    return events.filter((ev) => {
      if (category && ev.category !== category) return false;
      const isPast = ev.status === "completed" || new Date(ev.start_date).getTime() < now - 86400000;
      if (tab === "upcoming" && (isPast || ev.status === "cancelled")) return false;
      if (tab === "past" && !isPast) return false;
      return true;
    });
  }, [events, tab, category]);

  if (events.length === 0) {
    return (
      <div className="rounded-3xl border border-cobalt-900/10 bg-white p-10 text-center shadow-sm space-y-4">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-cobalt-50 text-cobalt-700">
          <Calendar className="h-7 w-7" />
        </span>
        <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
          {t("events.emptyTitle")}
        </h2>
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-cobalt-900/70">
          {t("events.emptyDesc")}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/join"
            className="rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-extrabold text-white hover:bg-cobalt-600"
          >
            {t("nav.join")}
          </Link>
          <Link
            href="/contact"
            className="rounded-full border border-cobalt-900/15 px-6 py-2.5 text-xs font-bold text-cobalt-800 hover:bg-canvas"
          >
            Partner on an Event
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full border border-cobalt-900/12 bg-white p-1 shadow-sm">
          {(
            [
              ["all", t("events.all")],
              ["upcoming", t("events.upcoming")],
              ["past", t("events.past")],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                tab === id ? "bg-cobalt-700 text-white" : "text-cobalt-900/70 hover:text-cobalt-950"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {categories.length > 1 && (
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter events by category"
            className="rounded-full border border-cobalt-900/15 bg-white px-4 py-2 text-xs font-bold text-cobalt-900"
          >
            <option value="">{t("events.allCategories")}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 text-center text-sm text-cobalt-900/65">
          No events match this filter yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ev) => (
            <Link
              key={ev.id}
              href={`/events/${ev.slug}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-cobalt-900/10 bg-white shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all"
            >
              <div className="relative h-44 bg-hero-mesh overflow-hidden">
                {ev.cover_image ? (
                  <img
                    src={ev.cover_image}
                    alt={ev.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-brand-gradient text-sun-300/70">
                    <Calendar className="h-12 w-12" />
                  </div>
                )}
                <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-white/95 px-3 py-0.5 text-[10px] font-extrabold text-cobalt-950">
                    {ev.category}
                  </span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-[10px] font-extrabold ${
                      ev.status === "upcoming" || ev.status === "ongoing"
                        ? "bg-teal-600 text-white"
                        : ev.status === "completed"
                        ? "bg-cobalt-900/85 text-sun-300"
                        : "bg-coral-600 text-white"
                    }`}
                  >
                    {EVENT_STATUS_LABELS[ev.status]}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatDate(ev.start_date)}</span>
                </p>
                <h2 className="mt-2 font-display text-lg font-extrabold text-cobalt-950 group-hover:text-cobalt-700">
                  {ev.title}
                </h2>
                <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-cobalt-900/70">
                  {localizedSummary(ev)}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-cobalt-900/10 pt-3 text-[11px] text-cobalt-900/65">
                  <span className="inline-flex items-center gap-1 truncate max-w-[65%]">
                    <MapPin className="h-3.5 w-3.5 text-sun-500 shrink-0" />
                    <span className="truncate">{ev.location_label}</span>
                  </span>
                  {ev.attendance_count !== null ? (
                    <span className="inline-flex items-center gap-1 font-bold text-cobalt-800">
                      <Users className="h-3.5 w-3.5 text-teal-600" />
                      {ev.attendance_count} attended
                    </span>
                  ) : ev.rsvp_count > 0 ? (
                    <span className="inline-flex items-center gap-1 font-bold text-cobalt-800">
                      <Users className="h-3.5 w-3.5 text-teal-600" />
                      {ev.rsvp_count} registered
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-bold text-cobalt-700">
                      Details <ArrowRight className="h-3 w-3" />
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
