import React from "react";
import type { Metadata } from "next";
import {
  BookOpen,
  Camera,
  CheckCircle2,
  Cpu,
  FileSearch,
  GraduationCap,
  Handshake,
  Heart,
  Layers,
  Laptop,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Reveal, Stagger, StaggerItem } from "@/components/Motion";
import { getSettings } from "@/lib/queries";
import { resolveSiteImages } from "@/lib/site-images";

export const metadata: Metadata = {
  title: "Support Our Work",
  description:
    "Discover 11 meaningful ways institutions, professionals, and partners can support WE RISE VOICES beyond financial contributions.",
};

const SUPPORT_ICONS = [
  Handshake,
  Cpu,
  GraduationCap,
  BookOpen,
  Camera,
  Laptop,
  Truck,
  FileSearch,
  BookOpen,
  Layers,
  Wallet,
];

export default async function SupportPage() {
  const settings = await getSettings();

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
                <Heart className="h-3.5 w-3.5" />
                <span>Support WE RISE VOICES</span>
              </span>
              <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl lg:text-6xl">
                Support Our Work
              </h1>
              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-cobalt-100/85">
                {settings.support.intro}
              </p>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-teal-400/35 bg-teal-500/15 px-4 py-2.5 text-xs font-semibold text-teal-100">
                <CheckCircle2 className="h-4 w-4 text-teal-300 shrink-0" />
                <span>Support is not limited to financial contributions — expertise, mentorship, equipment and partnership matter just as much.</span>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
                <img
                  src={resolveSiteImages(settings).support_banner}
                  alt="Mentorship and collaboration at WE RISE VOICES"
                  className="h-72 w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-20">
        {/* Ways to Support — All 11 Categories */}
        <div>
          <Reveal className="max-w-2xl mb-10">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-600">
              11 Pathways to Impact
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-cobalt-950 sm:text-4xl">
              Ways to Support
            </h2>
          </Reveal>

          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {settings.support.support_types.map((label, idx) => {
              const Icon = SUPPORT_ICONS[idx % SUPPORT_ICONS.length];
              return (
                <StaggerItem key={label}>
                  <div className="flex items-start gap-4 rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm hover:border-cobalt-600/30 hover:shadow-md transition-all">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cobalt-50 text-cobalt-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-bold text-teal-600">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-base font-extrabold text-cobalt-950">
                        {label}
                      </h3>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>

        {/* How Institutions Can Collaborate */}
        <Reveal>
          <div className="rounded-[2rem] bg-sand/90 border border-cobalt-900/10 p-8 sm:p-12">
            <div className="max-w-2xl mb-8">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-cobalt-700">
                Institutional Engagement
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-cobalt-950">
                How Institutions Collaborate With Us
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {settings.support.collaboration_steps.map((step, i) => (
                <div key={step.title} className="rounded-2xl bg-white p-6 shadow-sm border border-cobalt-900/8">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-cobalt-700 font-display text-sm font-extrabold text-sun-400">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-cobalt-950">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-cobalt-900/75">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Financial Support Policy (Strictly Verified, Never Fictional) + Support Form */}
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl border border-cobalt-900/10 bg-white p-7 shadow-sm">
              <h3 className="font-display text-xl font-extrabold text-cobalt-950 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-teal-600" />
                <span>Financial Support Transparency</span>
              </h3>
              {settings.support.financial_enabled && settings.support.financial_details ? (
                <div className="mt-3 space-y-3 text-sm text-cobalt-900/80">
                  <p className="whitespace-pre-line">{settings.support.financial_details}</p>
                  {settings.support.financial_verified_note && (
                    <p className="rounded-xl bg-teal-50 p-3 text-xs font-semibold text-teal-800">
                      {settings.support.financial_verified_note}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-cobalt-900/75">
                  We do not publish unverified online donation accounts. Organisations or individuals wishing to provide financial grants or programme sponsorship are invited to use the support form so our administrative leadership can share verified institutional documentation directly.
                </p>
              )}
            </div>

            <div className="rounded-3xl bg-brand-gradient p-7 text-white shadow-xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
                Governance & Accountability
              </p>
              <p className="mt-2 font-display text-xl font-extrabold">
                Backed by {settings.parent_org.name}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-cobalt-100/85">
                Every institutional partnership is documented with clear deliverables, safeguarding standards, and transparent reporting.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-cobalt-900/10 bg-white p-7 sm:p-9 shadow-lg">
            <EnquiryForm
              defaultType="support"
              supportTypes={settings.support.support_types}
              heading="Offer Support or Propose a Collaboration"
              submitLabel="Submit Support Enquiry"
            />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
