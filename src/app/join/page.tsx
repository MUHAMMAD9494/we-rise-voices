import React from "react";
import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck, Sparkles, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { AdvocateApplicationForm } from "@/components/AdvocateApplicationForm";
import { getLgaSummaries, getSettings, getStateSummaries } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Become an Advocate",
  description:
    "Apply to join the WE RISE VOICES youth advocacy network across Borno State's 27 LGAs and Nigeria.",
};

export default async function JoinAdvocatePage() {
  const [settings, lgaSummaries, stateSummaries] = await Promise.all([
    getSettings(),
    getLgaSummaries(),
    getStateSummaries(),
  ]);

  const states = stateSummaries
    .map((s) => ({ id: s.id, official_name: s.official_name, zone: s.zone }))
    .sort((a, b) => (a.id === "borno" ? -1 : b.id === "borno" ? 1 : a.official_name.localeCompare(b.official_name)));
  const lgas = lgaSummaries
    .map((l) => ({ id: l.id, official_name: l.official_name }))
    .sort((a, b) => a.official_name.localeCompare(b.official_name));

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-22">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
            <Users className="h-3.5 w-3.5" />
            <span>Join the Network</span>
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
            Become a WE RISE VOICES Advocate
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-cobalt-100/85">
            Are you a young changemaker, storyteller, or community leader in Borno State or across Nigeria? Apply to join our verified network advancing constructive, evidence-informed advocacy.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8">
            <AdvocateApplicationForm
              states={states}
              lgas={lgas}
              interestOptions={settings.interest_options}
              languageOptions={settings.media_languages}
            />
          </div>

          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="rounded-3xl bg-brand-gradient p-7 text-white shadow-xl space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-400/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sun-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>What Advocates Receive</span>
              </span>
              <ul className="space-y-3 text-xs leading-relaxed text-cobalt-100/90">
                {[
                  "Training in responsible, evidence-informed advocacy and digital storytelling.",
                  "Official verified WE RISE VOICES profile and scannable QR credential.",
                  "Mentorship and production collaboration supported by MBG Dynamic Production Limited.",
                  "Connection with fellow youth leaders across Borno's 27 LGAs and beyond.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-sun-300 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-3">
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-700">
                <ShieldCheck className="h-4 w-4" />
                <span>Safeguarding First</span>
              </p>
              <p className="text-xs leading-relaxed text-cobalt-900/75">
                All applications are reviewed confidentially. For applicants under 18, verified parental or legal guardian consent is strictly required before any public profile or photograph is ever displayed.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
