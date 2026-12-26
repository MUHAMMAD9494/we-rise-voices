import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Award, ShieldCheck, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { AlumniDirectoryClient } from "@/components/AlumniDirectoryClient";
import {
  getLgaSummaries,
  getPublicActiveAdvocates,
  getPublicAlumni,
  getSettings,
  getStateSummaries,
} from "@/lib/queries";

export const metadata: Metadata = {
  title: "Alumni Network — Former WE RISE VOICES Advocates",
  description:
    "Celebrating the WE RISE VOICES Alumni Network — former youth advocates who shaped responsible civic leadership across Borno State and continue driving impact.",
};

export default async function AlumniPage() {
  const [settings, alumni, activeAdvocates, lgaSummaries, stateSummaries] = await Promise.all([
    getSettings(),
    getPublicAlumni(),
    getPublicActiveAdvocates(),
    getLgaSummaries(),
    getStateSummaries(),
  ]);

  const lgaOptions = lgaSummaries
    .map((l) => ({ id: l.id, name: l.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const stateOptions = stateSummaries
    .map((s) => ({ id: s.id, name: s.name }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <PublicShell settings={settings}>
      {/* Distinct Ceremonial Midnight Navy & Heritage Gold Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#051226] via-[#0A2C56] to-[#132E52] text-white py-16 sm:py-24 border-b-4 border-[#F6B828]">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-10 h-80 w-80 rounded-full bg-[#F6B828]/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-20" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F6B828]/45 bg-[#F6B828]/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-[#FCD34D]">
              <Award className="h-3.5 w-3.5 text-[#F6B828]" />
              <span>Hall of Heritage · Alumni Network</span>
            </span>

            {/* Clean Directory Switcher: Active vs Alumni */}
            <div className="inline-flex rounded-full border border-white/15 bg-white/10 p-1 text-xs font-bold backdrop-blur-md">
              <Link
                href="/advocates"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-cobalt-100 hover:text-white transition-colors"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Active Advocates ({activeAdvocates.length})</span>
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6B828] px-4 py-1.5 text-[#0A2C56] shadow">
                <Award className="h-3.5 w-3.5" />
                <span>Alumni ({alumni.length})</span>
              </span>
            </div>
          </div>

          <h1 className="mt-6 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl lg:text-6xl">
            Our Alumni{" "}
            <span className="font-serif italic font-normal normal-case text-[#F6B828]">
              Network
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-amber-50/85">
            Honouring the voices who built our foundation. WE RISE VOICES Alumni are distinguished former advocates who have completed their active tenure and continue advancing mentorship, accountability, and positive social change across Borno State and beyond.
          </p>

          <div className="mt-8 grid max-w-2xl grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#F6B828]/30 bg-white/[0.06] px-4 py-3 backdrop-blur-sm">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200/80">
                Verified Alumni
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-[#F6B828]">
                {alumni.length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 backdrop-blur-sm">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cobalt-200/80">
                Active Advocates
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-white">
                {activeAdvocates.length}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 backdrop-blur-sm flex items-center">
              <Link
                href="/verify"
                className="inline-flex items-center gap-2 text-xs font-extrabold text-[#FCD34D] hover:text-white transition-colors"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Verify Alumni ID Card →</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <AlumniDirectoryClient
          alumni={alumni}
          lgas={lgaOptions}
          states={stateOptions}
          showSampleBadges={settings.show_sample_badges}
        />
      </section>
    </PublicShell>
  );
}
