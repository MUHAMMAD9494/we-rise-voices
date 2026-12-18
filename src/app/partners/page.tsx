import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Building2, Handshake, History, ShieldCheck } from "lucide-react";
import { PublicShell, SampleBadge } from "@/components/PublicShell";
import { Reveal, Stagger, StaggerItem } from "@/components/Motion";
import { getPublicPartners, getSettings, type PublicPartner } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Partners",
  description:
    "Explore WE RISE VOICES's current partners, previous partners, and institutional collaborations built on transparency and shared impact.",
};

function PartnerGrid({
  items,
  emptyNote,
  showSamples,
}: {
  items: PublicPartner[];
  emptyNote: string;
  showSamples: boolean;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-cobalt-900/20 bg-white p-10 text-center text-sm text-cobalt-900/65">
        {emptyNote}
      </div>
    );
  }

  return (
    <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => (
        <StaggerItem key={p.id}>
          <article className="group flex h-full flex-col rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-cobalt-600/30 hover:shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-cobalt-900/10 bg-canvas p-2 transition-transform duration-300 group-hover:scale-105">
                {p.logo_url ? (
                  <img
                    src={p.logo_url}
                    alt={`${p.name} logo`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Building2 className="h-6 w-6 text-cobalt-600" />
                )}
              </div>
              <SampleBadge show={showSamples && p.is_sample} />
            </div>

            <div className="mt-4 flex-1">
              {p.partnership_type && (
                <p className="text-[11px] font-bold uppercase tracking-wider text-teal-600">
                  {p.partnership_type}
                </p>
              )}
              <h3 className="mt-1 font-display text-xl font-extrabold text-cobalt-950">
                {p.name}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-cobalt-900/75">{p.description}</p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-cobalt-900/8 pt-4 text-xs text-cobalt-900/60">
              <span>
                {p.period_start
                  ? `${formatDate(p.period_start, { month: "short", year: "numeric" })} — ${
                      p.period_end
                        ? formatDate(p.period_end, { month: "short", year: "numeric" })
                        : "Present"
                    }`
                  : "Verified record"}
              </span>
              {p.website_url && (
                <a
                  href={p.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-cobalt-700 hover:text-teal-600"
                >
                  <span>Website</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </article>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export default async function PartnersPage() {
  const [settings, partners] = await Promise.all([getSettings(), getPublicPartners()]);

  const current = partners.filter((p) => p.relationship === "current");
  const previous = partners.filter((p) => p.relationship === "previous");
  const institutional = partners.filter((p) => p.relationship === "institutional");

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
            <Handshake className="h-3.5 w-3.5" />
            <span>Partnerships & Collaborations</span>
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl lg:text-6xl">
            Our Partners
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-cobalt-100/85">
            Transparent recognition of organisations collaborating with or supporting WE RISE VOICES. Partner names and logos are published strictly with verified permission.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-16">
        {/* Integrity Notice */}
        <div className="flex items-start gap-3 rounded-2xl border border-cobalt-600/20 bg-cobalt-50/70 p-4 text-xs text-cobalt-900">
          <ShieldCheck className="h-5 w-5 text-cobalt-700 shrink-0 mt-0.5" />
          <p>
            <strong>Partnership Integrity:</strong> WE RISE VOICES never invents partners, implies unverified endorsement, or displays any organisation&apos;s logo without explicit approval. Sample entries are clearly labelled and removable in the administration dashboard.
          </p>
        </div>

        {/* 1. Current Partners */}
        <div className="space-y-6">
          <Reveal>
            <h2 className="font-display text-3xl font-extrabold text-cobalt-950 flex items-center gap-2.5">
              <Handshake className="h-7 w-7 text-cobalt-600" />
              <span>Current Partners</span>
            </h2>
            <p className="mt-1 text-sm text-cobalt-900/70">
              Organisations currently collaborating with or supporting WE RISE VOICES.
            </p>
          </Reveal>
          <PartnerGrid
            items={current}
            emptyNote="Verified current partners will appear here once published."
            showSamples={settings.show_sample_badges}
          />
        </div>

        {/* 2. Previous Partners */}
        <div className="space-y-6">
          <Reveal>
            <h2 className="font-display text-3xl font-extrabold text-cobalt-950 flex items-center gap-2.5">
              <History className="h-7 w-7 text-sun-500" />
              <span>Previous Partners</span>
            </h2>
            <p className="mt-1 text-sm text-cobalt-900/70">
              Organisations that have previously collaborated with or supported the platform.
            </p>
          </Reveal>
          <PartnerGrid
            items={previous}
            emptyNote="Verified previous partnerships will be archived here."
            showSamples={settings.show_sample_badges}
          />
        </div>

        {/* 3. Institutional Collaborations */}
        <div className="space-y-6">
          <Reveal>
            <h2 className="font-display text-3xl font-extrabold text-cobalt-950 flex items-center gap-2.5">
              <Building2 className="h-7 w-7 text-teal-600" />
              <span>Institutional Collaborations</span>
            </h2>
            <p className="mt-1 text-sm text-cobalt-900/70">
              Organisations participating in consultations, technical engagements, capacity-building, and institutional cooperation.
            </p>
          </Reveal>
          <PartnerGrid
            items={institutional}
            emptyNote="Institutional collaborations will appear here once approved for publication."
            showSamples={settings.show_sample_badges}
          />
        </div>

        {/* Interested in Partnering With Us? */}
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-gradient p-8 sm:p-12 text-white shadow-2xl">
            <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-20" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-sun-300">
                  Institutional Collaboration
                </span>
                <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
                  Interested in Partnering With Us?
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-cobalt-100/85">
                  Whether you represent a government institution, international development agency, university, civil society organisation, or media house, we welcome transparent, values-aligned partnerships.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/contact?type=partnership"
                  className="inline-flex items-center gap-2 rounded-full bg-sun-400 px-7 py-4 text-sm font-extrabold text-cobalt-950 shadow-xl hover:bg-sun-300 transition-colors"
                >
                  <span>Start a Partnership Enquiry</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/support"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-4 text-sm font-bold text-white hover:bg-white/20 transition-colors"
                >
                  <span>Ways to Support</span>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
