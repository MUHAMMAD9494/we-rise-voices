"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Compass,
  Film,
  GraduationCap,
  Handshake,
  Heart,
  MapPin,
  Megaphone,
  Play,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import type {
  MediaItem,
  Programme,
  PublicAdvocate,
  SiteSettings,
} from "@/lib/types";
import { EDUCATION_LABELS, PROGRAMME_STATUS_LABELS } from "@/lib/types";
import type { LgaSummary, PublicPartner, ResolvedStat, StateSummary } from "@/lib/queries";
import type { ExecutiveDirectorProfile } from "@/lib/types";
import { ExecutiveDirectorModal, triggerExecutiveDirectorWelcome } from "./ExecutiveDirectorModal";
import { AnimatedCounter, Reveal, Stagger, StaggerItem } from "./Motion";
import { MbgLogo, WeRiseVoicesLogo } from "./BrandLogos";
import { BornoMap } from "./BornoMap";
import { VideoEmbedPlayer } from "./VideoEmbedPlayer";
import { AdvocateAvatar } from "./AdvocateAvatar";
import { AdvocateQrCard } from "./AdvocateQrCard";
import { SampleBadge } from "./PublicShell";
import { WhatsAppChannelBanner } from "./WhatsAppChannelBanner";
import { getEmbed } from "@/lib/embeds";
import { resolveSiteImages } from "@/lib/site-images";
import { cn, formatDate } from "@/lib/utils";

interface HomeClientProps {
  settings: SiteSettings;
  executiveDirector: ExecutiveDirectorProfile;
  stats: ResolvedStat[];
  lgas: LgaSummary[];
  states: StateSummary[];
  advocates: PublicAdvocate[];
  alumni?: PublicAdvocate[];
  media: MediaItem[];
  programmes: Programme[];
  partners: PublicPartner[];
}

const ACCENT_RING: Record<Programme["accent"], string> = {
  cobalt: "from-cobalt-600 to-cobalt-800",
  sun: "from-sun-500 to-coral-500",
  teal: "from-teal-500 to-cobalt-700",
  coral: "from-coral-500 to-cobalt-800",
  violet: "from-indigo-600 to-cobalt-800",
};

