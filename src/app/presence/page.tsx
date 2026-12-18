import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Globe2, MapPin, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { BornoMap } from "@/components/BornoMap";
import { Reveal, Stagger, StaggerItem } from "@/components/Motion";
import { getLgaSummaries, getSettings, getStateSummaries } from "@/lib/queries";
import { COVERAGE_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Geographic Presence — Borno State (27 LGAs)",
  description:
    "Explore WE RISE VOICES's interactive 27-LGA Borno State map, local youth representation, and long-term regional vision.",
};

export default async function PresencePage() {
  const [settings, lgas, states] = await Promise.all([
    getSettings(),
    getLgaSummaries(),
    getStateSummaries(),
  ]);

  const activeCount = lgas.filter((l) => l.status === "active").length;
  const developingCount = lgas.filter((l) => l.status === "developing").length;
  const totalAdvocates = lgas.reduce((acc, l) => acc + l.count, 0);

  return (
    <PublicShell settings={settings}>
      {/* Interactive Hero Map Section */}
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
              <Compass className="h-3.5 w-3.5" />
              <span>Our Geographic Presence</span>
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight sm:text-5xl">
              Rooted in Borno State,{" "}
              <span className="font-serif italic font-normal text-gradient-sun">
                built for wider impact.
              </span>
            </h1>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-cobalt-100/85">
              Our initial operational focus is Borno State, Nigeria — engaging young advocates across its 27 Local Government Areas with honesty, care and verified local presence.
            </p>
          </div>

          {/* Live Presence Strip */}
          <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Total Borno LGAs", value: "27", note: "All boundaries mapped" },
              { label: "Active LGAs", value: String(activeCount), note: "Published active coverage" },
              { label: "Developing LGAs", value: String(developingCount), note: "Outreach underway" },
              { label: "Published Advocates", value: String(totalAdvocates), note: "Across Borno State" },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl glass-dark p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-cobalt-200/75">
                  {k.label}
                </p>
                <p className="mt-1 font-display text-3xl font-extrabold text-sun-400">{k.value}</p>
                <p className="text-[11px] text-cobalt-200/70">{k.note}</p>
              </div>
            ))}
          </div>

          <BornoMap lgas={lgas} states={states} showSampleBadges={settings.show_sample_badges} />
        </div>
      </section>

      {/* Complete 27-LGA Alphabetical Index */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-600">
              All 27 Local Government Areas
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-cobalt-950 sm:text-4xl">
              Borno State LGA Directory
            </h2>
          </div>
          <p className="text-xs text-cobalt-900/65 max-w-md">
            Select any LGA to inspect its assigned lead advocate, published community representatives, and related activities.
          </p>
        </Reveal>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {lgas
            .slice()
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((lga) => (
              <Link
                key={lga.id}
                href={`/presence/${lga.id}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-cobalt-900/10 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cobalt-600/35 hover:shadow-md"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-cobalt-600 shrink-0" />
                    <h3 className="truncate font-display text-base font-extrabold text-cobalt-950 group-hover:text-cobalt-600">
                      {lga.official_name}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-cobalt-900/65 truncate">
                    {lga.lead
                      ? `Lead: ${lga.lead.full_name}`
                      : `${lga.count} registered ${lga.count === 1 ? "advocate" : "advocates"}`}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      lga.status === "active"
                        ? "bg-teal-50 text-teal-700 border border-teal-200"
                        : lga.status === "developing"
                        ? "bg-sun-100 text-amber-800 border border-sun-300"
                        : "bg-slate-100 text-slate-600"
                    )}
                  >
                    {COVERAGE_LABELS[lga.status]}
                  </span>
                  <ArrowRight className="h-4 w-4 text-cobalt-400 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
        </div>

        {/* Truthful Scalable Geographic Horizon */}
        <Reveal className="mt-20">
          <div className="rounded-[2rem] border border-cobalt-900/10 bg-white p-8 sm:p-12 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-cobalt-700">
                  <Globe2 className="h-4 w-4 text-teal-600" />
                  <span>Phased Geographic Architecture</span>
                </span>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-cobalt-950">
                  Locally rooted, designed to grow responsibly
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-50 px-3.5 py-1.5 text-xs font-semibold text-cobalt-800">
                <ShieldCheck className="h-4 w-4 text-teal-600" />
                <span>We only report verified active locations</span>
              </span>
            </div>

            <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  phase: "Current Focus",
                  region: "Borno State",
                  status: "Operational",
                  active: true,
                  desc: "Primary community footprint across Borno State's 27 Local Government Areas.",
                },
                {
                  phase: "Future Expansion",
                  region: "North-East Nigeria",
                  status: "Not Yet Active",
                  active: false,
                  desc: "Architecture prepared to extend coverage across neighbouring North-East states once verified.",
                },
                {
                  phase: "Future Expansion",
                  region: "Other Nigerian States",
                  status: "Not Yet Active",
                  active: false,
                  desc: "Long-term national youth advocacy network when institutional capacity and local teams are ready.",
                },
                {
                  phase: "Future Horizon",
                  region: "Regional & Global",
                  status: "Collaborations",
                  active: false,
                  desc: "Cross-border storytelling exchanges, research partnerships, and global youth dialogues.",
                },
              ].map((tier) => (
                <StaggerItem key={tier.region}>
                  <div
                    className={cn(
                      "h-full rounded-2xl border p-5",
                      tier.active
                        ? "border-cobalt-600 bg-cobalt-50/70 shadow-sm"
                        : "border-cobalt-900/10 bg-canvas"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-cobalt-700">
                        {tier.phase}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                          tier.active
                            ? "bg-teal-600 text-white"
                            : "bg-cobalt-900/10 text-cobalt-900/70"
                        )}
                      >
                        {tier.status}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-extrabold text-cobalt-950">
                      {tier.region}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-cobalt-900/75">{tier.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
