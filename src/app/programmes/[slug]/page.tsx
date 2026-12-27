import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Film,
  Handshake,
  MapPin,
  Target,
} from "lucide-react";
import { PublicShell, SampleBadge } from "@/components/PublicShell";
import { ShareBar } from "@/components/ShareBar";
import { LuraProgrammeView } from "@/components/programmes/LuraProgrammeView";
import { getSession } from "@/lib/auth";
import {
  getLgaNames,
  getProgrammeBySlugForAdmin,
  getPublicMedia,
  getPublicPartners,
  getPublicProgramme,
  getPublicResources,
  getSettings,
} from "@/lib/queries";
import { PROGRAMME_STATUS_LABELS } from "@/lib/types";
import { resolveSiteImages } from "@/lib/site-images";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prg = await getPublicProgramme(slug);
  if (!prg) return { title: "Programme Not Found" };
  const ogUrl = `/api/og?type=programme&slug=${encodeURIComponent(prg.slug)}`;
  const fullTitle =
    prg.slug === "lura" && prg.lura_profile?.full_title
      ? prg.lura_profile.full_title
      : prg.name;
  const description =
    prg.slug === "lura" && prg.lura_profile?.official_subtitle
      ? prg.lura_profile.official_subtitle
      : prg.tagline || prg.description.slice(0, 160);
  return {
    title: fullTitle,
    description,
    openGraph: {
      title: `${fullTitle} | WE RISE VOICES`,
      description,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${fullTitle} | WE RISE VOICES`,
      description,
      images: [ogUrl],
    },
  };
}

export default async function ProgrammeDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const wantsPreview = sp.preview === "1";
  const session = wantsPreview ? await getSession() : null;

  const [settings, publicProgramme, adminProgramme, allMedia, allPartners, allResources, lgaNames] =
    await Promise.all([
      getSettings(),
      getPublicProgramme(slug),
      session ? getProgrammeBySlugForAdmin(slug) : Promise.resolve(null),
      getPublicMedia(),
      getPublicPartners(),
      getPublicResources(),
      getLgaNames(),
    ]);

  const programme = publicProgramme ?? adminProgramme;
  if (!programme) notFound();
  const isDraftPreview = !programme.is_published && Boolean(session);
  const siteImages = resolveSiteImages(settings);

  const relatedMedia = allMedia.filter(
    (m) => m.programme_id === programme.id || programme.media_ids.includes(m.id)
  );
  const relatedPartners = allPartners.filter((p) => programme.partner_ids.includes(p.id));

  if (programme.slug === "lura" || programme.lura_profile) {
    const luraResources = allResources.filter((r) =>
      `${r.title} ${r.summary} ${r.category}`.toLowerCase().includes("lura")
    );
    return (
      <PublicShell settings={settings}>
        <LuraProgrammeView
          programme={programme}
          relatedMedia={relatedMedia}
          relatedResources={luraResources}
          defaultCover={siteImages.default_programme_cover}
          defaultMediaThumb={siteImages.default_media_thumbnail}
          isDraftPreview={isDraftPreview}
        />
      </PublicShell>
    );
  }

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/programmes"
            className="inline-flex items-center gap-2 text-xs font-bold text-cobalt-200 hover:text-sun-300"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Programmes</span>
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-sun-400 px-3.5 py-1 text-xs font-extrabold text-cobalt-950">
                  {PROGRAMME_STATUS_LABELS[programme.status]}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-cobalt-200">
                  <Calendar className="h-3.5 w-3.5" />
                  Published {formatDate(programme.published_at)}
                </span>
                <SampleBadge show={settings.show_sample_badges && programme.is_sample} />
              </div>

              <h1 className="font-display text-4xl font-extrabold sm:text-5xl">
                {programme.name}
              </h1>
              {programme.tagline && (
                <p className="font-serif italic text-2xl text-sun-300">{programme.tagline}</p>
              )}
              {programme.target_audience && (
                <p className="inline-flex items-center gap-2 text-sm text-cobalt-100/85">
                  <Target className="h-4 w-4 text-teal-400 shrink-0" />
                  <span>
                    <strong>Target audience:</strong> {programme.target_audience}
                  </span>
                </p>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
                <img
                  src={programme.cover_image || siteImages.default_programme_cover}
                  alt={programme.name}
                  className="h-64 w-full object-cover sm:h-72"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-8">
            <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 shadow-sm">
              <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
                Programme Overview
              </h2>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-cobalt-900/80">
                {programme.description}
              </p>
            </div>

            {programme.objectives.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 shadow-sm">
                <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
                  Core Objectives
                </h2>
                <ul className="mt-4 space-y-3">
                  {programme.objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-3 text-sm text-cobalt-900/80">
                      <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {programme.activities.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 shadow-sm">
                <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
                  Activities & Milestones
                </h2>
                <div className="mt-5 space-y-4">
                  {programme.activities.map((act, idx) => (
                    <div
                      key={act.title + idx}
                      className="rounded-2xl border border-cobalt-900/8 bg-canvas p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-base font-extrabold text-cobalt-950">
                          {act.title}
                        </h3>
                        {act.date && (
                          <span className="text-xs font-semibold text-teal-700">
                            {formatDate(act.date)}
                          </span>
                        )}
                      </div>
                      {act.description && (
                        <p className="mt-2 text-sm text-cobalt-900/75">{act.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {programme.gallery.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 shadow-sm">
                <h2 className="font-display text-2xl font-extrabold text-cobalt-950 mb-5">
                  Programme Photographs
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {programme.gallery.map((src, i) => (
                    <img
                      key={src + i}
                      src={src}
                      alt={`${programme.name} photograph ${i + 1}`}
                      className="h-52 w-full rounded-2xl object-cover"
                    />
                  ))}
                </div>
              </div>
            )}

            {relatedMedia.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 shadow-sm">
                <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2 mb-5">
                  <Film className="h-6 w-6 text-coral-500" />
                  <span>Related Videos & Media</span>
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
                        className="h-40 w-full object-cover"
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

            <ShareBar
              title={`${programme.name} — WE RISE VOICES`}
              text={programme.tagline || programme.description.slice(0, 120)}
              path={`/programmes/${programme.slug}`}
            />
          </div>

          <aside className="lg:col-span-4 space-y-6">
            {programme.lga_ids.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm">
                <h3 className="font-display text-lg font-extrabold text-cobalt-950 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-sun-500" />
                  <span>Participating LGAs</span>
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {programme.lga_ids.map((id) => (
                    <Link
                      key={id}
                      href={`/presence/${id}`}
                      className="rounded-full bg-cobalt-50 px-3 py-1 text-xs font-bold text-cobalt-800 hover:bg-cobalt-100"
                    >
                      {lgaNames[id] ?? id}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {relatedPartners.length > 0 && (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm">
                <h3 className="font-display text-lg font-extrabold text-cobalt-950 flex items-center gap-2">
                  <Handshake className="h-5 w-5 text-teal-600" />
                  <span>Related Partners</span>
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm font-semibold text-cobalt-900">
                  {relatedPartners.map((p) => (
                    <li key={p.id} className="rounded-xl bg-canvas px-3.5 py-2.5">
                      {p.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-3xl bg-brand-gradient p-7 text-white shadow-xl">
              <h3 className="font-display text-xl font-extrabold">
                Collaborate on this programme
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-cobalt-100/85">
                Institutions, mentors, and partners can support through technical assistance, training, production resources, or co-delivery.
              </p>
              <Link
                href="/support"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-sun-400 px-5 py-3 text-xs font-extrabold text-cobalt-950 hover:bg-sun-300 transition-colors"
              >
                <span>Support Our Work</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
