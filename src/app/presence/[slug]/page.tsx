import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Award, Film, MapPin, UserCheck, Users } from "lucide-react";
import { PublicShell, SampleBadge } from "@/components/PublicShell";
import { AdvocateAvatar } from "@/components/AdvocateAvatar";
import { AdvocateQrCard } from "@/components/AdvocateQrCard";
import { getLgaSummary, getPublicActiveAdvocates, getPublicAlumni, getPublicMedia, getSettings } from "@/lib/queries";
import { resolveSiteImages } from "@/lib/site-images";
import { COVERAGE_LABELS, EDUCATION_LABELS } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lga = await getLgaSummary(slug);
  if (!lga) return { title: "LGA Not Found" };
  return {
    title: `${lga.official_name} — Borno State Presence`,
    description: `WE RISE VOICES advocates and community engagement in ${lga.official_name}, Borno State, Nigeria.`,
  };
}

export default async function LgaProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, lga, allAdvocates, allAlumni, allMedia] = await Promise.all([
    getSettings(),
    getLgaSummary(slug),
    getPublicActiveAdvocates(),
    getPublicAlumni(),
    getPublicMedia(),
  ]);

  if (!lga) notFound();

  const lgaAdvocates = allAdvocates.filter((a) => a.lga_id === lga.id);
  const lgaAlumni = allAlumni.filter((a) => a.lga_id === lga.id);
  const lgaMedia = allMedia.filter((m) => m.lga_id === lga.id);

  return (
    <PublicShell settings={settings}>
      <section className="bg-hero-mesh text-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/presence"
            className="inline-flex items-center gap-2 text-xs font-bold text-cobalt-200 hover:text-sun-300 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All 27 Borno State LGAs</span>
          </Link>

          <div className="mt-6 flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-400">
                <MapPin className="h-4 w-4" />
                <span>Borno State, Nigeria</span>
              </p>
              <h1 className="mt-2 font-display text-4xl font-extrabold uppercase sm:text-5xl">
                {lga.official_name}
              </h1>
              {lga.summary && (
                <p className="mt-4 max-w-2xl text-base text-cobalt-100/85">{lga.summary}</p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded-2xl glass-dark px-5 py-3.5 text-center">
                <p className="text-[10px] font-bold uppercase tracking-wider text-cobalt-200/75">
                  Coverage Status
                </p>
                <p className="mt-1 font-display text-lg font-extrabold text-teal-300">
                  {COVERAGE_LABELS[lga.status]}
                </p>
              </div>
              <div className="rounded-2xl glass-dark px-5 py-3.5 text-center">
                <p className="text-[10px] font-bold uppercase tracking-wider text-cobalt-200/75">
                  Published Advocates
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-sun-400">
                  {lga.count}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-cobalt-950 flex items-center gap-2.5">
              <Users className="h-6 w-6 text-cobalt-600" />
              <span>Advocates in {lga.name}</span>
            </h2>
            <Link
              href={`/advocates?lga=${lga.id}`}
              className="text-sm font-bold text-cobalt-700 hover:text-teal-600"
            >
              Filter in Main Directory →
            </Link>
          </div>

          {lgaAdvocates.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {lgaAdvocates.map((adv) => (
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
                    <div className="flex flex-wrap gap-1.5 mb-1.5">
                      {lga.lead?.slug === adv.slug && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sun-100 px-2.5 py-0.5 text-[10px] font-bold text-cobalt-950">
                          <UserCheck className="h-3 w-3 text-sun-600" />
                          Lead Advocate
                        </span>
                      )}
                      <SampleBadge show={settings.show_sample_badges && adv.is_sample} />
                    </div>
                    <h3 className="font-display text-xl font-extrabold text-cobalt-950">
                      {adv.full_name}
                    </h3>
                    <p className="text-xs font-bold text-teal-600">{adv.position}</p>
                    <p className="mt-1 text-xs text-cobalt-900/60">
                      {EDUCATION_LABELS[adv.education_stage]}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-cobalt-900/75">
                      {adv.short_bio}
                    </p>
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
            <div className="rounded-3xl border border-dashed border-cobalt-900/20 bg-white p-10 text-center">
              <p className="font-display text-lg font-bold text-cobalt-900">
                No published advocates in {lga.official_name} yet.
              </p>
              <p className="mt-2 text-sm text-cobalt-900/65 max-w-lg mx-auto">
                Interested in supporting youth advocacy outreach or partnerships in {lga.name}? Reach out to our team.
              </p>
              <Link
                href="/support"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-3 text-xs font-bold text-white hover:bg-cobalt-600"
              >
                <span>Support Coverage in {lga.name}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {lgaAlumni.length > 0 && (
          <div className="rounded-[2rem] border-2 border-amber-500/30 bg-[#FDFAF3] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="font-display text-2xl font-extrabold text-[#0A2C56] flex items-center gap-2.5">
                <Award className="h-6 w-6 text-amber-600" />
                <span>Alumni Fellows from {lga.name}</span>
              </h2>
              <Link
                href="/alumni"
                className="text-xs sm:text-sm font-extrabold text-amber-800 hover:underline"
              >
                Explore Full Alumni Network →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {lgaAlumni.map((alum) => (
                <Link
                  key={alum.id}
                  href={`/advocates/${alum.slug}`}
                  className="group flex items-center gap-4 rounded-2xl border border-amber-500/25 bg-white p-4 shadow-sm hover:border-amber-500/60 hover:shadow-md transition-all"
                >
                  <div className="rounded-2xl p-0.5 bg-gradient-to-br from-[#F6B828] to-[#B48A36] shrink-0">
                    <AdvocateAvatar name={alum.full_name} photoUrl={alum.photo_url} size="sm" />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-[#0A2C56] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#F6B828]">
                      Alumni Fellow
                    </span>
                    <p className="mt-1 font-serif italic text-lg text-[#0A2C56] group-hover:text-amber-800 truncate">
                      {alum.full_name}
                    </p>
                    <p className="text-[11px] font-bold text-amber-800 truncate">{alum.position}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {lgaMedia.length > 0 && (
          <div>
            <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2.5 mb-6">
              <Film className="h-6 w-6 text-coral-500" />
              <span>Stories & Media from {lga.name}</span>
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {lgaMedia.map((m) => (
                <Link
                  key={m.id}
                  href={`/media?item=${m.slug}`}
                  className="group overflow-hidden rounded-3xl border border-cobalt-900/10 bg-white shadow-sm hover:shadow-lg transition-all"
                >
                  <img
                    src={m.thumbnail_url || resolveSiteImages(settings).default_media_thumbnail}
                    alt={m.title}
                    className="h-44 w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="p-5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-600">
                      {m.category}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-extrabold text-cobalt-950">
                      {m.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs text-cobalt-900/75">{m.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
