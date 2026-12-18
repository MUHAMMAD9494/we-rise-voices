import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Safeguarding Policy",
  description:
    "WE RISE VOICES Youth Safeguarding and Protection Policy — consent standards, protection of minors, and dignified storytelling.",
};

export default async function SafeguardingPage() {
  const settings = await getSettings();
  return (
    <PublicShell settings={settings}>
      <section className="bg-hero-mesh text-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-sun-400/15 border border-sun-400/35 px-4 py-1 text-xs font-bold uppercase tracking-widest text-sun-300">
            <ShieldCheck className="h-4 w-4" />
            <span>Governance & Protection</span>
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold sm:text-5xl">
            Safeguarding Policy
          </h1>
          <p className="mt-3 text-sm text-cobalt-100/85">
            WE RISE VOICES · A programme of {settings.parent_org.name}
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-cobalt-900/10 bg-white p-8 sm:p-10 shadow-sm space-y-6 text-sm leading-relaxed text-cobalt-900/80">
          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              1. Our Safeguarding Commitment
            </h2>
            <p className="mt-2">
              WE RISE VOICES works with young people across Borno State, including advocates who may be under 18 years of age. The safety, dignity, privacy, and wellbeing of every advocate and community contributor takes absolute precedence over visibility or publicity.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              2. Informed Consent & Parental/Guardian Approval
            </h2>
            <ul className="mt-2 list-disc pl-5 space-y-1.5">
              <li>No advocate profile, biography, or photograph is published without documented informed consent.</li>
              <li>For any advocate under 18 years of age, written parental or legal guardian consent is mandatory before any public profile or photograph can be published. Our platform technically blocks public publication unless guardian consent is recorded.</li>
              <li>Consent may be withdrawn at any time; upon request, an administrator will immediately unpublish or restrict the profile.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              3. Strictly Prohibited Public Data
            </h2>
            <p className="mt-2">
              WE RISE VOICES never publishes sensitive personal data on public pages, including precise school locations, residential addresses, personal telephone numbers, private email addresses, identity document numbers, or safeguarding assessment notes.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              4. Ethical Storytelling — &ldquo;Amplify, Not Attack.&rdquo;
            </h2>
            <p className="mt-2">
              All videos, interviews, and community stories must uphold human dignity, verify facts before publication, avoid exposing vulnerable individuals to harm or stigma, and refrain from partisan attacks or hate speech.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold text-cobalt-950">
              5. Raising a Concern
            </h2>
            <p className="mt-2">
              If you have a safeguarding question or wish to request immediate profile removal or update, please reach our team via the{" "}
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
