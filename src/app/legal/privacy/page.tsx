import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How WE RISE VOICES collects, protects, and uses information submitted through this platform.",
};

export default async function PrivacyPage() {
  const settings = await getSettings();
  return (
    <PublicShell settings={settings}>
      <section className="bg-hero-mesh text-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Privacy Policy</h1>
          <p className="mt-3 text-sm text-cobalt-100/85">
            WE RISE VOICES · Operated by {settings.parent_org.name}
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 sm:p-10 shadow-sm space-y-6 text-sm leading-relaxed text-cobalt-900/80">
          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              1. Data We Collect
            </h2>
            <p className="mt-2">
              We collect only the information you voluntarily submit through our Contact and Support forms (your name, organisation, email address, and message), as well as advocate profile details submitted with informed consent. We do not use intrusive third-party advertising trackers.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              2. How We Use Information
            </h2>
            <p className="mt-2">
              Enquiry details are used solely to review and respond to your communication, coordinate institutional collaborations, or document programme support. We never sell or rent personal information to third parties.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              3. Embedded Media
            </h2>
            <p className="mt-2">
              Videos in our Media Centre are embedded from external platforms (YouTube privacy-enhanced mode, Facebook, Instagram, TikTok) only when you choose to play them. Those platforms operate under their own privacy policies.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              4. Access & Removal Requests
            </h2>
            <p className="mt-2">
              You may request access to, correction of, or deletion of your personal data at any time through our{" "}
              <Link href="/contact" className="font-bold text-cobalt-700 underline">
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </article>
    </PublicShell>
  );
}
