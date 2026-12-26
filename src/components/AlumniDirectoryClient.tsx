"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Filter,
  GraduationCap,
  Languages,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type { PublicAdvocate } from "@/lib/types";
import { EDUCATION_LABELS, LEADERSHIP_LABELS } from "@/lib/types";
import { AdvocateAvatar } from "./AdvocateAvatar";
import { AdvocateQrCard } from "./AdvocateQrCard";
import { SampleBadge } from "./PublicShell";
import { Stagger, StaggerItem } from "./Motion";
import { formatDate } from "@/lib/utils";

interface Props {
  alumni: PublicAdvocate[];
  lgas: { id: string; name: string }[];
  states?: { id: string; name: string }[];
  showSampleBadges: boolean;
}

/**
 * Distinct Archival Navy & Gold Alumni Directory — intentionally styled differently
 * from the active advocates directory to honour graduated/former WE RISE VOICES fellows.
 */
export function AlumniDirectoryClient({
  alumni,
  lgas,
  states = [],
  showSampleBadges,
}: Props) {
  const [search, setSearch] = useState("");
  const [lgaFilter, setLgaFilter] = useState("");
  const [cohortFilter, setCohortFilter] = useState("");
  const [interestFilter, setInterestFilter] = useState("");

  const allCohorts = useMemo(
    () =>
      Array.from(
        new Set(alumni.map((a) => (a.cohort || "").trim()).filter(Boolean))
      ).sort(),
    [alumni]
  );

  const allInterests = useMemo(
    () => Array.from(new Set(alumni.flatMap((a) => a.interests))).sort(),
    [alumni]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alumni.filter((a) => {
      if (lgaFilter && a.lga_id !== lgaFilter) return false;
      if (cohortFilter && (a.cohort || "").trim() !== cohortFilter) return false;
      if (interestFilter && !a.interests.includes(interestFilter)) return false;
      if (q) {
        const hay = `${a.full_name} ${a.position} ${a.cohort || ""} ${a.lga_name} ${a.state} ${a.short_bio} ${a.interests.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [alumni, search, lgaFilter, cohortFilter, interestFilter]);

  const hasFilters = Boolean(search || lgaFilter || cohortFilter || interestFilter);

  if (alumni.length === 0) {
    return (
      <div className="rounded-[2rem] border-2 border-amber-500/25 bg-[#FDFAF3] p-12 sm:p-16 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A2C56] text-amber-300 shadow-lg">
          <Award className="h-7 w-7" />
        </div>
        <h2 className="mt-5 font-display text-2xl sm:text-3xl font-extrabold text-[#0A2C56]">
          WE RISE VOICES Alumni Network
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#0A2C56]/75">
          As advocates complete their active service term and transition into alumni leadership, their distinguished profiles and legacy contributions appear here automatically.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/advocates"
            className="inline-flex items-center gap-2 rounded-full bg-[#0A2C56] px-6 py-3 text-xs sm:text-sm font-extrabold text-amber-300 shadow hover:bg-[#11396e] transition-colors"
          >
            <span>Meet Our Active Advocates</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Archival Gold Search & Filter Ribbon */}
      <div className="rounded-3xl border border-amber-500/25 bg-[#FDFAF3] p-5 sm:p-6 shadow-md">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-700" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search alumni name, cohort, LGA or impact area…"
              aria-label="Search alumni"
              className="w-full rounded-2xl border border-amber-500/25 bg-white py-3 pl-11 pr-4 text-sm text-[#0A2C56] placeholder:text-[#0A2C56]/45 focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={lgaFilter}
              onChange={(e) => setLgaFilter(e.target.value)}
              aria-label="Filter alumni by Local Government Area"
              className="w-full rounded-2xl border border-amber-500/25 bg-white px-3.5 py-3 text-sm font-medium text-[#0A2C56] focus:border-amber-600 focus:outline-none"
            >
              <option value="">All Borno LGAs ({states.length ? "All Locations" : "27"})</option>
              {lgas.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={cohortFilter}
              onChange={(e) => setCohortFilter(e.target.value)}
              aria-label="Filter alumni by cohort"
              className="w-full rounded-2xl border border-amber-500/25 bg-white px-3.5 py-3 text-sm font-medium text-[#0A2C56] focus:border-amber-600 focus:outline-none"
            >
              <option value="">All Cohorts</option>
              {allCohorts.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={interestFilter}
              onChange={(e) => setInterestFilter(e.target.value)}
              aria-label="Filter alumni by interest"
              className="w-full rounded-2xl border border-amber-500/25 bg-white px-3.5 py-3 text-sm font-medium text-[#0A2C56] focus:border-amber-600 focus:outline-none"
            >
              <option value="">All Focus Areas</option>
              {allInterests.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0A2C56]/75">
          <p className="inline-flex items-center gap-1.5 font-semibold">
            <Filter className="h-3.5 w-3.5 text-amber-700" />
            <span>
              Honouring <strong className="text-[#0A2C56]">{filtered.length}</strong> of{" "}
              {alumni.length} verified WE RISE VOICES {alumni.length === 1 ? "Alumnus" : "Alumni"}
            </span>
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setLgaFilter("");
                setCohortFilter("");
                setInterestFilter("");
              }}
              className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 font-bold text-amber-950 hover:bg-amber-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Distinct Alumni Hall of Honour Cards */}
      {filtered.length > 0 ? (
        <Stagger className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((alum) => (
            <StaggerItem key={alum.id}>
              <article className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border-2 border-amber-500/30 bg-[#FDFAF3] shadow-[0_14px_40px_rgba(10,44,86,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-500/60 hover:shadow-[0_22px_55px_rgba(10,44,86,0.16)]">
                {/* Ceremonial Deep Navy + Gold Top Crest Band (visually distinct from Active Advocates) */}
                <div className="relative bg-gradient-to-br from-[#061830] via-[#0A2C56] to-[#123868] px-6 pt-5 pb-12 text-white">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-amber-500/30 via-[#F6B828] to-amber-500/30"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/45 bg-amber-400/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-200">
                      <Award className="h-3 w-3 text-[#F6B828]" />
                      <span>Alumni Fellow</span>
                    </span>
                    <span className="font-mono text-[10px] font-bold tracking-wider text-amber-200/80">
                      {alum.code}
                    </span>
                  </div>

                  {alum.cohort && (
                    <p className="mt-2.5 text-[11px] font-semibold tracking-wide text-amber-300/90">
                      {alum.cohort}
                    </p>
                  )}
                </div>

                {/* Overlapping Gold-Ringed Portrait + QR Trigger */}
                <div className="relative px-6 -mt-10 flex items-end justify-between gap-3">
                  <div className="rounded-3xl p-1 bg-gradient-to-br from-[#F6B828] via-amber-200 to-[#B48A36] shadow-lg">
                    <div className="rounded-[20px] bg-white p-0.5">
                      <AdvocateAvatar name={alum.full_name} photoUrl={alum.photo_url} size="md" />
                    </div>
                  </div>
                  <div className="pb-1">
                    <AdvocateQrCard
                      compact
                      advocate={{
                        slug: alum.slug,
                        code: alum.code,
                        full_name: alum.full_name,
                        position: `${alum.position} (Alumni)`,
                        lga_name: alum.lga_name,
                        state: alum.state,
                        photo_url: alum.photo_url,
                      }}
                    />
                  </div>
                </div>

                {/* Archival Ivory Body */}
                <div className="flex flex-1 flex-col px-6 pt-4 pb-6">
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    <span className="rounded-full border border-amber-600/25 bg-amber-100/70 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-950">
                      Former {LEADERSHIP_LABELS[alum.leadership]}
                    </span>
                    {alum.joined_on && (
                      <span className="rounded-full bg-[#0A2C56]/8 px-2.5 py-0.5 text-[10px] font-bold text-[#0A2C56]/80">
                        Joined {formatDate(alum.joined_on, { month: "short", year: "numeric" })}
                      </span>
                    )}
                    <SampleBadge show={showSampleBadges && alum.is_sample} />
                  </div>

                  <Link href={`/advocates/${alum.slug}`}>
                    <h2 className="font-serif italic text-2xl font-normal tracking-tight text-[#0A2C56] group-hover:text-amber-800 transition-colors">
                      {alum.full_name}
                    </h2>
                  </Link>
                  <p className="mt-0.5 text-xs font-extrabold uppercase tracking-wider text-amber-800">
                    {alum.position}
                  </p>

                  <dl className="mt-4 space-y-1.5 text-xs text-[#0A2C56]/75">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                      <dd>
                        {alum.lga_name}, {alum.state}
                      </dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-3.5 w-3.5 text-[#0A2C56] shrink-0" />
                      <dd>{EDUCATION_LABELS[alum.education_stage]}</dd>
                    </div>
                    {alum.languages.length > 0 && (
                      <div className="flex items-center gap-2">
                        <Languages className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                        <dd className="truncate">{alum.languages.join(", ")}</dd>
                      </div>
                    )}
                  </dl>

                  {alum.short_bio && (
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#0A2C56]/80">
                      {alum.short_bio}
                    </p>
                  )}

                  {alum.contributions.length > 0 && (
                    <div className="mt-4 rounded-2xl border border-amber-500/20 bg-white/80 p-3">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        <span>Legacy Highlight</span>
                      </p>
                      <p className="mt-1 text-xs text-[#0A2C56]/80 line-clamp-2">
                        {alum.contributions[0]}
                      </p>
                    </div>
                  )}

                  {alum.interests.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {alum.interests.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-amber-600/20 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0A2C56]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-5">
                    <Link
                      href={`/advocates/${alum.slug}`}
                      className="inline-flex w-full items-center justify-between rounded-2xl border border-[#0A2C56]/15 bg-[#0A2C56] px-4 py-3 text-xs font-extrabold text-amber-200 transition-colors hover:bg-[#133d73] hover:text-white"
                    >
                      <span>View Alumni Profile &amp; Verification</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <div className="rounded-3xl border border-dashed border-amber-500/35 bg-[#FDFAF3] p-14 text-center">
          <p className="font-display text-xl font-extrabold text-[#0A2C56]">
            No alumni match the selected filters.
          </p>
          <p className="mt-2 text-sm text-[#0A2C56]/65">
            Try clearing your search or choosing another LGA or cohort.
          </p>
        </div>
      )}

      {/* Credential Verification Integrity Footnote */}
      <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/25 bg-amber-50/70 px-5 py-4 text-xs text-[#0A2C56] sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start sm:items-center gap-2.5">
          <ShieldCheck className="h-4 w-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>Lifelong Credential Verification:</strong> Official WE RISE VOICES Alumni ID cards and QR codes remain permanently verifiable as Alumni Fellows on our verification portal.
          </span>
        </p>
        <Link href="/verify" className="shrink-0 font-extrabold text-amber-900 underline">
          Verify Credential →
        </Link>
      </div>
    </div>
  );
}
