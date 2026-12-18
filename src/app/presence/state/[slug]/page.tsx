import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Globe2, MapPin, ShieldCheck, UserCheck, Users } from "lucide-react";
import { PublicShell, SampleBadge } from "@/components/PublicShell";
import { AdvocateAvatar } from "@/components/AdvocateAvatar";
import { AdvocateQrCard } from "@/components/AdvocateQrCard";
import { BornoMap } from "@/components/BornoMap";
import {
  getLgaSummaries,
  getPublicAdvocates,
  getSettings,
  getStateSummaries,
  getStateSummary,
} from "@/lib/queries";
import { EDUCATION_LABELS } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const st = await getStateSummary(slug);
  if (!st) return { title: "State Network Not Found" };
  return {
    title: `${st.official_name} — WE RISE VOICES Network`,
    description: `Explore WE RISE VOICES geographical coverage, state coordination, and youth advocates in ${st.official_name}, Nigeria.`,
  };
}

export default async function StateProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, state, allStates, bornoLgas, allAdvocates] = await Promise.all([
    getSettings(),
    getStateSummary(slug),
    getStateSummaries(),
    getLgaSummaries(),
    getPublicAdvocates(),
  ]);

  if (!state) notFound();

  const stateAdvocates = allAdvocates.filter((a) => a.state_id === state.id);
  const statusLabel =
    state.status === "active"
      ? "Active"
      : state.status === "developing"
      ? "Developing"
      : "Network Development in Progress";

  return (
    <PublicShell settings={settings}>
      <section className="bg-hero-mesh text-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/presence"
            className="inline-flex items-center gap-2 text-xs font-bold text-cobalt-200 hover:text-sun-300"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Interactive Nigeria &amp; Borno Map</span>
          </Link>

          <div className="mt-6 flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-400">
                <Globe2 className="h-4 w-4" />
                <span>{state.zone} · Federal Republic of Nigeria</span>
              </p>
              <h1 className="mt-2 font-display text-4xl font-extrabold uppercase sm:text-5xl">
                {state.official_name}
              </h1>
              {state.summary && (
                <p className="mt-4 max-w-2xl text-base text-cobalt-100/85">{state.summary}</p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded-2xl glass-dark px-5 py-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-cobalt-200/75">
                  Coverage Status
                </p>
                <p className="mt-1 font-display text-base font-extrabold text-teal-300">
                  {statusLabel}
                </p>
              </div>
              <div className="rounded-2xl glass-dark px-5 py-3.5 text-center">
                <p className="text-[10px] font-bold uppercase tracking-wider text-cobalt-200/75">
                  Registered Advocates
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-sun-400">
                  {state.count}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        {/* Coordinator & Local Representation Summary */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-extrabold text-cobalt-950 flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-sun-500" />
              <span>State Coordination</span>
            </h2>
            {state.coordinator ? (
              <div className="mt-4 flex items-center gap-3.5">
                <AdvocateAvatar
                  name={state.coordinator.name}
                  photoUrl={state.coordinator.photo_url}
                  size="sm"
                />
                <div>
                  <p className="font-display text-base font-extrabold text-cobalt-950">
                    {state.coordinator.name}
                  </p>
                  <p className="text-xs font-bold text-teal-600">{state.coordinator.title}</p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-cobalt-900/70">
                No State Coordinator appointed yet. Leadership appointments are published here only once officially confirmed.
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-extrabold text-cobalt-950 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-teal-600" />
              <span>Local Representation</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cobalt-900/75">
              {state.local_representation ||
                "Network Development in Progress — WE RISE VOICES is growing responsibly from Borno State into partner communities across Nigeria."}
            </p>
          </div>
        </div>

        {/* Borno gets its full interactive 27-LGA map directly if visited via /presence/state/borno */}
        {state.id === "borno" && (
          <div className="rounded-[2rem] bg-hero-mesh p-6 sm:p-8 text-white shadow-2xl">
            <BornoMap
              lgas={bornoLgas}
              states={allStates}
              initialLevel="borno"
              showSampleBadges={settings.show_sample_badges}
            />
          </div>
        )}

        {/* Advocates in this State */}
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-cobalt-950 flex items-center gap-2.5 mb-6">
            <Users className="h-6 w-6 text-cobalt-600" />
            <span>Advocates in {state.official_name}</span>
          </h2>

          {stateAdvocates.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stateAdvocates.map((adv) => (
                <div
                  key={adv.id}
                  className="flex flex-col rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm hover:shadow-xl transition-shadow"
                >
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
                    <SampleBadge show={settings.show_sample_badges && adv.is_sample} className="mb-1.5" />
                    <h3 className="font-display text-xl font-extrabold text-cobalt-950">
                      {adv.full_name}
                    </h3>
                    <p className="text-xs font-bold text-teal-600">{adv.position}</p>
                    <p className="mt-1 text-xs text-cobalt-900/60">
                      {adv.lga_name} · {EDUCATION_LABELS[adv.education_stage]}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-cobalt-900/75">{adv.short_bio}</p>
                  </div>
                  <Link
                    href={`/advocates/${adv.slug}`}
                    className="mt-5 inline-flex items-center justify-between rounded-2xl bg-cobalt-50 px-4 py-2.5 text-xs font-bold text-cobalt-800 hover:bg-cobalt-700 hover:text-white transition-colors"
                  >
                    <span>View Advocate Profile</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-cobalt-900/20 bg-white p-10 text-center space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-50 px-4 py-1 text-xs font-bold text-cobalt-800">
                <ShieldCheck className="h-4 w-4 text-teal-600" />
                <span>Network Development in Progress</span>
              </span>
              <h3 className="font-display text-xl font-extrabold text-cobalt-950">
                No registered advocates published in {state.official_name} yet
              </h3>
              <p className="mx-auto max-w-lg text-sm text-cobalt-900/70">
                WE RISE VOICES never invents presence where none exists. If your organisation or youth network would like to collaborate on establishing responsible youth advocacy in {state.name}, we welcome your enquiry.
              </p>
              <div className="pt-2">
                <Link
                  href="/support"
                  className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-3 text-xs font-extrabold text-white hover:bg-cobalt-600"
                >
                  <span>Collaborate to Expand into {state.name}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
