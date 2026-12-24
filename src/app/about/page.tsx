import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Eye,
  Handshake,
  HeartHandshake,
  Megaphone,
  Scale,
  ShieldCheck,
  Sunrise,
  Target,
  UserRound,
  Users,
} from "lucide-react";
import { PublicShell, SampleBadge } from "@/components/PublicShell";
import { MbgLogo } from "@/components/BrandLogos";
import { Reveal, Stagger, StaggerItem } from "@/components/Motion";
import { getExecutiveDirector, getSettings } from "@/lib/queries";
import { resolveSiteImages } from "@/lib/site-images";

export const metadata: Metadata = {
  title: "About Us — Mission, Vision & Values",
  description:
    "Learn about WE RISE VOICES, our mission, vision, core values, our 'Amplify, Not Attack.' philosophy, and parent organisation MBG Dynamic Production Limited.",
};

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  ShieldCheck,
  Scale,
  Users,
  HeartHandshake,
  Megaphone,
  Sunrise,
  Eye,
  Handshake,
};

const VALUE_ACCENTS = [
  "bg-cobalt-50 text-cobalt-700 border-cobalt-200/70",
  "bg-teal-50 text-teal-700 border-teal-200/70",
  "bg-sun-50 text-amber-800 border-sun-300/70",
  "bg-rose-50 text-coral-600 border-rose-200/70",
];

