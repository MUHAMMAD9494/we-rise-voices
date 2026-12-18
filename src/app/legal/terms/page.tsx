import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms governing the use of the WE RISE VOICES official website and digital materials.",
};

export default async function TermsPage() {
  const settings = await getSettings();
  return (
    <PublicShell settings={settings}>
      <section className="bg-hero-mesh text-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Terms of Use</h1>
          <p className="mt-3 text-sm text-cobalt-100/85">
            WE RISE VOICES · A programme of {settings.parent_org.name}
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 sm:p-10 shadow-sm space-y-6 text-sm leading-relaxed text-cobalt-900/80">
          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              1. Acceptable Use
            </h2>
            <p className="mt-2">
              This website is the official digital headquarters of WE RISE VOICES. Visitors agree to use the platform lawfully and respectfully, and not to scrape advocate information, impersonate advocates, or attempt unauthorised access to administrative systems.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              2. Intellectual Property & Brand Identity
            </h2>
            <p className="mt-2">
              The WE RISE VOICES name, logo, and original storytelling assets — alongside the {settings.parent_org.name} brand identity — may not be reproduced in a manner that implies endorsement or misrepresents the programme without prior written approval.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              3. Geographic Boundary Data
            </h2>
            <p className="mt-2">
              Borno State LGA boundaries on our interactive map are derived from GRID3 Nigeria / geoBoundaries open datasets (CC BY 4.0) and are provided for informational civic mapping purposes.
            </p>
          </section>
        </div>
      </article>
    </PublicShell>
  );
}