export function HomeClient({
  settings,
  executiveDirector,
  stats,
  lgas,
  states,
  advocates,
  alumni = [],
  media,
  programmes,
  partners,
}: HomeClientProps) {
  const reduced = useReducedMotion();
  const siteImages = resolveSiteImages(settings);
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 700], [0, reduced ? 0 : 90]);

  const initialVideo = media.find((m) => m.featured) ?? media[0] ?? null;
  const [activeMedia, setActiveMedia] = useState<MediaItem | null>(initialVideo);

  const featuredAdvocates = advocates.slice(0, 4);
  const bgVideo = settings.hero.background_video_url
    ? getEmbed(settings.hero.background_video_url, { autoplay: true, muted: true, loop: true })
    : null;

  return (
    <div className="overflow-x-clip">
      <ExecutiveDirectorModal director={executiveDirector} />
      {/* =====================================================================
          A. HERO SECTION — Cinematic, Youthful, Internationally Competitive
      ===================================================================== */}
      <section className="relative min-h-[92vh] flex items-center bg-hero-mesh text-white overflow-hidden pt-28 pb-24 sm:pt-32 sm:pb-32">
        {/* Background photography / optional video with parallax */}
        <motion.div
          style={{ y: heroBgY }}
          aria-hidden
          className="pointer-events-none absolute inset-0"
        >
          {bgVideo?.embedUrl ? (
            <iframe
              src={bgVideo.embedUrl}
              title="WE RISE VOICES background presentation"
              className="h-full w-full scale-125 object-cover opacity-40"
              allow="autoplay; encrypted-media"
            />
          ) : (
            <img
              src={siteImages.hero_background}
              alt=""
              className="h-full w-full object-cover object-[70%_center] opacity-60"
            />
          )}
          {/* Editorial atmospheric wash keeping left copy ultra-legible while revealing the advocates on right */}
          <div className="absolute inset-0 bg-gradient-to-r from-cobalt-950 via-cobalt-950/88 to-cobalt-950/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-cobalt-950 via-transparent to-cobalt-950/55" />
        </motion.div>

        {/* Tasteful floating sunlit ambient orbs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-1/4 h-96 w-96 rounded-full bg-sun-400/18 blur-3xl animate-float-slow"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-12 left-12 h-72 w-72 rounded-full bg-teal-500/20 blur-3xl animate-float-slow"
          style={{ animationDelay: "2.5s" }}
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-7">
              {/* Official Logo + Eyebrow */}
              <motion.div
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="flex flex-wrap items-center gap-3"
              >
                <div className="inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.08] px-4 py-2.5 backdrop-blur-xl shadow-lg">
                  <WeRiseVoicesLogo variant="dark" size="sm" />
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-sun-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{settings.hero.eyebrow}</span>
                </span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-[4.25rem]"
              >
                {settings.hero.headline}{" "}
                <span className="font-serif italic font-normal text-gradient-sun block sm:inline">
                  {settings.hero.headline_accent}
                </span>
              </motion.h1>

              {/* Supporting Statement */}
              <motion.p
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-2xl text-base leading-relaxed text-cobalt-100/90 sm:text-lg"
              >
                {settings.hero.description}
              </motion.p>

              {/* Dual Prominent CTAs */}
              <motion.div
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-wrap items-center gap-3.5 pt-1"
              >
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-sun-400 px-7 py-4 text-sm font-extrabold text-cobalt-950 shadow-[0_14px_35px_rgba(244,196,48,0.4)] transition-all hover:-translate-y-0.5 hover:bg-sun-300 active:translate-y-0"
                >
                  <span>{settings.hero.primary_cta_label || "Discover Our Work"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/advocates"
                  className="group inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-7 py-4 text-sm font-bold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-sun-400/60 hover:bg-white/18"
                >
                  <Users className="h-4 w-4 text-sun-300" />
                  <span>{settings.hero.secondary_cta_label || "Meet Our Advocates"}</span>
                </Link>
              </motion.div>

              {/* Institutional stewardship strip */}
              <motion.div
                initial={false}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="pt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-cobalt-200/80"
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-teal-400" />
                  <span>Philosophy: <strong className="text-white">{settings.philosophy.title}</strong></span>
                </span>
                <span className="hidden sm:inline text-white/20">|</span>
                <span className="inline-flex items-center gap-2.5">
                  <span className="text-cobalt-200/70">Supported by</span>
                  <MbgLogo variant="dark" size="sm" className="h-6 opacity-90" />
                </span>
                <span className="hidden sm:inline text-white/20">|</span>
                <button
                  type="button"
                  onClick={() => triggerExecutiveDirectorWelcome()}
                  className="inline-flex items-center gap-1.5 font-bold text-sun-300 hover:text-sun-200 underline underline-offset-4 cursor-pointer"
                >
                  <span>Director&apos;s Welcome</span>
                </button>
              </motion.div>
            </div>

            {/* Right-side floating glass story card */}
            <motion.div
              initial={reduced ? undefined : { opacity: 0, scale: 0.95, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 hidden lg:flex flex-col items-end gap-4"
            >
              <a
                href="#borno-map"
                className="group w-80 rounded-3xl glass-dark p-5 shadow-2xl transition-transform hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 text-[11px] font-bold text-teal-200">
                    <MapPin className="h-3.5 w-3.5" />
                    Borno State Coverage
                  </span>
                  <ArrowRight className="h-4 w-4 text-sun-400 transition-transform group-hover:translate-x-1" />
                </div>
                <p className="mt-3 font-display text-2xl font-extrabold text-white">
                  27 Local Government Areas
                </p>
                <p className="mt-1 text-xs leading-relaxed text-cobalt-100/80">
                  Explore our interactive geographical footprint and meet youth advocates representing their communities.
                </p>
              </a>

              <Link
                href="/media"
                className="group w-72 rounded-3xl border border-sun-400/30 bg-cobalt-950/75 p-4 backdrop-blur-xl shadow-2xl transition-transform hover:-translate-y-1"
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl">
                    <img
                      src={activeMedia?.thumbnail_url || siteImages.hero_spotlight}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-cobalt-950/40">
                      <Play className="h-5 w-5 fill-sun-400 text-sun-400" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-sun-400">
                      Digital Media Centre
                    </p>
                    <p className="truncate font-display text-sm font-bold text-white group-hover:text-sun-300">
                      {activeMedia?.title || "Watch Advocacy Stories"}
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          B. ANIMATED IMPACT STATISTICS RIBBON (All Editable in Admin)
      ===================================================================== */}
      <section aria-label="Impact statistics" className="relative z-20 -mt-12 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-3xl border border-cobalt-900/10 bg-white p-6 sm:p-8 shadow-[0_24px_65px_rgba(4,19,40,0.12)]">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-cobalt-900/8 pb-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-sun-400 ring-4 ring-sun-100" />
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cobalt-700">
                  Live Platform Footprint
                </p>
              </div>
              <p className="text-xs text-cobalt-900/60">
                Figures marked &ldquo;—&rdquo; await verified organisational data in the dashboard.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {stats.map((stat) => (
                <div
                  key={stat.id}
                  className="group rounded-2xl border border-cobalt-900/6 bg-canvas/80 p-4 transition-all hover:-translate-y-0.5 hover:border-cobalt-600/25 hover:bg-cobalt-50/40"
                >
                  <div className="text-3xl sm:text-4xl font-extrabold text-cobalt-700">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="mt-1.5 font-display text-xs font-bold uppercase tracking-wider text-cobalt-950">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-cobalt-900/60">
                    {stat.value === null ? "Pending verified figure" : stat.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* =====================================================================
          C. INTRODUCTION TO WE RISE VOICES + "AMPLIFY, NOT ATTACK."
      ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 items-center">
          {/* Editorial Visual Collage */}
          <Reveal className="lg:col-span-6">
            <div className="relative grid grid-cols-12 gap-4">
              <div className="col-span-8 overflow-hidden rounded-3xl shadow-xl">
                <img
                  src={siteImages.home_storytelling}
                  alt="Young WE RISE VOICES storyteller interviewing a community elder"
                  className="h-72 sm:h-80 w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="col-span-4 flex flex-col gap-4">
                <div className="flex-1 overflow-hidden rounded-3xl shadow-lg">
                  <img
                    src={siteImages.home_workshop}
                    alt="Youth digital advocacy workshop"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <div className="rounded-3xl bg-cobalt-700 p-4 text-white shadow-lg">
                  <p className="font-display text-2xl font-extrabold text-sun-400">27</p>
                  <p className="text-[11px] font-semibold leading-tight text-cobalt-100">
                    Borno State LGAs in our geographical scope
                  </p>
                </div>
              </div>
              <div className="col-span-5 overflow-hidden rounded-3xl shadow-lg">
                <img
                  src={siteImages.home_dialogue}
                  alt="Youth community dialogue session"
                  className="h-44 w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="col-span-7 rounded-3xl bg-sand border border-cobalt-900/8 p-5 flex flex-col justify-between">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-teal-600">
                  Responsible Storytelling
                </p>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-cobalt-900/80">
                  {settings.about.storytelling}
                </p>
              </div>
            </div>
          </Reveal>

          {/* Editorial Narrative */}
          <Reveal delay={0.12} className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-cobalt-50 border border-cobalt-600/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-cobalt-700">
              <Megaphone className="h-3.5 w-3.5 text-teal-600" />
              <span>Who We Are</span>
            </span>

            <h2 className="font-display text-3xl font-extrabold leading-tight text-cobalt-950 sm:text-4xl lg:text-5xl">
              Youth leadership grounded in{" "}
              <span className="font-serif italic font-normal text-gradient-cobalt">
                truth, dignity and purpose.
              </span>
            </h2>

            <p className="text-base leading-relaxed text-cobalt-900/80">
              {settings.about.intro}
            </p>

            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <div className="rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm">
                <p className="text-xs font-extrabold uppercase tracking-wider text-cobalt-700">
                  What We Do
                </p>
                <p className="mt-2 text-sm leading-relaxed text-cobalt-900/75">
                  {settings.about.what_we_do}
                </p>
              </div>
              <div className="rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm">
                <p className="text-xs font-extrabold uppercase tracking-wider text-teal-600">
                  Why We Exist
                </p>
                <p className="mt-2 text-sm leading-relaxed text-cobalt-900/75">
                  {settings.about.why_we_exist}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-cobalt-600"
              >
                <span>Our Story, Mission & Values</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/legal/safeguarding"
                className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-900/15 bg-white px-5 py-3.5 text-sm font-bold text-cobalt-800 hover:bg-sand transition-colors"
              >
                <ShieldCheck className="h-4 w-4 text-teal-600" />
                <span>Safeguarding Standards</span>
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Philosophy Banner: "Amplify, Not Attack." */}
        <Reveal className="mt-20">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-gradient p-8 sm:p-12 lg:p-14 text-white shadow-2xl">
            <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sun-400/25 blur-3xl"
            />

            <div className="relative grid gap-10 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/40 bg-sun-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
                  Our Advocacy Philosophy
                </span>
                <h3 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                  &ldquo;<span className="text-gradient-sun">{settings.philosophy.title}</span>&rdquo;
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-cobalt-100/90">
                  {settings.philosophy.body}
                </p>
              </div>

              <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
                {settings.philosophy.principles.map((p, idx) => (
                  <div
                    key={p.title}
                    className="rounded-2xl border border-white/15 bg-white/[0.08] p-5 backdrop-blur-md transition-colors hover:bg-white/[0.12]"
                  >
                    <span className="font-mono text-xs font-bold text-sun-400">
                      0{idx + 1}
                    </span>
                    <h4 className="mt-1 font-display text-lg font-bold text-white">
                      {p.title}
                    </h4>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-cobalt-100/80">
                      {p.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* =====================================================================
          D. INTERACTIVE BORNO STATE MAP — MAJOR HOMEPAGE FEATURE
      ===================================================================== */}
      <section
        id="borno-map"
        className="relative scroll-mt-24 overflow-hidden bg-hero-mesh py-20 sm:py-28 text-white"
      >
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl mb-12">
            <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
              <Compass className="h-3.5 w-3.5" />
              <span>Interactive Geographic Presence</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
              {settings.map.title}
            </h2>
            <p className="mt-3 text-base sm:text-lg text-cobalt-100/85">
              {settings.map.subtitle}
            </p>
          </Reveal>

          <BornoMap
            lgas={lgas}
            states={states}
            showSampleBadges={settings.show_sample_badges}
          />
        </div>
      </section>

      {/* =====================================================================
          E. FEATURED VIDEO & MEDIA SHOWCASE
      ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-coral-500/10 border border-coral-500/20 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-coral-600">
              <Film className="h-3.5 w-3.5" />
              <span>Media & Stories</span>
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-cobalt-950 sm:text-4xl lg:text-5xl">
              Stories that move communities{" "}
              <span className="font-serif italic font-normal text-gradient-cobalt">forward.</span>
            </h2>
          </div>

          <Link
            href="/media"
            className="inline-flex items-center gap-2 rounded-full border border-cobalt-700/20 bg-white px-5 py-3 text-sm font-bold text-cobalt-800 shadow-sm hover:bg-cobalt-50 transition-colors self-start sm:self-auto"
          >
            <span>Open Media Centre</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        {activeMedia ? (
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 space-y-4">
              <VideoEmbedPlayer
                key={activeMedia.id}
                item={activeMedia}
                fallbackThumb={siteImages.default_media_thumbnail}
              />
              <div className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-cobalt-50 px-3 py-1 text-xs font-bold text-cobalt-700">
                      {activeMedia.category}
                    </span>
                    <span className="text-xs font-semibold text-cobalt-900/55">
                      {activeMedia.language} · {formatDate(activeMedia.published_at)}
                    </span>
                    <SampleBadge show={settings.show_sample_badges && activeMedia.is_sample} />
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-cobalt-950">
                    {activeMedia.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-cobalt-900/75">
                    {activeMedia.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Video Playlist Rail */}
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cobalt-700 px-1">
                Latest Videos & Stories
              </p>
              <div className="space-y-2.5">
                {media.slice(0, 5).map((item) => {
                  const selected = item.id === activeMedia.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveMedia(item)}
                      className={cn(
                        "w-full text-left flex gap-3.5 rounded-2xl border p-3 transition-all cursor-pointer",
                        selected
                          ? "border-cobalt-600 bg-cobalt-50/90 shadow-md"
                          : "border-cobalt-900/8 bg-white hover:border-cobalt-600/30 hover:bg-sand/50"
                      )}
                    >
                      <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-cobalt-950">
                        <img
                          src={item.thumbnail_url || siteImages.default_media_thumbnail}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-cobalt-950/35">
                          <Play
                            className={cn(
                              "h-5 w-5",
                              selected ? "fill-sun-400 text-sun-400" : "fill-white text-white"
                            )}
                          />
                        </div>
                      </div>
                      <div className="min-w-0 flex-1 py-0.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                          {item.category}
                        </p>
                        <p className="mt-1 line-clamp-2 font-display text-sm font-bold text-cobalt-950">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[11px] text-cobalt-900/55">{item.language}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-cobalt-900/20 bg-white p-12 text-center">
            <p className="font-display text-lg font-bold text-cobalt-900">
              Media stories will appear here once published in the dashboard.
            </p>
          </div>
        )}
      </section>

      {/* =====================================================================
          F. MEET OUR ADVOCATES SPOTLIGHT
      ===================================================================== */}
      <section className="bg-sand/70 py-20 sm:py-28 border-y border-cobalt-900/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-12">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white border border-cobalt-600/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-cobalt-700">
                <Users className="h-3.5 w-3.5 text-sun-500" />
                <span>Meet Our Advocates</span>
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-cobalt-950 sm:text-4xl lg:text-5xl">
                Young leaders representing{" "}
                <span className="font-serif italic font-normal text-gradient-cobalt">
                  their communities.
                </span>
              </h2>
            </div>

            <Link
              href="/advocates"
              className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-cobalt-600 transition-colors self-start sm:self-auto"
            >
              <span>Explore Full Directory ({advocates.length})</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          {featuredAdvocates.length > 0 ? (
            <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredAdvocates.map((adv) => (
                <StaggerItem key={adv.id}>
                  <div className="group flex h-full flex-col rounded-3xl border border-cobalt-900/10 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                    <div className="flex items-start justify-between gap-3">
                      <AdvocateAvatar name={adv.full_name} photoUrl={adv.photo_url} size="md" />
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
                    </div>

                    <div className="mt-4 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <SampleBadge show={settings.show_sample_badges && adv.is_sample} />
                      </div>
                      <Link href={`/advocates/${adv.slug}`}>
                        <h3 className="font-display text-lg font-extrabold text-cobalt-950 group-hover:text-cobalt-600 transition-colors">
                          {adv.full_name}
                        </h3>
                      </Link>
                      <p className="text-xs font-bold text-teal-600">{adv.position}</p>

                      <div className="mt-3 space-y-1 text-xs text-cobalt-900/70">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-sun-500 shrink-0" />
                          <span>
                            {adv.lga_name}, {adv.state}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <GraduationCap className="h-3.5 w-3.5 text-cobalt-500 shrink-0" />
                          <span>{EDUCATION_LABELS[adv.education_stage]}</span>
                        </p>
                      </div>

                      <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-cobalt-900/75">
                        {adv.short_bio}
                      </p>

                      {adv.interests.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {adv.interests.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-cobalt-50 px-2.5 py-0.5 text-[10px] font-bold text-cobalt-700"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <Link
                      href={`/advocates/${adv.slug}`}
                      className="mt-5 inline-flex items-center justify-between rounded-2xl bg-canvas px-4 py-2.5 text-xs font-bold text-cobalt-800 transition-colors group-hover:bg-cobalt-700 group-hover:text-white"
                    >
                      <span>View Full Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <div className="rounded-3xl border border-dashed border-cobalt-900/20 bg-white p-12 text-center">
              <p className="font-display text-lg font-bold text-cobalt-900">
                Approved advocate profiles will appear here once published.
              </p>
            </div>
          )}

          {/* Separate Heritage Alumni Network Banner & Preview */}
          <Reveal className="mt-14">
            <div className="relative overflow-hidden rounded-[2rem] border-2 border-[#F6B828]/45 bg-gradient-to-br from-[#061830] via-[#0A2C56] to-[#123868] p-7 sm:p-10 text-white shadow-xl">
              <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#F6B828]/15 blur-3xl" />
              <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-xl space-y-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#F6B828]/45 bg-[#F6B828]/15 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FCD34D]">
                    <Award className="h-3.5 w-3.5 text-[#F6B828]" />
                    <span>WE RISE VOICES · Alumni Network</span>
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Honouring our distinguished{" "}
                    <span className="font-serif italic font-normal text-[#F6B828]">
                      Alumni Fellows.
                    </span>
                  </h3>
                  <p className="text-sm leading-relaxed text-amber-50/80">
                    Dedicated separately from our active cohort — celebrate former WE RISE VOICES advocates who completed their active tenure and continue advancing positive social change.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {alumni.length > 0 && (
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-3">
                        {alumni.slice(0, 4).map((al) => (
                          <Link
                            key={al.id}
                            href={`/advocates/${al.slug}`}
                            title={`${al.full_name} — Alumni Fellow`}
                            className="rounded-2xl ring-2 ring-[#F6B828] bg-white transition-transform hover:scale-105 hover:z-10"
                          >
                            <AdvocateAvatar name={al.full_name} photoUrl={al.photo_url} size="sm" />
                          </Link>
                        ))}
                      </div>
                      <div className="text-xs">
                        <p className="font-display font-extrabold text-[#F6B828]">
                          {alumni.length} Verified {alumni.length === 1 ? "Alumnus" : "Alumni"}
                        </p>
                        <p className="text-[11px] text-amber-100/75 truncate max-w-[180px]">
                          {alumni.slice(0, 2).map((a) => a.full_name).join(", ")}
                        </p>
                      </div>
                    </div>
                  )}

                  <Link
                    href="/alumni"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F6B828] px-6 py-3 text-xs sm:text-sm font-extrabold text-[#0A2C56] shadow-lg hover:bg-amber-300 transition-colors shrink-0"
                  >
                    <span>Explore Alumni Network</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================================
          G. PROGRAMMES + PARTNERS + SUPPORT INVITATION
      ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 space-y-24">
        {/* Programmes Showcase */}
        <div>
          <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-sun-100 border border-sun-400/40 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-cobalt-900">
                <Sparkles className="h-3.5 w-3.5 text-sun-600" />
                <span>Our Programmes</span>
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-cobalt-950 sm:text-4xl">
                Turning youth advocacy into sustained action.
              </h2>
            </div>
            <Link
              href="/programmes"
              className="inline-flex items-center gap-2 text-sm font-bold text-cobalt-700 hover:text-teal-600"
            >
              <span>All Programmes</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <Stagger className="grid gap-6 md:grid-cols-3">
            {programmes.slice(0, 3).map((prg) => (
              <StaggerItem key={prg.id}>
                <Link
                  href={`/programmes/${prg.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-cobalt-900/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={prg.cover_image || siteImages.default_programme_cover}
                      alt={prg.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      className={cn(
                        "absolute inset-0 bg-gradient-to-t opacity-60",
                        ACCENT_RING[prg.accent]
                      )}
                    />
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-cobalt-900 shadow">
                        {prg.status_label?.trim() || PROGRAMME_STATUS_LABELS[prg.status]}
                      </span>
                      <SampleBadge show={settings.show_sample_badges && prg.is_sample} />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    {prg.category && (
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-cobalt-700/80 mb-1">
                        {prg.category}
                      </p>
                    )}
                    <h3 className="font-display text-xl font-extrabold text-cobalt-950 group-hover:text-cobalt-600 transition-colors">
                      {prg.name}
                    </h3>
                    <p className="mt-1 text-xs font-bold text-teal-600">{prg.tagline}</p>
                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-cobalt-900/75">
                      {prg.description}
                    </p>
                    {prg.geographical_focus && (
                      <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-cobalt-900/65">
                        <MapPin className="h-3.5 w-3.5 text-sun-500 shrink-0" />
                        <span className="truncate">{prg.geographical_focus}</span>
                      </p>
                    )}
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-cobalt-700 group-hover:text-teal-600">
                      <span>{prg.cta_label?.trim() || "Explore Programme"}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        {/* Partners & Support CTA Split */}
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Institutional Partners Strip */}
            <div className="lg:col-span-5 rounded-3xl border border-cobalt-900/10 bg-white p-8 shadow-sm flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-teal-600">
                  <Handshake className="h-4 w-4" />
                  <span>Partners & Collaborations</span>
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold text-cobalt-950">
                  Built on transparent institutional collaboration.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-cobalt-900/75">
                  We work alongside civil society organisations, academic institutions, media partners, and development agencies — publishing partner identities only with verified approval.
                </p>

                <div className="mt-5 space-y-2">
                  {partners.slice(0, 3).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-canvas px-4 py-3 text-xs font-bold text-cobalt-900"
                    >
                      <span className="truncate">{p.name}</span>
                      <SampleBadge show={settings.show_sample_badges && p.is_sample} />
                    </div>
                  ))}
                </div>
              </div>

              <Link
                href="/partners"
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-cobalt-700 hover:text-teal-600"
              >
                <span>View Partners & Collaborations</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Support Our Work Hero CTA Card */}
            <div className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-hero-mesh p-8 sm:p-10 text-white shadow-2xl flex flex-col justify-between">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -bottom-20 h-72 w-72 rounded-full bg-sun-400/20 blur-3xl"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full bg-sun-400/15 border border-sun-400/35 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-sun-300">
                  <Heart className="h-3.5 w-3.5" />
                  <span>Support Our Work</span>
                </span>
                <h3 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                  Strengthen young voices across Borno State.
                </h3>
                <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-cobalt-100/85">
                  {settings.support.intro}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {settings.support.support_types.slice(0, 6).map((type) => (
                    <span
                      key={type}
                      className="rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-semibold text-white/90"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative mt-8 flex flex-wrap gap-3">
                <Link
                  href="/support"
                  className="inline-flex items-center gap-2 rounded-full bg-sun-400 px-6 py-3.5 text-sm font-extrabold text-cobalt-950 shadow-lg hover:bg-sun-300 transition-colors"
                >
                  <span>Explore Ways to Support</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20 transition-colors"
                >
                  <span>Contact Our Team</span>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>

        <WhatsAppChannelBanner config={settings.whatsapp} />
      </section>
    </div>
  );
}