export default async function AboutPage() {
  const [settings, director] = await Promise.all([getSettings(), getExecutiveDirector()]);
  const siteImages = resolveSiteImages(settings);

  return (
    <PublicShell settings={settings}>
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden bg-hero-mesh text-white py-20 sm:py-28">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
                <Sunrise className="h-3.5 w-3.5" />
                <span>About WE RISE VOICES</span>
              </span>
              <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
                Carrying local youth voices{" "}
                <span className="font-serif italic font-normal text-gradient-sun">
                  with integrity and purpose.
                </span>
              </h1>
              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-cobalt-100/85">
                {settings.about.intro}
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
                <img
                  src={siteImages.about_banner}
                  alt="Youth dialogue hosted by WE RISE VOICES"
                  className="h-72 w-full object-cover sm:h-80"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Showcase */}
      <section id="mission-vision" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="relative h-full overflow-hidden rounded-[2rem] bg-brand-gradient p-8 sm:p-10 text-white shadow-xl">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-sun-400/20 blur-2xl"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
                  <Target className="h-3.5 w-3.5" />
                  <span>Our Mission</span>
                </span>
                <p className="mt-6 font-display text-2xl sm:text-3xl font-bold leading-snug">
                  {settings.mission}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative h-full overflow-hidden rounded-[2rem] border border-cobalt-900/12 bg-white p-8 sm:p-10 shadow-xl">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-12 -bottom-12 h-48 w-48 rounded-full bg-teal-400/15 blur-2xl"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
                  <Compass className="h-3.5 w-3.5" />
                  <span>Our Vision</span>
                </span>
                <p className="mt-6 font-display text-2xl sm:text-3xl font-bold leading-snug text-cobalt-950">
                  {settings.vision}
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Organisational Story Pillars */}
        <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            { title: "Who We Are", body: settings.about.who_we_are, accent: "border-t-cobalt-600" },
            { title: "What We Do", body: settings.about.what_we_do, accent: "border-t-teal-500" },
            { title: "Why We Exist", body: settings.about.why_we_exist, accent: "border-t-sun-400" },
            { title: "Our Approach to Advocacy", body: settings.about.approach, accent: "border-t-coral-500" },
            { title: "Responsible Storytelling", body: settings.about.storytelling, accent: "border-t-cobalt-700" },
          ].map((block) => (
            <StaggerItem key={block.title}>
              <div
                className={`h-full rounded-3xl border border-cobalt-900/10 border-t-4 ${block.accent} bg-white p-7 shadow-sm`}
              >
                <h2 className="font-display text-xl font-extrabold text-cobalt-950">
                  {block.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-cobalt-900/75">{block.body}</p>
              </div>
            </StaggerItem>
          ))}

          <StaggerItem>
            <div className="flex h-full flex-col justify-between rounded-3xl bg-sand p-7 border border-cobalt-900/10">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cobalt-700">
                  Youth Protection First
                </p>
                <h2 className="mt-2 font-display text-xl font-extrabold text-cobalt-950">
                  Safeguarding & Consent
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-cobalt-900/75">
                  Every public advocate profile and story follows strict consent protocols — including documented parental or guardian consent for young people under 18.
                </p>
              </div>
              <Link
                href="/legal/safeguarding"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-cobalt-700 hover:text-teal-600"
              >
                <span>Read Safeguarding Policy</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </StaggerItem>
        </Stagger>
      </section>

      {/* Philosophy: "Amplify, Not Attack." */}
      <section className="bg-cobalt-950 py-20 sm:py-24 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/40 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
              Our Philosophy
            </span>
            <h2 className="mt-4 font-display text-4xl font-extrabold sm:text-6xl">
              &ldquo;<span className="text-gradient-sun">{settings.philosophy.title}</span>&rdquo;
            </h2>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-cobalt-100/85">
              {settings.philosophy.body}
            </p>
          </Reveal>

          <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {settings.philosophy.principles.map((p, i) => (
              <StaggerItem key={p.title}>
                <div className="h-full rounded-3xl border border-white/12 bg-white/[0.06] p-6 backdrop-blur-md">
                  <span className="font-mono text-xs font-bold text-sun-400">0{i + 1}</span>
                  <h3 className="mt-2 font-display text-xl font-bold text-white">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cobalt-100/80">{p.description}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 8 Core Values */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl mb-12">
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-600">
            What Guides Us
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-cobalt-950 sm:text-4xl lg:text-5xl">
            Our Core Values
          </h2>
        </Reveal>

        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {settings.values.map((val, idx) => {
            const Icon = ICON_MAP[val.icon] ?? ShieldCheck;
            const tone = VALUE_ACCENTS[idx % VALUE_ACCENTS.length];
            return (
              <StaggerItem key={val.title}>
                <div className="group h-full rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border ${tone}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-cobalt-950">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-cobalt-900/75">
                    {val.description}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>

        {/* Executive Director Leadership Spotlight */}
        <Reveal className="mt-20">
          <div className="overflow-hidden rounded-[2rem] border border-cobalt-900/10 bg-hero-mesh text-white shadow-2xl">
            <div className="grid gap-8 p-8 sm:p-12 lg:grid-cols-12 items-center">
              <div className="lg:col-span-4 flex justify-center">
                <div className="w-52 sm:w-60 aspect-[4/5] overflow-hidden rounded-3xl border-2 border-sun-400/55 bg-cobalt-900/75 shadow-xl">
                  {director.photo_url ? (
                    <img
                      src={director.photo_url}
                      alt={`Portrait of ${director.full_name}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-5 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-sun-400/40 bg-sun-400/15 text-sun-300">
                        <UserRound className="h-8 w-8" />
                      </div>
                      <p className="text-[11px] text-cobalt-200/80">
                        Portrait placeholder
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-sun-400/40 bg-sun-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
                    Leadership
                  </span>
                  <SampleBadge show={director.is_placeholder} />
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
                  {director.full_name}
                </h2>
                <p className="text-sm font-bold uppercase tracking-wider text-teal-300">
                  {director.designation}
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-cobalt-100/85 line-clamp-4">
                  {director.biography}
                </p>
                <div className="pt-2">
                  <Link
                    href="/about/executive-director"
                    className="inline-flex items-center gap-2 rounded-full bg-sun-400 px-6 py-3 text-xs sm:text-sm font-extrabold text-cobalt-950 shadow-lg hover:bg-sun-300 transition-colors"
                  >
                    <span>Read Executive Director&apos;s Full Profile &amp; Welcome Message</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Parent Organisation Institutional Attribution */}
        <Reveal className="mt-20">
          <div className="rounded-[2rem] border border-cobalt-900/10 bg-white p-8 sm:p-12 shadow-lg">
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-4 flex flex-col items-start gap-4">
                <span className="rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
                  Parent Organisation
                </span>
                <MbgLogo variant="light" size="lg" />
              </div>
              <div className="lg:col-span-8 space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-cobalt-950">
                  {settings.parent_org.name}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-cobalt-900/80">
                  {settings.parent_org.description}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/partners"
                    className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-cobalt-600 transition-colors"
                  >
                    <span>Explore Our Partnerships</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/support"
                    className="inline-flex items-center gap-2 rounded-full border border-cobalt-900/15 px-5 py-2.5 text-xs font-bold text-cobalt-900 hover:bg-sand transition-colors"
                  >
                    <span>Collaborate With Us</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
