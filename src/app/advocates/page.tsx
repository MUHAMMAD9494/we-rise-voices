import React from "react";
import type { Metadata } from "next";
import { Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { AdvocateDirectoryClient } from "@/components/AdvocateDirectoryClient";
import { getLgaSummaries, getPublicAdvocates, getSettings, getStateSummaries } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Meet Our Advocates",
  description:
    "Explore the WE RISE VOICES Advocate Directory — young leaders advancing responsible, constructive advocacy across Borno State and Nigeria.",
};

export default async function AdvocatesPage({
  searchParams,
}: {
  searchParams: Promise<{ lga?: string; state?: string }>;
}) {
  const sp = await searchParams;
  const [settings, advocates, lgaSummaries, stateSummaries] = await Promise.all([
    getSettings(),
    getPublicAdvocates(),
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
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
            <Users className="h-3.5 w-3.5" />
            <span>Official Directory</span>
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl lg:text-6xl">
            Meet Our Advocates
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-cobalt-100/85">
            Every WE RISE VOICES advocate represents their community with integrity, factual storytelling, and commitment to constructive dialogue.
          </p>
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
