import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Layers, MapPin, ShieldCheck, Target } from "lucide-react";
import { PublicShell, SampleBadge } from "@/components/PublicShell";
import { Stagger, StaggerItem } from "@/components/Motion";
import { getPublicProgrammes, getSettings } from "@/lib/queries";
import { resolveSiteImages } from "@/lib/site-images";
import { PROGRAMME_STATUS_LABELS, type Programme } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Programmes",
  description:
    "Explore WE RISE VOICES advocacy programmes, digital child safety initiatives including LURA, storytelling labs, and youth-led campaigns across Borno State.",
};

const ACCENT_OVERLAY: Record<Programme["accent"], string> = {
  cobalt: "from-cobalt-900/80 via-cobalt-700/30 to-transparent",
  sun: "from-amber-900/80 via-sun-500/25 to-transparent",
  teal: "from-[#041428]/85 via-[#0B6B74]/35 to-transparent",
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
            Structured initiatives equipping young people, families and institutions to advance digital child safety, accurate storytelling, respectful community dialogue, and responsible civic impact.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {programmes.length > 0 ? (
          <Stagger className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {programmes.map((prg) => {
              const isLura = prg.slug === "lura" || Boolean(prg.lura_profile);
              const badgeStatus = prg.status_label?.trim() || PROGRAMME_STATUS_LABELS[prg.status];
              return (
                <StaggerItem key={prg.id}>
                  <article
                    className={cn(
                      "group flex h-full flex-col overflow-hidden rounded-3xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl",
                      isLura
                        ? "border-[#0B6B74]/30 ring-1 ring-[#D4A437]/25"
                        : "border-cobalt-900/10"
                    )}
                  >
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
                      <div className="absolute left-4 top-4 right-4 flex flex-wrap gap-2">
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-[11px] font-bold shadow",
                            isLura
                              ? "bg-[#061F3E]/95 text-[#F4C430] border border-[#D4A437]/40"
                              : "bg-white/95 text-cobalt-900"
                          )}
                        >
                          {badgeStatus}
                        </span>
                        <SampleBadge show={settings.show_sample_badges && prg.is_sample} />
                      </div>
                      {prg.category && (
                        <div className="absolute bottom-3 left-4 right-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-xs px-3 py-1 text-[10px] font-extrabold text-[#061F3E] shadow-sm">
                            <ShieldCheck className="h-3 w-3 text-teal-700 shrink-0" />
                            <span className="truncate">{prg.category}</span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <Link href={`/programmes/${prg.slug}`}>
                        <h2 className="font-display text-2xl font-extrabold text-cobalt-950 group-hover:text-teal-700 transition-colors">
                          {prg.name}
                        </h2>
                      </Link>
                      {prg.tagline && (
                        <p className="mt-1 text-xs font-extrabold tracking-wide text-teal-700">
                          {prg.tagline}
                        </p>
                      )}
                      <p className="mt-3 line-clamp-4 flex-1 text-sm leading-relaxed text-cobalt-900/75">
                        {prg.description}
                      </p>

                      <div className="mt-5 space-y-1.5 border-t border-cobalt-900/8 pt-4 text-xs text-cobalt-900/70">
                        {prg.geographical_focus && (
                          <p className="flex items-start gap-2">
                            <MapPin className="h-3.5 w-3.5 text-[#B47704] shrink-0 mt-0.5" />
                            <span>{prg.geographical_focus}</span>
                          </p>
                        )}
                        {!prg.geographical_focus && prg.target_audience && (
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
                        className={cn(
                          "mt-5 inline-flex items-center justify-between rounded-2xl px-4 py-3 text-xs font-extrabold transition-colors",
                          isLura
                            ? "bg-[#061F3E] text-[#F4C430] hover:bg-[#0B6B74] hover:text-white"
                            : "bg-cobalt-50 text-cobalt-800 group-hover:bg-cobalt-700 group-hover:text-white"
                        )}
                      >
                        <span>{prg.cta_label?.trim() || "Explore Programme"}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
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
