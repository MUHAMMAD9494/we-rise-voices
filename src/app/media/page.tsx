import React from "react";
import type { Metadata } from "next";
import { Film } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { MediaCentreClient } from "@/components/MediaCentreClient";
import { FieldGalleriesSection } from "@/components/FieldGalleriesSection";
import { WhatsAppChannelBanner } from "@/components/WhatsAppChannelBanner";
import {
  getLgaNames,
  getPublicGalleries,
  getPublicMedia,
  getPublicProgrammes,
  getSettings,
} from "@/lib/queries";
import { resolveSiteImages } from "@/lib/site-images";

export const metadata: Metadata = {
  title: "Media, Videos & Stories",
  description:
    "Official WE RISE VOICES digital media centre — advocacy videos, educational campaigns, community stories, documentaries, and interviews.",
};

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ item?: string }>;
}) {
  const sp = await searchParams;
  const [settings, media, programmes, lgaNames, galleries] = await Promise.all([
    getSettings(),
    getPublicMedia(),
    getPublicProgrammes(),
    getLgaNames(),
    getPublicGalleries(),
  ]);

  const programmeNames = Object.fromEntries(
    programmes.map((p) => [p.id, { name: p.name, slug: p.slug }])
  );

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
            <Film className="h-3.5 w-3.5" />
            <span>Official Digital Media Centre</span>
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold sm:text-5xl lg:text-6xl">
            Media, Videos & Stories
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-cobalt-100/85">
            Watch advocacy campaigns, documentaries, community interviews, and short-form explainers embedded seamlessly from YouTube, Facebook, Instagram, and TikTok.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        <MediaCentreClient
          items={media}
          categories={settings.media_categories}
          lgaNames={lgaNames}
          programmeNames={programmeNames}
          initialSlug={sp.item}
          showSampleBadges={settings.show_sample_badges}
          fallbackThumb={resolveSiteImages(settings).default_media_thumbnail}
        />
        <FieldGalleriesSection galleries={galleries} />
        <WhatsAppChannelBanner config={settings.whatsapp} />
      </section>
    </PublicShell>
  );
}
