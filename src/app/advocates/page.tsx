import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Award, ShieldCheck, UserPlus, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { AdvocateDirectoryClient } from "@/components/AdvocateDirectoryClient";
import {
  getLgaSummaries,
  getPublicActiveAdvocates,
  getPublicAlumni,
  getSettings,
  getStateSummaries,
} from "@/lib/queries";

export const metadata: Metadata = {
  title: "Meet Our Advocates",
  description:
    "Explore the WE RISE VOICES Active Advocate Directory — young leaders currently advancing responsible, constructive advocacy across Borno State and Nigeria.",
};

export default async function AdvocatesPage({
  searchParams,
}: {
  searchParams: Promise<{ lga?: string; state?: string }>;
}) {
  const sp = await searchParams;
  const [settings, advocates, alumni, lgaSummaries, stateSummaries] = await Promise.all([
    getSettings(),
    getPublicActiveAdvocates(),
    getPublicAlumni(),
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
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
              <Users className="h-3.5 w-3.5" />
              <span>Active Directory</span>
            </span>

            {/* Clean Directory Switcher: Active vs Dedicated Alumni Section */}
            <div className="inline-flex rounded-full border border-white/15 bg-white/10 p-1 text-xs font-bold backdrop-blur-md">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-400 px-4 py-1.5 text-cobalt-950 shadow">
                <Users className="h-3.5 w-3.5" />
                <span>Active Advocates ({advocates.length})</span>
              </span>
              <Link
                href="/alumni"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-cobalt-100 hover:text-sun-300 transition-colors"
              >
                <Award className="h-3.5 w-3.5 text-sun-300" />
                <span>Alumni Network ({alumni.length})</span>
              </Link>
            </div>
          </div>

          <h1 className="mt-5 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl lg:text-6xl">
            Meet Our Advocates
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-cobalt-100/85">
            Every active WE RISE VOICES advocate represents their community with integrity, factual storytelling, and commitment to constructive dialogue.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/join"
              className="inline-flex items-center gap-2 rounded-full bg-sun-400 px-6 py-2.5 text-xs sm:text-sm font-extrabold text-cobalt-950 shadow hover:bg-sun-300 transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              <span>Become an Advocate</span>
            </Link>
            <Link
              href="/alumni"
              className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-amber-400/15 px-5 py-2.5 text-xs sm:text-sm font-bold text-amber-200 hover:bg-amber-400/25 transition-colors"
            >
              <Award className="h-4 w-4 text-sun-300" />
              <span>Visit Alumni Network ({alumni.length})</span>
            </Link>
            <Link
              href="/verify"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/20 transition-colors"
            >
              <ShieldCheck className="h-4 w-4 text-teal-300" />
              <span>Verify an ID Card</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <AdvocateDirectoryClient
          advocates={advocates}
          lgas={lgaOptions}
          states={stateOptions}
          initialLga={sp.lga ?? ""}
          initialState={sp.state ?? ""}
          showSampleBadges={settings.show_sample_badges}
        />
      </section>
    </PublicShell>
  );
}
