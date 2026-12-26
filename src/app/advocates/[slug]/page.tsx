import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  Film,
  GraduationCap,
  Languages,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PublicShell, SampleBadge } from "@/components/PublicShell";
import { AdvocateAvatar } from "@/components/AdvocateAvatar";
import { AdvocateQrCard } from "@/components/AdvocateQrCard";
import { QrVerifiedBanner } from "@/components/QrVerifiedBanner";
import { ShareBar } from "@/components/ShareBar";
import { getAdvocatePortfolio, getPublicAdvocate, getSettings } from "@/lib/queries";
import { EDUCATION_LABELS, LEADERSHIP_LABELS } from "@/lib/types";
import { resolveSiteImages } from "@/lib/site-images";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const adv = await getPublicAdvocate(slug);
  if (!adv) return { title: "Advocate Profile" };
  const ogUrl = `/api/og?type=advocate&slug=${encodeURIComponent(adv.slug)}`;
  const description = `${adv.full_name} is a WE RISE VOICES advocate representing ${adv.lga_name}, ${adv.state}. ${adv.short_bio}`;
  return {
    title: `${adv.full_name} — ${adv.position}`,
    description,
    openGraph: {
      title: `${adv.full_name} — ${adv.position} | WE RISE VOICES`,
      description,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: `${adv.full_name} — WE RISE VOICES` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${adv.full_name} — ${adv.position} | WE RISE VOICES`,
      description,
      images: [ogUrl],
    },
  };
}

export default async function AdvocateProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, advocate] = await Promise.all([
    getSettings(),
    getPublicAdvocate(slug),
  ]);

  if (!advocate) notFound();
  const siteImages = resolveSiteImages(settings);

  const portfolio = await getAdvocatePortfolio(advocate.id);
  const relatedMedia = portfolio.media;
  const relatedEvents = portfolio.events;
  const relatedGalleries = portfolio.galleries;

  return (
    <PublicShell settings={settings}>
      <Suspense fallback={null}>
        <QrVerifiedBanner
          code={advocate.code}
          fullName={advocate.full_name}
          roleLabel={advocate.position}
          status={advocate.status}
          locationLabel={`${advocate.lga_name}, ${advocate.state}`}
        />
      </Suspense>
      {/* Profile Hero Header — Distinct Heritage Gold styling when advocate is an Alumni Fellow */}
      <section
        className={
          advocate.status === "alumni"
            ? "relative overflow-hidden bg-gradient-to-br from-[#051226] via-[#0A2C56] to-[#132E52] text-white py-14 sm:py-20 border-b-4 border-[#F6B828]"
            : "relative overflow-hidden bg-hero-mesh text-white py-14 sm:py-20"
        }
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href={advocate.status === "alumni" ? "/alumni" : "/advocates"}
            className="inline-flex items-center gap-2 text-xs font-bold text-cobalt-200 hover:text-sun-300 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>
              {advocate.status === "alumni" ? "Back to Alumni Network" : "Back to Advocate Directory"}
            </span>
          </Link>

          <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center">
            <AdvocateAvatar
              name={advocate.full_name}
              photoUrl={advocate.photo_url}
              size="xl"
              className={
                advocate.status === "alumni"
                  ? "ring-4 ring-[#F6B828] shadow-[0_0_32px_rgba(246,184,40,0.35)]"
                  : "ring-4 ring-sun-400/60"
              }
            />

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {advocate.status === "alumni" ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6B828] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0A2C56]">
                      <Award className="h-3.5 w-3.5" />
                      <span>Alumni Fellow</span>
                    </span>
                    <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-200">
                      Former {LEADERSHIP_LABELS[advocate.leadership]}
                    </span>
                    {advocate.cohort && (
                      <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-amber-100">
                        {advocate.cohort}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="rounded-full bg-sun-400 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-cobalt-950">
                    {LEADERSHIP_LABELS[advocate.leadership]}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs font-bold text-cobalt-100">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
                  {advocate.code}
                </span>
                <SampleBadge show={settings.show_sample_badges && advocate.is_sample} />
              </div>

              <h1
                className={
                  advocate.status === "alumni"
                    ? "font-serif italic text-4xl font-normal tracking-tight sm:text-5xl text-white"
                    : "font-display text-4xl font-extrabold tracking-tight sm:text-5xl"
                }
              >
                {advocate.full_name}
              </h1>
              <p
                className={
                  advocate.status === "alumni"
                    ? "text-lg font-semibold text-[#F6B828]"
                    : "text-lg font-semibold text-teal-300"
                }
              >
                {advocate.position}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm text-cobalt-100/85">
                <Link
                  href={`/presence/${advocate.lga_id}`}
                  className="inline-flex items-center gap-1.5 hover:text-sun-300 transition-colors"
                >
                  <MapPin className="h-4 w-4 text-sun-400" />
                  <span>
                    {advocate.lga_name}, {advocate.state}
                  </span>
                </Link>
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-teal-400" />
                  <span>{EDUCATION_LABELS[advocate.education_stage]}</span>
                </span>
                {advocate.joined_on && (
                  <span className="text-xs text-cobalt-200/75">
                    Joined {formatDate(advocate.joined_on, { month: "long", year: "numeric" })}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Official QR Verification Card Sidebar */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Left Column: Bio, Interests, Languages, Contributions, Media */}
          <div className="lg:col-span-8 space-y-8">
            <div className="rounded-3xl border border-cobalt-900/10 bg-white p-7 sm:p-9 shadow-sm">
              <h2 className="font-display text-2xl font-extrabold text-cobalt-950">Biography</h2>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-cobalt-900/80">
                {advocate.biography || advocate.short_bio}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {/* Advocacy Interests */}
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm">
                <h3 className="font-display text-lg font-extrabold text-cobalt-950 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-sun-500" />
                  <span>Advocacy Interests</span>
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {advocate.interests.length > 0 ? (
                    advocate.interests.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-cobalt-600/20 bg-cobalt-50 px-3.5 py-1 text-xs font-bold text-cobalt-800"
                      >
                        {tag}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-cobalt-900/60">No areas listed yet.</p>
                  )}
                </div>
              </div>

              {/* Languages Spoken */}
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm">
                <h3 className="font-display text-lg font-extrabold text-cobalt-950 flex items-center gap-2">
                  <Languages className="h-5 w-5 text-teal-600" />
                  <span>Languages Spoken</span>
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {advocate.languages.length > 0 ? (
                    advocate.languages.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-full border border-teal-500/25 bg-teal-50 px-3.5 py-1 text-xs font-bold text-teal-800"
                      >
                        {lang}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-cobalt-900/60">
                      Not displayed publicly for this profile.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Contributions to WE RISE VOICES */}
            {advocate.contributions.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-7 shadow-sm">
                <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2">
                  <Award className="h-6 w-6 text-cobalt-600" />
                  <span>Contributions to WE RISE VOICES</span>
                </h2>
                <ul className="mt-5 space-y-3">
                  {advocate.contributions.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-cobalt-900/80">
                      <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Approved Social Media Links */}
            {advocate.socials.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-7 shadow-sm">
                <h2 className="font-display text-xl font-extrabold text-cobalt-950">
                  Approved Public Channels
                </h2>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {advocate.socials.map((s) => (
                    <a
                      key={s.platform + s.url}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-600/20 bg-cobalt-50 px-4 py-2 text-xs font-bold text-cobalt-800 hover:bg-cobalt-700 hover:text-white transition-colors"
                    >
                      <span>{s.platform}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Published Videos or Stories */}
            {relatedMedia.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-7 shadow-sm">
                <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2 mb-5">
                  <Film className="h-6 w-6 text-coral-500" />
                  <span>Published Videos &amp; Stories</span>
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedMedia.map((m) => (
                    <Link
                      key={m.id}
                      href={`/media?item=${m.slug}`}
                      className="group overflow-hidden rounded-2xl border border-cobalt-900/10 bg-canvas hover:shadow-md transition-all"
                    >
                      <img
                        src={m.thumbnail_url || siteImages.default_media_thumbnail}
                        alt={m.title}
                        className="h-36 w-full object-cover"
                      />
                      <div className="p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                          {m.category}
                        </p>
                        <p className="mt-1 font-display text-sm font-bold text-cobalt-950 group-hover:text-cobalt-600">
                          {m.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Tagged Community Events */}
            {relatedEvents.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-7 shadow-sm">
                <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2 mb-5">
                  <Calendar className="h-6 w-6 text-cobalt-600" />
                  <span>Community Events &amp; Activities</span>
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedEvents.map((ev) => (
                    <Link
                      key={ev.id}
                      href={`/events/${ev.slug}`}
                      className="group rounded-2xl border border-cobalt-900/10 bg-canvas p-4 hover:shadow-md transition-all"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                        {ev.category} · {formatDate(ev.start_date)}
                      </p>
                      <p className="mt-1 font-display text-sm font-extrabold text-cobalt-950 group-hover:text-cobalt-600">
                        {ev.title}
                      </p>
                      <p className="mt-1 text-xs text-cobalt-900/70 line-clamp-2">{ev.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Tagged Field Photo Galleries */}
            {relatedGalleries.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-7 shadow-sm">
                <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2 mb-5">
                  <Camera className="h-6 w-6 text-sun-500" />
                  <span>Field Photo Galleries</span>
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedGalleries.map((gal) => (
                    <Link
                      key={gal.id}
                      href={`/media#gallery-${gal.slug}`}
                      className="group overflow-hidden rounded-2xl border border-cobalt-900/10 bg-canvas hover:shadow-md transition-all"
                    >
                      <img
                        src={gal.photos[0]?.url || siteImages.default_programme_cover}
                        alt={gal.title}
                        className="h-36 w-full object-cover"
                      />
                      <div className="p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                          {gal.photos.length} photos · {formatDate(gal.event_date)}
                        </p>
                        <p className="mt-1 font-display text-sm font-bold text-cobalt-950 group-hover:text-cobalt-600">
                          {gal.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <ShareBar
              title={`${advocate.full_name} — ${advocate.position}`}
              text={`Officially verified WE RISE VOICES advocate representing ${advocate.lga_name}, ${advocate.state}.`}
              path={`/advocates/${advocate.slug}`}
            />
          </div>

          {/* Right Column: Official Advocate QR Code & Verification Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <AdvocateQrCard
              advocate={{
                slug: advocate.slug,
                code: advocate.code,
                full_name: advocate.full_name,
                position: advocate.position,
                lga_name: advocate.lga_name,
                state: advocate.state,
                photo_url: advocate.photo_url,
              }}
            />

            <div className="rounded-2xl border border-cobalt-900/10 bg-sand/80 p-4 text-xs leading-relaxed text-cobalt-900/75">
              <strong className="text-cobalt-950">Privacy & Safeguarding:</strong> Only approved public details appear here. Contact WE RISE VOICES through our official channels for institutional enquiries regarding this advocate.
            </div>
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
