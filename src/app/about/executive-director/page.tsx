import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Compass,
  Quote,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { PublicShell, SampleBadge } from "@/components/PublicShell";
import { Reveal } from "@/components/Motion";
import { ExecutiveDirectorQrCard } from "@/components/ExecutiveDirectorQrCard";
import { QrVerifiedBanner } from "@/components/QrVerifiedBanner";
import { ShareBar } from "@/components/ShareBar";
import { getExecutiveDirector, getSettings } from "@/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const ed = await getExecutiveDirector();
  const title = `${ed.designation} — Leadership Profile`;
  const description = `Read the welcome message, leadership philosophy, vision, and biography of ${ed.full_name}, ${ed.designation}.`;
  return {
    title,
    description,
    openGraph: {
      title: `${ed.full_name} — ${ed.designation}`,
      description,
      images: [{ url: "/api/og?type=ed", width: 1200, height: 630, alt: ed.designation }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${ed.full_name} — ${ed.designation}`,
      description,
      images: ["/api/og?type=ed"],
    },
  };
}

export default async function ExecutiveDirectorPage() {
  const [settings, director] = await Promise.all([getSettings(), getExecutiveDirector()]);

  const welcomeParagraphs = director.welcome_message
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <PublicShell settings={settings}>
      <Suspense fallback={null}>
        <QrVerifiedBanner
          code="WRV-ED-0001"
          fullName={director.full_name}
          roleLabel={director.designation}
          status="active"
          locationLabel="WE RISE VOICES · Executive Leadership"
        />
      </Suspense>
      {/* Editorial Leadership Banner */}
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-sun-400/18 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-xs font-bold text-cobalt-200 hover:text-sun-300 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to About WE RISE VOICES</span>
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 items-center">
            {/* Portrait Column */}
            <div className="lg:col-span-4">
              <div className="mx-auto max-w-xs overflow-hidden rounded-[2rem] border-2 border-sun-400/55 bg-cobalt-900/75 shadow-2xl">
                <div className="aspect-[4/5]">
                  {director.photo_url ? (
                    <img
                      src={director.photo_url}
                      alt={`Portrait of ${director.full_name}, ${director.designation}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-b from-cobalt-800/80 to-cobalt-950 p-8 text-center">
                      <div className="flex h-24 w-24 items-center justify-center rounded-full border border-sun-400/40 bg-sun-400/15 text-sun-300">
                        <UserRound className="h-12 w-12" />
                      </div>
                      <p className="text-xs font-semibold leading-relaxed text-cobalt-200/80">
                        Official Executive Director portrait placeholder — upload approved photograph in Admin → Executive Director.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Identity & Quote Column */}
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/40 bg-sun-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Executive Leadership</span>
                </span>
                <SampleBadge show={director.is_placeholder} />
              </div>

              <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl">
                {director.full_name}
              </h1>
              <p className="text-lg sm:text-xl font-bold text-teal-300">{director.designation}</p>

              {director.quote && (
                <blockquote className="mt-4 rounded-3xl glass-dark p-6 border-l-4 border-l-sun-400">
                  <Quote className="h-6 w-6 text-sun-400/70 mb-2" />
                  <p className="font-serif italic text-xl sm:text-2xl leading-snug text-white">
                    &ldquo;{director.quote}&rdquo;
                  </p>
                </blockquote>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Body */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
        {director.is_placeholder && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 p-4 text-xs text-amber-950">
            <ShieldCheck className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Approved Content Notice:</strong> Clearly labelled placeholders are currently shown for unverified personal biography fields. Authorised administrators can upload the approved photograph, full name, biography, background, and achievements anytime in{" "}
              <strong>Admin Dashboard → Executive Director</strong>.
            </p>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Main Editorial Narrative */}
          <div className="lg:col-span-7 space-y-8">
            <Reveal>
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 sm:p-10 shadow-sm space-y-4">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-600">
                  Biography
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-cobalt-950">
                  About the Executive Director
                </h2>
                <p className="whitespace-pre-line text-base leading-relaxed text-cobalt-900/80">
                  {director.biography}
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="rounded-3xl border border-cobalt-900/10 border-t-4 border-t-cobalt-600 bg-white p-7 shadow-sm">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cobalt-50 text-cobalt-700">
                    <Compass className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-extrabold text-cobalt-950">
                    Leadership Philosophy
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-cobalt-900/75">
                    {director.leadership_philosophy}
                  </p>
                </div>

                <div className="rounded-3xl border border-cobalt-900/10 border-t-4 border-t-sun-400 bg-white p-7 shadow-sm">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sun-50 text-sun-600">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-extrabold text-cobalt-950">
                    Vision for WE RISE VOICES
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-cobalt-900/75">
                    {director.vision_for_wrv}
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal>
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 shadow-sm space-y-4">
                <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2.5">
                  <Briefcase className="h-6 w-6 text-cobalt-600" />
                  <span>Professional Background</span>
                </h2>
                <p className="whitespace-pre-line text-base leading-relaxed text-cobalt-900/80">
                  {director.professional_background}
                </p>
              </div>
            </Reveal>

            {director.experience_and_achievements.length > 0 && (
              <Reveal>
                <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 shadow-sm space-y-4">
                  <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2.5">
                    <Award className="h-6 w-6 text-sun-500" />
                    <span>Relevant Experience &amp; Achievements</span>
                  </h2>
                  <ul className="space-y-3">
                    {director.experience_and_achievements.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 rounded-2xl bg-canvas p-4 text-sm text-cobalt-900/80"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cobalt-700 font-mono text-[11px] font-bold text-sun-300">
                          {idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}
          </div>

          {/* Right Column: Full Institutional Welcome Letter */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-[2rem] bg-brand-gradient p-7 sm:p-9 text-white shadow-2xl space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sun-400/40 bg-sun-400/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-sun-300">
                Personal Welcome Message
              </span>
              <h2 className="font-display text-2xl font-extrabold leading-snug">
                {director.welcome_heading}
              </h2>
              <div className="space-y-3.5 text-sm leading-relaxed text-cobalt-100/90">
                {welcomeParagraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === welcomeParagraphs.length - 1
                        ? "font-serif italic text-lg text-sun-300 pt-1"
                        : ""
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>
              <div className="border-t border-white/15 pt-4">
                <p className="font-display text-base font-extrabold text-white">
                  {director.full_name}
                </p>
                <p className="text-xs font-semibold text-teal-300">{director.designation}</p>
              </div>
            </div>

            <ExecutiveDirectorQrCard
              director={{
                full_name: director.full_name,
                designation: director.designation,
                photo_url: director.photo_url,
              }}
            />

            <ShareBar
              title={`${director.full_name} — ${director.designation}`}
              text="Read the personal welcome message and leadership vision of WE RISE VOICES."
              path="/about/executive-director"
            />

            <div className="rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm flex flex-col gap-3">
              <p className="font-display text-base font-extrabold text-cobalt-950">
                Explore WE RISE VOICES
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/presence"
                  className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-cobalt-600"
                >
                  <span>Explore Geographical Map</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/advocates"
                  className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-900/15 px-5 py-2.5 text-xs font-bold text-cobalt-900 hover:bg-sand"
                >
                  <span>Meet Our Advocates</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
