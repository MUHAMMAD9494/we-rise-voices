"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Ban,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Compass,
  Ear,
  Eye,
  FileText,
  Film,
  Globe2,
  GraduationCap,
  HandHelping,
  Handshake,
  HelpCircle,
  Info,
  Languages,
  Layers,
  Lightbulb,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  MessageSquareHeart,
  Navigation,
  School,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Video,
} from "lucide-react";
import { MbgLogo, WeRiseVoicesLogo } from "@/components/BrandLogos";
import { ShareBar } from "@/components/ShareBar";
import { LuraPilotMap } from "./LuraPilotMap";
import { resolveLuraContent } from "@/lib/lura-content";
import type { MediaItem, Programme, ResourceItem } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface Props {
  programme: Programme;
  relatedMedia: MediaItem[];
  relatedResources: ResourceItem[];
  defaultCover: string;
  defaultMediaThumb: string;
  isDraftPreview?: boolean;
}

const PILLAR_ICONS = [Ear, Lightbulb, Navigation, HandHelping];
const ACTIVITY_ICONS = [
  Video,
  Megaphone,
  MessageSquareHeart,
  School,
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  Navigation,
  FileText,
];

function LuraEmblem({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="LURA Programme Emblem"
    >
      <defs>
        <linearGradient id="luraShieldGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#08284D" />
          <stop offset="55%" stopColor="#0B6B74" />
          <stop offset="100%" stopColor="#061D38" />
        </linearGradient>
        <linearGradient id="luraGoldGrad" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4C430" />
          <stop offset="50%" stopColor="#D4A437" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
      </defs>
      <path
        d="M32 4L54 12.5V30.5C54 44.6 44.5 55.4 32 60C19.5 55.4 10 44.6 10 30.5V12.5L32 4Z"
        fill="url(#luraShieldGrad)"
        stroke="url(#luraGoldGrad)"
        strokeWidth="2.5"
      />
      <path
        d="M32 10.5L48 16.8V30.2C48 41.2 41 49.6 32 53.4C23 49.6 16 41.2 16 30.2V16.8L32 10.5Z"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.2"
      />
      {/* Protective Care & Listening Arc */}
      <circle cx="32" cy="24" r="5" fill="#F4C430" />
      <path
        d="M22.5 39.5C22.5 34.3 26.7 30.5 32 30.5C37.3 30.5 41.5 34.3 41.5 39.5"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M19 30.5C19 23.3 24.8 17.5 32 17.5C39.2 17.5 45 23.3 45 30.5"
        stroke="#5EEAD4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="3 3"
      />
      <path
        d="M27.5 44.5L31 48L37.5 41"
        stroke="#F4C430"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SECTION_LINKS = [
  { href: "#overview", label: "Overview" },
  { href: "#why-lura", label: "Why LURA Exists" },
  { href: "#pillars", label: "4 Pillars" },
  { href: "#objectives", label: "Objectives" },
  { href: "#beneficiaries", label: "Beneficiaries" },
  { href: "#geography", label: "Pilot Geography" },
  { href: "#languages", label: "Languages" },
  { href: "#approach", label: "2-Stage Roadmap" },
  { href: "#activities", label: "Activities" },
  { href: "#safeguarding", label: "Safeguarding" },
  { href: "#collaboration", label: "Collaboration" },
  { href: "#meal", label: "Accountability" },
  { href: "#updates", label: "Updates" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

export function LuraProgrammeView({
  programme,
  relatedMedia,
  relatedResources,
  defaultCover,
  defaultMediaThumb,
  isDraftPreview = false,
}: Props) {
  const lura = resolveLuraContent(programme.lura_profile);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [expandAllFaqs, setExpandAllFaqs] = useState<boolean>(false);

  const statusText =
    programme.status_label?.trim() || "Programme design and institutional readiness phase";
  const categoryText =
    programme.category?.trim() || "Child Protection / Digital Safety / Prevention and Awareness";

  return (
    <div className="bg-[#F8FAFC] text-[#0A1F38]">
      {isDraftPreview && (
        <div className="bg-amber-400 text-[#061F3E] px-4 py-2.5 text-center text-xs font-extrabold tracking-wide">
          ADMIN DRAFT PREVIEW — This LURA programme is currently unpublished and visible only to authorised administrators.
        </div>
      )}

      {/* =====================================================================
          HERO & SECTION A: INTRODUCTION (Deep Navy · Deep Teal · White · Gold)
      ===================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#041428] via-[#072647] to-[#084A54] text-white pt-12 pb-16 sm:pt-16 sm:pb-24 border-b-4 border-[#D4A437]">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-20" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-28 right-12 h-96 w-96 rounded-full bg-teal-400/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-12 h-80 w-80 rounded-full bg-[#D4A437]/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/programmes"
              className="inline-flex items-center gap-2 text-xs font-bold text-teal-200 hover:text-[#F4C430] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to WE RISE VOICES Programmes</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4A437]/50 bg-[#D4A437]/15 px-3.5 py-1 text-[11px] font-extrabold text-[#FDE68A]">
                <Layers className="h-3.5 w-3.5 text-[#F4C430]" />
                <span>{statusText}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-teal-100">
                <Calendar className="h-3.5 w-3.5" />
                <span>Published {formatDate(programme.published_at)}</span>
              </span>
            </div>
          </div>

          <div className="mt-9 grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              {/* Co-branded Programme Lockup */}
              <div className="inline-flex flex-wrap items-center gap-3.5 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
                <LuraEmblem className="h-12 w-12 shrink-0" />
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#F4C430]">
                    WE RISE VOICES Programme Portfolio
                  </p>
                  <p className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
                    {lura.full_title}
                  </p>
                </div>
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-300">
                {categoryText}
              </p>

              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                {lura.headline}
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-slate-100/90 max-w-2xl">
                {lura.official_subtitle}
              </p>

              {/* Institutional Stewardship Bar */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-slate-200/85">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#F4C430]" />
                  <span>Proposed Pilot: MMC &amp; Jere LGA, Borno State</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-teal-300" />
                  <span>Prevention-First Child Safeguarding Architecture</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#overview"
                  className="inline-flex items-center gap-2 rounded-full bg-[#D4A437] px-6 py-3 text-xs sm:text-sm font-extrabold text-[#041428] shadow-lg hover:bg-[#F4C430] transition-colors"
                >
                  <span>Read Programme Architecture</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#safeguarding"
                  className="inline-flex items-center gap-2 rounded-full border border-teal-300/40 bg-teal-500/15 px-5 py-3 text-xs sm:text-sm font-bold text-teal-100 hover:bg-teal-500/25 transition-colors"
                >
                  <ShieldCheck className="h-4 w-4 text-teal-300" />
                  <span>Safeguarding Commitments</span>
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-xs sm:text-sm font-bold text-white hover:bg-white/20 transition-colors"
                >
                  <Mail className="h-4 w-4 text-[#F4C430]" />
                  <span>Institutional Contact</span>
                </a>
              </div>
            </div>

            {/* Hero Dignified Visual Card */}
            <div className="lg:col-span-5 space-y-4">
              <div className="overflow-hidden rounded-[2rem] border-2 border-[#D4A437]/45 bg-[#061F3E] shadow-2xl">
                <div className="relative">
                  <img
                    src={programme.cover_image || defaultCover}
                    alt="Dignified community digital safety awareness session with parents and caregivers in Maiduguri, Borno State"
                    className="h-64 sm:h-72 w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#041428]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F4C430]">
                        Listen · Understand · Refer · Assist
                      </p>
                      <p className="text-xs font-semibold text-white/90 mt-0.5">
                        Caregiver, Educator &amp; Youth Digital Safety Readiness
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 divide-x divide-white/10 bg-[#041428]/95 px-5 py-3.5 text-[11px]">
                  <div className="pr-3">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-teal-300">
                      Parent Initiative
                    </p>
                    <p className="mt-0.5 font-extrabold text-white">{lura.contact.parent_initiative}</p>
                  </div>
                  <div className="pl-3">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-[#F4C430]">
                      Interim Institutional Host
                    </p>
                    <p className="mt-0.5 font-extrabold text-white">
                      {lura.contact.interim_host} ({lura.contact.cac_number})
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Quick-Jump Section Navigation */}
      <div className="sticky top-[68px] z-30 border-b border-[#0A2C56]/10 bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="LURA programme sections"
            className="flex items-center gap-1.5 overflow-x-auto lg:flex-wrap lg:overflow-visible py-2.5 no-scrollbar"
          >
            {SECTION_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="shrink-0 rounded-full border border-[#0A2C56]/10 bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-bold text-[#0A2C56] hover:border-teal-600/40 hover:bg-teal-50 hover:text-teal-800 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-20">
        {/* ===================================================================
            SECTION A (BODY): INTRODUCTION & PROGRAMME OVERVIEW
        =================================================================== */}
        <section id="overview" className="scroll-mt-36 grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 rounded-[2rem] border border-[#0A2C56]/10 bg-white p-7 sm:p-10 shadow-sm space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-600/20 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-teal-800">
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
              <span>Section A · Programme Introduction</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#061F3E]">
              {lura.full_title}
            </h2>
            <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#1B3553]">
              {lura.introduction_paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-[2rem] border border-[#0A2C56]/10 bg-[#061F3E] p-6 text-white shadow-lg space-y-4">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#F4C430]">
                Programme At A Glance
              </p>
              <dl className="space-y-3 text-xs">
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="text-teal-300 font-bold uppercase tracking-wider text-[10px]">
                    Primary Identity
                  </dt>
                  <dd className="mt-0.5 font-extrabold text-white">LURA (Listen · Understand · Refer · Assist)</dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="text-teal-300 font-bold uppercase tracking-wider text-[10px]">
                    Current Phase
                  </dt>
                  <dd className="mt-0.5 font-semibold text-amber-200">{statusText}</dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="text-teal-300 font-bold uppercase tracking-wider text-[10px]">
                    Proposed Pilot Geography
                  </dt>
                  <dd className="mt-0.5 font-semibold text-white">
                    Maiduguri Metropolitan Council (MMC) &amp; Jere LGA, Borno State
                  </dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="text-teal-300 font-bold uppercase tracking-wider text-[10px]">
                    Primary Beneficiaries
                  </dt>
                  <dd className="mt-0.5 font-semibold text-white">Children &amp; Adolescents Aged 9–17 (with Age 18 continuity)</dd>
                </div>
                <div>
                  <dt className="text-teal-300 font-bold uppercase tracking-wider text-[10px]">
                    Core Approach
                  </dt>
                  <dd className="mt-0.5 font-semibold text-white">
                    Prevention-first awareness &amp; readiness before controlled signposting
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-50/80 p-4 text-xs leading-relaxed text-[#061F3E]">
              <p className="font-extrabold flex items-center gap-1.5 text-amber-900">
                <Info className="h-4 w-4 shrink-0 text-amber-700" />
                <span>Prevention-First Mandate</span>
              </p>
              <p className="mt-1.5 text-[#1B3553]">
                LURA is not an emergency hotline, law-enforcement body, or independent case-management organisation. No child disclosure form is operated on this website.
              </p>
            </div>
          </aside>
        </section>

        {/* ===================================================================
            SECTION B: WHY LURA EXISTS
        =================================================================== */}
        <section id="why-lura" className="scroll-mt-36 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#061F3E]/8 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#061F3E]">
              <ShieldAlert className="h-3.5 w-3.5 text-teal-700" />
              <span>Section B · Context &amp; Rationale</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
              Why LURA Exists
            </h2>
            <p className="text-base leading-relaxed text-[#1B3553]">{lura.why_exists_intro}</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lura.why_exists_points.map((pt, idx) => (
              <div
                key={pt.title + idx}
                className="rounded-3xl border border-[#0A2C56]/10 bg-white p-6 shadow-sm hover:border-teal-600/35 hover:shadow-md transition-all"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 font-mono text-xs font-extrabold text-teal-800 border border-teal-600/20">
                  0{idx + 1}
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-[#061F3E]">
                  {pt.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#1B3553]/85">
                  {pt.description}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border-l-4 border-teal-600 bg-white p-6 sm:p-7 shadow-sm text-sm sm:text-base leading-relaxed text-[#061F3E]">
            {lura.why_exists_closing}
          </div>
        </section>

        {/* ===================================================================
            SECTION C: THE MEANING OF LURA (Four-Pillar Visual Illustration)
        =================================================================== */}
        <section id="pillars" className="scroll-mt-36 space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-600/20 px-4 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-teal-800">
              <Compass className="h-3.5 w-3.5 text-teal-600" />
              <span>Section C · Four-Pillar Framework</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
              The Meaning of LURA
            </h2>
            <p className="text-sm sm:text-base text-[#1B3553]">
              Every letter of LURA defines an accountable, prevention-first boundary for child digital safety.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {lura.pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              const isNavy = idx % 2 === 0;
              return (
                <div
                  key={pillar.title}
                  className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-[#0A2C56]/12 bg-white shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all"
                >
                  <div
                    className={
                      isNavy
                        ? "relative bg-gradient-to-br from-[#061F3E] to-[#0A305C] px-6 py-6 text-white"
                        : "relative bg-gradient-to-br from-[#09535B] to-[#0B6B74] px-6 py-6 text-white"
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-5xl font-extrabold leading-none text-[#F4C430]">
                        {pillar.letter}
                      </span>
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 border border-white/15">
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-extrabold tracking-[0.14em] text-white">
                      {pillar.title}
                    </h3>
                    <div className="mt-2 h-1 w-12 rounded-full bg-[#D4A437]" />
                  </div>

                  <div className="flex flex-1 flex-col p-6 space-y-3">
                    <p className="text-sm leading-relaxed text-[#1B3553]">{pillar.description}</p>
                    {pillar.safeguard_note && (
                      <div className="mt-auto rounded-2xl border border-amber-500/30 bg-amber-50/80 p-3 text-xs font-semibold leading-relaxed text-amber-950">
                        {pillar.safeguard_note}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl border border-[#061F3E]/15 bg-[#061F3E] p-6 sm:p-7 text-white shadow-md flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#D4A437]/20 border border-[#D4A437]/50">
              <AlertTriangle className="h-5 w-5 text-[#F4C430]" />
            </div>
            <p className="text-sm leading-relaxed text-slate-100">{lura.pillars_boundary_note}</p>
          </div>
        </section>

        {/* ===================================================================
            SECTION D: OUR OBJECTIVES
        =================================================================== */}
        <section id="objectives" className="scroll-mt-36 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-600/20 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-teal-800">
              <Target className="h-3.5 w-3.5 text-teal-600" />
              <span>Section D · Strategic Objectives</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
              Our Objectives
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {programme.objectives.map((obj, idx) => (
              <div
                key={obj + idx}
                className="flex items-start gap-4 rounded-2xl border border-[#0A2C56]/10 bg-white p-5 shadow-sm"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#061F3E] font-mono text-xs font-extrabold text-[#F4C430]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="text-sm font-semibold leading-relaxed text-[#061F3E]">{obj}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===================================================================
            SECTION E: TARGET BENEFICIARIES
        =================================================================== */}
        <section id="beneficiaries" className="scroll-mt-36 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#061F3E]/8 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#061F3E]">
              <Users className="h-3.5 w-3.5 text-teal-700" />
              <span>Section E · Who LURA Serves</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
              Target Beneficiaries
            </h2>
          </div>

          {/* Primary Beneficiaries + Age Segmentation */}
          <div className="rounded-[2rem] border border-[#0A2C56]/12 bg-white p-7 sm:p-9 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0A2C56]/10 pb-4">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-teal-700">
                  Primary Beneficiaries
                </p>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-[#061F3E]">
                  {lura.primary_beneficiaries_summary}
                </h3>
              </div>
              <span className="rounded-full bg-[#061F3E] px-4 py-1.5 text-xs font-extrabold text-[#F4C430]">
                Age-Appropriate Segmentation
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {lura.age_segments.map((seg, idx) => (
                <div
                  key={seg.age_range + idx}
                  className="rounded-2xl border border-teal-600/20 bg-gradient-to-b from-teal-50/60 to-white p-5 space-y-2.5"
                >
                  <span className="inline-block rounded-full bg-[#0B6B74] px-3 py-1 text-xs font-extrabold text-white">
                    {seg.age_range}
                  </span>
                  <h4 className="font-display text-base font-extrabold text-[#061F3E]">
                    {seg.label}
                  </h4>
                  <p className="text-sm leading-relaxed text-[#1B3553]/85">{seg.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Secondary Beneficiaries + Inclusion & Child Privacy */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-[2rem] border border-[#0A2C56]/12 bg-white p-7 shadow-sm">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#061F3E]">
                Secondary Beneficiaries
              </p>
              <h3 className="mt-1 font-display text-xl font-extrabold text-[#061F3E]">
                Trusted Adults &amp; Community Protection Ecosystem
              </h3>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {lura.secondary_beneficiaries.map((grp) => (
                  <div
                    key={grp}
                    className="flex items-center gap-2.5 rounded-2xl border border-[#0A2C56]/8 bg-[#F8FAFC] px-4 py-3 text-sm font-bold text-[#061F3E]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
                    <span>{grp}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-[2rem] border border-[#D4A437]/40 bg-gradient-to-br from-[#061F3E] to-[#083847] p-7 text-white shadow-lg flex flex-col justify-between space-y-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4A437]/20 border border-[#D4A437]/40 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#FDE68A]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Inclusion &amp; Privacy</span>
                </span>
                <h3 className="mt-3 font-display text-xl font-extrabold">
                  Equitable, Dignified &amp; Child-Safe Reach
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-100/90">
                  {lura.inclusion_note}
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-xs text-teal-200 font-semibold">
                Zero identifiable personal information about children is ever published on this platform.
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION F: GEOGRAPHICAL COVERAGE (MMC & Jere Pilot)
        =================================================================== */}
        <section id="geography" className="scroll-mt-36 grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-600/20 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-teal-800">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              <span>Section F · Initial Pilot Geography</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
              Geographical Coverage
            </h2>
            <p className="text-sm font-extrabold uppercase tracking-wider text-teal-800">
              {lura.geography_pilot_title}
            </p>
            <p className="text-base leading-relaxed text-[#1B3553]">
              {lura.geography_pilot_summary}
            </p>

            <div className="grid gap-4 sm:grid-cols-2 pt-1">
              <div className="rounded-2xl border-2 border-[#D4A437]/45 bg-white p-5 shadow-sm">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-amber-800">
                  Proposed Pilot LGA 01
                </p>
                <p className="mt-1 font-display text-lg font-extrabold text-[#061F3E]">
                  Maiduguri Metropolitan Council (MMC)
                </p>
                <p className="mt-1 text-xs text-[#1B3553]/80">
                  Urban capital hub for institutional consultations, caregiver education and controlled school readiness.
                </p>
              </div>
              <div className="rounded-2xl border-2 border-teal-600/35 bg-white p-5 shadow-sm">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-teal-700">
                  Proposed Pilot LGA 02
                </p>
                <p className="mt-1 font-display text-lg font-extrabold text-[#061F3E]">
                  Jere Local Government Area
                </p>
                <p className="mt-1 text-xs text-[#1B3553]/80">
                  Adjacent metropolitan and urban-IDP communities prioritised for inclusive prevention outreach.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#0A2C56]/15 bg-[#061F3E]/5 p-5 text-xs sm:text-sm leading-relaxed text-[#061F3E]">
              {lura.geography_online_disclaimer}
            </div>
          </div>

          <div className="lg:col-span-6">
            <LuraPilotMap />
          </div>
        </section>

        {/* ===================================================================
            SECTION G: PROGRAMME LANGUAGES ROADMAP
        =================================================================== */}
        <section id="languages" className="scroll-mt-36 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#061F3E]/8 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#061F3E]">
              <Languages className="h-3.5 w-3.5 text-teal-700" />
              <span>Section G · Multilingual Accessibility Roadmap</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
              Programme Languages
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Stage 1 – Year 1 */}
            <div className="rounded-[2rem] border-2 border-teal-600/30 bg-white p-7 shadow-sm space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#0B6B74] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                  Stage 1 · Year 1
                </span>
                <span className="text-xs font-bold text-teal-700">
                  {lura.languages_stage_1.length} Core Languages
                </span>
              </div>
              <h3 className="font-display text-xl font-extrabold text-[#061F3E]">
                Initial Priority Languages
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {lura.languages_stage_1.map((lang) => (
                  <span
                    key={lang}
                    className="inline-flex items-center gap-2 rounded-2xl border border-teal-600/25 bg-teal-50 px-4 py-2.5 text-sm font-extrabold text-[#061F3E]"
                  >
                    <Globe2 className="h-4 w-4 text-teal-700" />
                    <span>{lang}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Stage 2 – Planned Expansion */}
            <div className="rounded-[2rem] border-2 border-[#D4A437]/40 bg-[#FDFAF3] p-7 shadow-sm space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#061F3E] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#F4C430]">
                  Stage 2 · Planned Expansion
                </span>
                <span className="text-xs font-bold text-amber-800">
                  {lura.languages_stage_2.length} Expansion Languages
                </span>
              </div>
              <h3 className="font-display text-xl font-extrabold text-[#061F3E]">
                Planned Local Language Expansion
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {lura.languages_stage_2.map((lang) => (
                  <span
                    key={lang}
                    className="inline-flex items-center gap-2 rounded-2xl border border-[#D4A437]/45 bg-white px-4 py-2.5 text-sm font-extrabold text-[#061F3E]"
                  >
                    <Globe2 className="h-4 w-4 text-[#B47704]" />
                    <span>{lang}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-amber-50/70 px-5 py-4 text-xs sm:text-sm text-[#061F3E] flex items-start gap-3">
            <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{lura.languages_disclaimer}</span>
          </div>
        </section>

        {/* ===================================================================
            SECTION H: PROGRAMME APPROACH (Two-Stage Architecture Timeline)
        =================================================================== */}
        <section id="approach" className="scroll-mt-36 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-600/20 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-teal-800">
              <Layers className="h-3.5 w-3.5 text-teal-600" />
              <span>Section H · Phased Delivery Architecture</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
              Two-Stage Programme Approach
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2 items-stretch">
            {/* Stage 1 Card */}
            <div className="flex flex-col rounded-[2rem] border-2 border-[#0B6B74]/35 bg-white overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-[#061F3E] to-[#0B6B74] px-7 py-6 text-white">
                <span className="inline-block rounded-full bg-[#F4C430] px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#061F3E]">
                  Phase 1 · Foundation
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold">{lura.stage_1_title}</h3>
                <p className="mt-1 text-xs font-bold text-teal-200">{lura.stage_1_period}</p>
              </div>
              <div className="flex-1 p-7 space-y-5">
                <p className="text-sm leading-relaxed text-[#1B3553]">{lura.stage_1_summary}</p>
                <ul className="space-y-2.5">
                  {lura.stage_1_items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#061F3E]">
                      <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Stage 2 Card */}
            <div className="flex flex-col rounded-[2rem] border-2 border-[#D4A437]/45 bg-white overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-[#061F3E] via-[#0B2D56] to-[#133A63] px-7 py-6 text-white border-b-2 border-[#D4A437]">
                <span className="inline-block rounded-full border border-[#F4C430]/50 bg-[#F4C430]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#FDE68A]">
                  Phase 2 · Conditional on Readiness Gate
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold">{lura.stage_2_title}</h3>
                <p className="mt-1 text-xs font-bold text-amber-200">{lura.stage_2_period}</p>
              </div>
              <div className="flex-1 p-7 space-y-5">
                <p className="text-sm leading-relaxed text-[#1B3553]">{lura.stage_2_summary}</p>
                <ul className="space-y-2.5">
                  {lura.stage_2_items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#061F3E]">
                      <CheckCircle2 className="h-4 w-4 text-[#B47704] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="rounded-2xl border border-amber-500/35 bg-amber-50/85 p-4 text-xs font-semibold leading-relaxed text-amber-950">
                  {lura.stage_2_condition_note}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION I: KEY PROGRAMME ACTIVITIES
        =================================================================== */}
        <section id="activities" className="scroll-mt-36 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#061F3E]/8 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#061F3E]">
              <Sparkles className="h-3.5 w-3.5 text-teal-700" />
              <span>Section I · Planned Activities</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
              Key Programme Activities
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {programme.activities.map((act, idx) => {
              const Icon = ACTIVITY_ICONS[idx % ACTIVITY_ICONS.length];
              return (
                <div
                  key={act.title + idx}
                  className="rounded-3xl border border-[#0A2C56]/10 bg-white p-6 shadow-sm hover:border-teal-600/35 hover:shadow-md transition-all flex flex-col"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#061F3E] to-[#0B6B74] text-white shadow">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#061F3E]/40">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-[#061F3E]">
                    {act.title}
                  </h3>
                  {act.description && (
                    <p className="mt-2 text-sm leading-relaxed text-[#1B3553]/85 flex-1">
                      {act.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ===================================================================
            SECTION J: SAFEGUARDING AND CHILD PROTECTION
        =================================================================== */}
        <section
          id="safeguarding"
          className="scroll-mt-36 relative overflow-hidden rounded-[2.25rem] border-2 border-[#D4A437]/50 bg-gradient-to-br from-[#041428] via-[#062242] to-[#083B45] p-7 sm:p-11 text-white shadow-2xl space-y-8"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-15" />

          <div className="relative max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F4C430]/45 bg-[#F4C430]/15 px-4 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FDE68A]">
              <ShieldCheck className="h-4 w-4 text-[#F4C430]" />
              <span>Section J · Mandatory Safeguarding &amp; Ethics</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
              Safeguarding &amp; Child Protection
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-200">
              Every aspect of LURA — from content creation to community engagement — operates under strict child-protection standards, privacy discipline and non-negotiable red lines.
            </p>
          </div>

          <div className="relative grid gap-6 lg:grid-cols-12">
            {/* Commitments */}
            <div className="lg:col-span-6 rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-md space-y-4">
              <h3 className="font-display text-xl font-extrabold text-teal-200 flex items-center gap-2">
                <Lock className="h-5 w-5 text-teal-300" />
                <span>Our Safeguarding Commitments</span>
              </h3>
              <ul className="space-y-2.5">
                {lura.safeguarding_commitments.map((c) => (
                  <li key={c} className="flex items-start gap-2.5 text-sm text-slate-100">
                    <CheckCircle2 className="h-4 w-4 text-teal-300 shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Non-Negotiable Red Lines */}
            <div className="lg:col-span-6 rounded-3xl border border-[#F4C430]/40 bg-[#041428]/75 p-6 space-y-4">
              <h3 className="font-display text-xl font-extrabold text-[#FDE68A] flex items-center gap-2">
                <Ban className="h-5 w-5 text-[#F4C430]" />
                <span>Non-Negotiable Commitments</span>
              </h3>
              <ul className="space-y-3">
                {lura.safeguarding_red_lines.map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-semibold text-white"
                  >
                    <ShieldAlert className="h-4 w-4 text-[#F4C430] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative rounded-2xl border border-teal-300/35 bg-teal-500/15 px-5 py-4 text-xs sm:text-sm leading-relaxed text-teal-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p>{lura.safeguarding_boundary_note}</p>
            <Link
              href="/legal/safeguarding"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#061F3E] hover:bg-[#F4C430] transition-colors"
            >
              <span>WE RISE VOICES Safeguarding Policy</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* ===================================================================
            SECTION K: PROPOSED INSTITUTIONAL COLLABORATION AND ENGAGEMENT
        =================================================================== */}
        <section id="collaboration" className="scroll-mt-36 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-600/20 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-teal-800">
              <Handshake className="h-3.5 w-3.5 text-teal-600" />
              <span>Section K · Institutional Framework</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
              {lura.institutional_heading}
            </h2>
          </div>

          {/* Parent Initiative & Interim Host */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[2rem] border border-[#0A2C56]/12 bg-white p-7 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-[#061F3E] px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#F4C430]">
                  Parent CSR Initiative
                </span>
              </div>
              <div className="pt-1">
                <WeRiseVoicesLogo variant="light" size="md" />
              </div>
              <p className="text-sm leading-relaxed text-[#1B3553]">
                {lura.parent_initiative_note}
              </p>
            </div>

            <div className="rounded-[2rem] border border-[#0A2C56]/12 bg-white p-7 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-[#0B6B74] px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-white">
                  Interim Institutional Host · {lura.contact.cac_number}
                </span>
              </div>
              <div className="pt-1">
                <MbgLogo variant="light" size="md" />
              </div>
              <p className="text-sm leading-relaxed text-[#1B3553]">
                {lura.host_organisation_note}
              </p>
            </div>
          </div>

          {/* Proposed & Prospective Collaborators (NO unapproved logos, NO confirmed-partner claims) */}
          <div className="rounded-[2rem] border border-[#0A2C56]/12 bg-white p-7 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-extrabold text-[#061F3E]">
                  Proposed and Prospective Collaborators
                </h3>
                <p className="text-xs text-[#1B3553]/75 mt-0.5">
                  Subject to formal consultation, due diligence, safeguarding alignment and mutual agreement.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {lura.collaborators.map((col) => (
                <div
                  key={col.name}
                  className="rounded-2xl border border-[#0A2C56]/10 bg-[#F8FAFC] p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-base font-extrabold text-[#061F3E]">
                      {col.name}
                    </h4>
                    <span className="rounded-full border border-teal-600/25 bg-teal-50 px-2.5 py-0.5 text-[10px] font-extrabold text-teal-800">
                      {col.status_tag}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#1B3553]/85">{col.role}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-50/75 p-4 text-xs leading-relaxed text-amber-950">
              {lura.collaborators_disclaimer}
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION L: MONITORING AND ACCOUNTABILITY (MEAL)
        =================================================================== */}
        <section id="meal" className="scroll-mt-36 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#061F3E]/8 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#061F3E]">
              <BarChart3 className="h-3.5 w-3.5 text-teal-700" />
              <span>Section L · MEAL Framework</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
              Monitoring, Evaluation, Accountability &amp; Learning
            </h2>
            <p className="text-base leading-relaxed text-[#1B3553]">{lura.meal_intro}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {lura.meal_areas.map((area, idx) => (
              <div
                key={area.title}
                className="rounded-2xl border border-[#0A2C56]/10 bg-white p-5 shadow-sm space-y-2"
              >
                <span className="font-mono text-[11px] font-extrabold text-teal-700">
                  MEAL · 0{idx + 1}
                </span>
                <h3 className="font-display text-base font-extrabold text-[#061F3E]">
                  {area.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#1B3553]/85">{area.description}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#0A2C56]/12 bg-white px-5 py-4 text-xs sm:text-sm text-[#1B3553] flex items-start gap-3">
            <Eye className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
            <span>{lura.meal_disclaimer}</span>
          </div>
        </section>

        {/* ===================================================================
            SECTION M: PROGRAMME UPDATES AND RESOURCES
        =================================================================== */}
        <section id="updates" className="scroll-mt-36 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-600/20 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-teal-800">
                <Film className="h-3.5 w-3.5 text-teal-600" />
                <span>Section M · Approved Updates &amp; Materials</span>
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
                Programme Updates &amp; Resources
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/media"
                className="rounded-full border border-[#0A2C56]/15 bg-white px-4 py-2 text-xs font-bold text-[#061F3E] hover:bg-teal-50"
              >
                Media Centre →
              </Link>
              <Link
                href="/resources"
                className="rounded-full border border-[#0A2C56]/15 bg-white px-4 py-2 text-xs font-bold text-[#061F3E] hover:bg-teal-50"
              >
                Resource Library →
              </Link>
            </div>
          </div>

          {/* Configured LURA Update Categories */}
          <div className="flex flex-wrap gap-2">
            {lura.update_categories.map((cat) => (
              <span
                key={cat}
                className="rounded-full border border-[#0A2C56]/12 bg-white px-3.5 py-1.5 text-xs font-bold text-[#061F3E]"
              >
                {cat}
              </span>
            ))}
          </div>

          {relatedMedia.length > 0 || relatedResources.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {relatedMedia.map((m) => (
                <Link
                  key={m.id}
                  href={`/media?item=${m.slug}`}
                  className="group overflow-hidden rounded-3xl border border-[#0A2C56]/10 bg-white shadow-sm hover:shadow-lg transition-all"
                >
                  <img
                    src={m.thumbnail_url || defaultMediaThumb}
                    alt={m.title}
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">
                      {m.category} · {m.language}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-extrabold text-[#061F3E] group-hover:text-teal-700">
                      {m.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#1B3553]/80 line-clamp-2">{m.description}</p>
                  </div>
                </Link>
              ))}
              {relatedResources.map((r) => (
                <a
                  key={r.id}
                  href={`/api/resources/${r.id}/download`}
                  className="group flex flex-col justify-between rounded-3xl border border-[#0A2C56]/10 bg-white p-5 shadow-sm hover:shadow-lg transition-all"
                >
                  <div>
                    <span className="rounded-full bg-[#061F3E] px-2.5 py-0.5 text-[10px] font-bold text-[#F4C430]">
                      {r.category} · {r.file_type}
                    </span>
                    <h3 className="mt-3 font-display text-base font-extrabold text-[#061F3E] group-hover:text-teal-700">
                      {r.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#1B3553]/80 line-clamp-3">{r.summary}</p>
                  </div>
                  <span className="mt-4 text-xs font-extrabold text-teal-700">
                    Download Approved Resource →
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[#0A2C56]/20 bg-white p-8 sm:p-10 text-center space-y-2">
              <p className="font-display text-lg font-extrabold text-[#061F3E]">
                LURA Publications &amp; Updates Feed Ready
              </p>
              <p className="mx-auto max-w-2xl text-xs sm:text-sm leading-relaxed text-[#1B3553]/80">
                Approved LURA announcements, digital safety educational videos, milestones, community engagement updates, and institutional consultation publications appear here automatically once reviewed and published by authorised WE RISE VOICES administrators. Drafts are never published automatically.
              </p>
            </div>
          )}
        </section>

        {/* ===================================================================
            SECTION N: FREQUENTLY ASKED QUESTIONS (13 Approved FAQs)
        =================================================================== */}
        <section id="faq" className="scroll-mt-36 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#061F3E]/8 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#061F3E]">
                <HelpCircle className="h-3.5 w-3.5 text-teal-700" />
                <span>Section N · Clarity &amp; Governance</span>
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#061F3E]">
                Frequently Asked Questions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setExpandAllFaqs((v) => !v)}
              className="rounded-full border border-[#0A2C56]/15 bg-white px-4 py-2 text-xs font-bold text-[#061F3E] hover:bg-teal-50 cursor-pointer"
            >
              {expandAllFaqs ? "Collapse All" : "Expand All Questions"}
            </button>
          </div>

          <div className="space-y-3">
            {lura.faqs.map((faq, idx) => {
              const isOpen = expandAllFaqs || openFaq === idx;
              return (
                <div
                  key={faq.question + idx}
                  className="overflow-hidden rounded-2xl border border-[#0A2C56]/12 bg-white shadow-xs"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      setExpandAllFaqs(false);
                      setOpenFaq(openFaq === idx ? null : idx);
                    }}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <span className="font-display text-base font-extrabold text-[#061F3E]">
                      <span className="mr-2.5 font-mono text-xs text-teal-700">
                        {String(idx + 1).padStart(2, "0")}.
                      </span>
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-teal-700 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#0A2C56]/8 bg-[#F8FAFC]/70 px-6 py-4 text-sm leading-relaxed text-[#1B3553]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ===================================================================
            SECTION O: OFFICIAL CONTACT INFORMATION & INSTITUTIONAL ENQUIRIES
        =================================================================== */}
        <section id="contact" className="scroll-mt-36">
          <div className="overflow-hidden rounded-[2.25rem] border-2 border-[#D4A437]/45 bg-gradient-to-br from-[#041428] via-[#072647] to-[#084A54] p-7 sm:p-11 text-white shadow-2xl">
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#F4C430]/45 bg-[#F4C430]/15 px-4 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FDE68A]">
                  <Mail className="h-3.5 w-3.5 text-[#F4C430]" />
                  <span>Section O · Institutional Contact</span>
                </span>

                <div className="flex items-center gap-3.5">
                  <LuraEmblem className="h-12 w-12 shrink-0" />
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                      {lura.contact.programme_name}
                    </h2>
                    <p className="text-sm font-semibold text-teal-200">
                      {lura.contact.programme_meaning}
                    </p>
                  </div>
                </div>

                <dl className="grid gap-4 sm:grid-cols-2 text-sm pt-2">
                  <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                      Parent Initiative
                    </dt>
                    <dd className="mt-1 font-extrabold text-white">
                      {lura.contact.parent_initiative}
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                      Interim Institutional Host
                    </dt>
                    <dd className="mt-1 font-extrabold text-white">
                      {lura.contact.interim_host}
                    </dd>
                    <dd className="text-xs text-amber-200 font-semibold mt-0.5">
                      CAC Registration: {lura.contact.cac_number}
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                      Location
                    </dt>
                    <dd className="mt-1 font-bold text-white">{lura.contact.location}</dd>
                  </div>
                  <div className="rounded-2xl border border-[#F4C430]/35 bg-[#F4C430]/10 p-4">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">
                      Official Institutional Email
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`mailto:${lura.contact.official_email}`}
                        className="font-extrabold text-white underline decoration-[#F4C430] hover:text-[#F4C430] break-all"
                      >
                        {lura.contact.official_email}
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-5 rounded-3xl border border-white/15 bg-white/[0.07] p-6 sm:p-7 backdrop-blur-md space-y-4">
                <h3 className="font-display text-xl font-extrabold text-white">
                  Institutional Enquiries &amp; Consultations
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
                  Government agencies, child-protection organisations, schools, researchers and prospective partners may contact our programme office through the existing WE RISE VOICES institutional enquiry channels or directly by email.
                </p>
                <div className="flex flex-col gap-2.5 pt-1">
                  <a
                    href={`mailto:${lura.contact.official_email}?subject=${encodeURIComponent("LURA Programme Institutional Enquiry")}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D4A437] px-5 py-3 text-xs font-extrabold text-[#041428] shadow hover:bg-[#F4C430] transition-colors"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Email {lura.contact.official_email}</span>
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-bold text-white hover:bg-white/20 transition-colors"
                  >
                    <span>Use Official WE RISE VOICES Contact Form</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/support"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-teal-300/35 bg-teal-500/15 px-5 py-3 text-xs font-bold text-teal-100 hover:bg-teal-500/25 transition-colors"
                  >
                    <span>Explore Ways to Support Our Work</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <p className="pt-2 border-t border-white/10 text-[11px] leading-relaxed text-amber-200/90">
                  <strong>Safeguarding Reminder:</strong> These channels are for institutional and general programme enquiries only. Do not submit child abuse disclosures or sensitive personal details about children via website forms.
                </p>
              </div>
            </div>
          </div>
        </section>

        <ShareBar
          title={`${lura.full_title} — WE RISE VOICES`}
          text={lura.official_subtitle}
          path={`/programmes/${programme.slug}`}
        />
      </div>
    </div>
  );
}
