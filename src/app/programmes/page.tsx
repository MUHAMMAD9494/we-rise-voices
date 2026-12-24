import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Layers, Target } from "lucide-react";
import { PublicShell, SampleBadge } from "@/components/PublicShell";
import { Stagger, StaggerItem } from "@/components/Motion";
import { getPublicProgrammes, getSettings } from "@/lib/queries";
import { resolveSiteImages } from "@/lib/site-images";
import { PROGRAMME_STATUS_LABELS, type Programme } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Programmes",
  description:
    "Explore WE RISE VOICES advocacy programmes, storytelling labs, fellowships, and youth-led campaigns across Borno State.",
};

const ACCENT_OVERLAY: Record<Programme["accent"], string> = {
  cobalt: "from-cobalt-900/80 via-cobalt-700/30 to-transparent",
  sun: "from-amber-900/80 via-sun-500/25 to-transparent",
  teal: "from-teal-900/80 via-teal-600/30 to-transparent",
  coral: "from-rose-950/80 via-coral-500/25 to-transparent",
  violet: "from-indigo-950/80 via-indigo-600/30 to-transparent",
};

export default async function ProgrammesPage() {
  const [settings, programmes] = await Promise.all([getSettings(), getPublicProgrammes()]);
  const siteImages = resolveSiteImages(settings);

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
            <Layers className="h-3.5 w-3.5" />
            <span>Programmes & Areas of Work</span>
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold sm:text-5xl lg:text-6xl">
            Our Programmes
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-cobalt-100/85">
            Structured initiatives equipping young people to tell accurate stories, facilitate respectful community dialogue, and collaborate with institutions for social good.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {programmes.length > 0 ? (
          <Stagger className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {programmes.map((prg) => (
              <StaggerItem key={prg.id}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-cobalt-900/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={prg.cover_image || siteImages.default_programme_cover}
                      alt={prg.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      className={cn(
                        "absolute inset-0 bg-gradient-to-t",
                        ACCENT_OVERLAY[prg.accent]
                      )}
                    />
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-cobalt-900 shadow">
                        {PROGRAMME_STATUS_LABELS[prg.status]}
                      </span>
                      <SampleBadge show={settings.show_sample_badges && prg.is_sample} />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <Link href={`/programmes/${prg.slug}`}>
                      <h2 className="font-display text-2xl font-extrabold text-cobalt-950 group-hover:text-cobalt-600 transition-colors">
                        {prg.name}
                      </h2>
                    </Link>
                    {prg.tagline && (
                      <p className="mt-1 text-xs font-bold text-teal-600">{prg.tagline}</p>
                    )}
                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-cobalt-900/75">
                      {prg.description}
                    </p>

                    <div className="mt-5 space-y-1.5 border-t border-cobalt-900/8 pt-4 text-xs text-cobalt-900/65">
                      {prg.target_audience && (
                        <p className="flex items-start gap-2">
                          <Target className="h-3.5 w-3.5 text-sun-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{prg.target_audience}</span>
                        </p>
                      )}
                      <p className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-cobalt-500 shrink-0" />
                        <span>Published {formatDate(prg.published_at)}</span>
                      </p>
                    </div>

                    <Link
                      href={`/programmes/${prg.slug}`}
                      className="mt-5 inline-flex items-center justify-between rounded-2xl bg-cobalt-50 px-4 py-3 text-xs font-bold text-cobalt-800 transition-colors group-hover:bg-cobalt-700 group-hover:text-white"
                    >
                      <span>View Programme Details</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <div className="rounded-3xl border border-dashed border-cobalt-900/20 bg-white p-14 text-center">
            <p className="font-display text-xl font-bold text-cobalt-900">
              No programmes published yet.
            </p>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
