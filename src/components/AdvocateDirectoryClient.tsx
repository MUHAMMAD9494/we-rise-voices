"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Filter,
  GraduationCap,
  Languages,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import type { PublicAdvocate } from "@/lib/types";
import { EDUCATION_LABELS, LEADERSHIP_LABELS } from "@/lib/types";
import { AdvocateAvatar } from "./AdvocateAvatar";
import { AdvocateQrCard } from "./AdvocateQrCard";
import { SampleBadge } from "./PublicShell";
import { Stagger, StaggerItem } from "./Motion";

interface Props {
  advocates: PublicAdvocate[];
  lgas: { id: string; name: string }[];
  states?: { id: string; name: string }[];
  initialLga?: string;
  initialState?: string;
  showSampleBadges: boolean;
}

export function AdvocateDirectoryClient({
  advocates,
  lgas,
  states = [],
  initialLga = "",
  initialState = "",
  showSampleBadges,
}: Props) {
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState(initialState);
  const [lgaFilter, setLgaFilter] = useState(initialLga);
  const [eduFilter, setEduFilter] = useState("");
  const [interestFilter, setInterestFilter] = useState("");

  const allInterests = useMemo(
    () => Array.from(new Set(advocates.flatMap((a) => a.interests))).sort(),
    [advocates]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return advocates.filter((a) => {
      if (stateFilter && a.state_id !== stateFilter) return false;
      if (lgaFilter && a.lga_id !== lgaFilter) return false;
      if (eduFilter && a.education_stage !== eduFilter) return false;
      if (interestFilter && !a.interests.includes(interestFilter)) return false;
      if (q) {
        const hay = `${a.full_name} ${a.position} ${a.lga_name} ${a.state} ${a.short_bio} ${a.interests.join(" ")} ${a.languages.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [advocates, search, stateFilter, lgaFilter, eduFilter, interestFilter]);

  const hasFilters = Boolean(search || stateFilter || lgaFilter || eduFilter || interestFilter);

  return (
    <div className="space-y-8">
      {/* Search & Multi-Facet Filter Bar */}
      <div className="rounded-3xl border border-cobalt-900/10 bg-white p-5 sm:p-6 shadow-md">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search advocate name, LGA, bio or advocacy topic…"
              aria-label="Search advocates"
              className="w-full rounded-2xl border border-cobalt-900/15 bg-canvas py-3 pl-11 pr-4 text-sm text-cobalt-950 placeholder:text-cobalt-900/45 focus:border-cobalt-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex gap-2">
            {states.length > 0 && (
              <select
                value={stateFilter}
                onChange={(e) => {
                  setStateFilter(e.target.value);
                  if (e.target.value && e.target.value !== "borno") setLgaFilter("");
                }}
                aria-label="Filter by State"
                className="w-1/2 rounded-2xl border border-cobalt-900/15 bg-canvas px-3 py-3 text-sm font-medium text-cobalt-950 focus:border-cobalt-600 focus:outline-none"
              >
                <option value="">All States</option>
                {states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            <select
              value={lgaFilter}
              onChange={(e) => setLgaFilter(e.target.value)}
              aria-label="Filter by Local Government Area"
              className="flex-1 rounded-2xl border border-cobalt-900/15 bg-canvas px-3 py-3 text-sm font-medium text-cobalt-950 focus:border-cobalt-600 focus:outline-none"
            >
              <option value="">All 27 Borno LGAs</option>
              {lgas.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={eduFilter}
              onChange={(e) => setEduFilter(e.target.value)}
              aria-label="Filter by educational stage"
              className="w-full rounded-2xl border border-cobalt-900/15 bg-canvas px-4 py-3 text-sm font-medium text-cobalt-950 focus:border-cobalt-600 focus:outline-none"
            >
              <option value="">All Education</option>
              {Object.entries(EDUCATION_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={interestFilter}
              onChange={(e) => setInterestFilter(e.target.value)}
              aria-label="Filter by advocacy interest"
              className="w-full rounded-2xl border border-cobalt-900/15 bg-canvas px-4 py-3 text-sm font-medium text-cobalt-950 focus:border-cobalt-600 focus:outline-none"
            >
              <option value="">All Interests</option>
              {allInterests.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-cobalt-900/70">
          <p className="inline-flex items-center gap-1.5 font-semibold">
            <Filter className="h-3.5 w-3.5 text-teal-600" />
            <span>
              Showing <strong className="text-cobalt-950">{filtered.length}</strong> of{" "}
              {advocates.length} published advocates
            </span>
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStateFilter("");
                setLgaFilter("");
                setEduFilter("");
                setInterestFilter("");
              }}
              className="inline-flex items-center gap-1 rounded-full bg-cobalt-50 px-3 py-1 font-bold text-cobalt-700 hover:bg-cobalt-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Safeguarding & Privacy Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-teal-500/20 bg-teal-50/70 px-5 py-4 text-xs text-cobalt-900 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start sm:items-center gap-2.5">
          <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>Safeguarding Commitment:</strong> Profiles are published only with documented consent (including parental/guardian consent for advocates under 18). Private contact details and school locations are never published.
          </span>
        </p>
        <Link href="/legal/safeguarding" className="shrink-0 font-bold text-teal-700 underline">
          Read Policy
        </Link>
      </div>

      {/* Profile Cards Grid */}
      {filtered.length > 0 ? (
        <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((adv) => (
            <StaggerItem key={adv.id}>
              <article className="group flex h-full flex-col rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                <div className="flex items-start justify-between gap-3">
                  <AdvocateAvatar name={adv.full_name} photoUrl={adv.photo_url} size="md" />
                  <div className="flex flex-col items-end gap-1.5">
                    <AdvocateQrCard
                      compact
                      advocate={{
                        slug: adv.slug,
                        code: adv.code,
                        full_name: adv.full_name,
                        position: adv.position,
                        lga_name: adv.lga_name,
                        state: adv.state,
                        photo_url: adv.photo_url,
                      }}
                    />
                    <span className="font-mono text-[10px] font-bold text-cobalt-900/45">
                      {adv.code}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    <span className="rounded-full bg-cobalt-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-cobalt-700">
                      {LEADERSHIP_LABELS[adv.leadership]}
                    </span>
                    <SampleBadge show={showSampleBadges && adv.is_sample} />
                  </div>

                  <Link href={`/advocates/${adv.slug}`}>
                    <h2 className="font-display text-xl font-extrabold text-cobalt-950 group-hover:text-cobalt-600 transition-colors">
                      {adv.full_name}
                    </h2>
                  </Link>
                  <p className="text-xs font-bold text-teal-600">{adv.position}</p>

                  <dl className="mt-3.5 space-y-1.5 text-xs text-cobalt-900/75">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-sun-500 shrink-0" />
                      <dd>
                        {adv.lga_name}, {adv.state}
                      </dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-3.5 w-3.5 text-cobalt-500 shrink-0" />
                      <dd>{EDUCATION_LABELS[adv.education_stage]}</dd>
                    </div>
                    {adv.languages.length > 0 && (
                      <div className="flex items-center gap-2">
                        <Languages className="h-3.5 w-3.5 text-teal-500 shrink-0" />
                        <dd className="truncate">{adv.languages.join(", ")}</dd>
                      </div>
                    )}
                  </dl>

                  <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-cobalt-900/75">
                    {adv.short_bio}
                  </p>

                  {adv.interests.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {adv.interests.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-cobalt-900/10 bg-canvas px-2.5 py-0.5 text-[11px] font-semibold text-cobalt-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  href={`/advocates/${adv.slug}`}
                  className="mt-6 inline-flex items-center justify-between rounded-2xl bg-canvas px-4 py-3 text-xs font-bold text-cobalt-800 transition-colors group-hover:bg-cobalt-700 group-hover:text-white"
                >
                  <span>Read Full Biography & QR</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <div className="rounded-3xl border border-dashed border-cobalt-900/20 bg-white p-14 text-center">
          <p className="font-display text-xl font-extrabold text-cobalt-950">
            No advocates match the selected filters.
          </p>
          <p className="mt-2 text-sm text-cobalt-900/65">
            Try clearing your search or choosing another Local Government Area.
          </p>
        </div>
      )}
    </div>
  );
}
