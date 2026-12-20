import React from "react";
import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ResourcesClient } from "@/components/ResourcesClient";
import { getPublicResources, getSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Resources, Reports & Press Kit",
  description:
    "Download official WE RISE VOICES annual reports, policy briefs, safeguarding documents, advocacy toolkits, and official press kit assets.",
  openGraph: {
    title: "Resources, Reports & Press Kit | WE RISE VOICES",
    description:
      "Official press kit, institutional reports, safeguarding documents, and multilingual advocacy toolkits.",
    images: [{ url: "/api/og?type=home", width: 1200, height: 630 }],
  },
};

export default async function ResourcesPage() {
  const [settings, resources] = await Promise.all([getSettings(), getPublicResources()]);

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-22">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Institutional Publications &amp; Press Kit</span>
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
            Resource Library &amp; Press Kit
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-cobalt-100/85">
            Official publications, activity reports, safeguarding guidance, multilingual advocacy toolkits, and verified brand assets for partners, donors, researchers, and journalists.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <ResourcesClient resources={resources} settings={settings} />
      </section>
    </PublicShell>
  );
}
