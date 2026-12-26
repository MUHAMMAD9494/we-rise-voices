import React from "react";
import { PublicShell } from "@/components/PublicShell";
import { HomeClient } from "@/components/HomeClient";
import {
  getExecutiveDirector,
  getLgaSummaries,
  getPublicActiveAdvocates,
  getPublicAlumni,
  getPublicMedia,
  getPublicPartners,
  getPublicProgrammes,
  getSettings,
  getStateSummaries,
  getStats,
} from "@/lib/queries";
import { siteUrl } from "@/lib/utils";

export default async function HomePage() {
  const [settings, executiveDirector, stats, lgas, states, advocates, alumni, media, programmes, partners] =
    await Promise.all([
      getSettings(),
      getExecutiveDirector(),
      getStats(),
      getLgaSummaries(),
      getStateSummaries(),
      getPublicActiveAdvocates(),
      getPublicAlumni(),
      getPublicMedia(),
      getPublicProgrammes(),
      getPublicPartners(),
    ]);

  // JSON-LD Structured Data (Organization)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "WE RISE VOICES",
    slogan: "From Local Voices to Global Impact.",
    url: siteUrl("/"),
    logo: siteUrl("/brand/we-rise-logo-light.png"),
    description: settings.seo.default_description,
    parentOrganization: {
      "@type": "Organization",
      name: settings.parent_org.name,
    },
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Borno State, Nigeria",
    },
  };

  return (
    <PublicShell settings={settings} darkHero>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient
        settings={settings}
        executiveDirector={executiveDirector}
        stats={stats}
        lgas={lgas}
        states={states}
        advocates={advocates}
        alumni={alumni}
        media={media}
        programmes={programmes}
        partners={partners}
      />
    </PublicShell>
  );
}
