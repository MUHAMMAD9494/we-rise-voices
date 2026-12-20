import React from "react";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { VerifyPortalClient } from "@/components/VerifyPortalClient";
import { getSettings, verifyCredential } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Verify Official ID Card",
  description:
    "Verify the authenticity and active status of any WE RISE VOICES advocate or leadership ID card using its unique credential code.",
};

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const sp = await searchParams;
  const initialCode = (sp.code || "").trim();
  const [settings, initialResult] = await Promise.all([
    getSettings(),
    initialCode ? verifyCredential(initialCode) : Promise.resolve(null),
  ]);

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-22">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Official Credential Verification</span>
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
            Verify an ID Card
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-cobalt-100/85">
            Institutions, community leaders, schools, and partners can confirm the active status of any WE RISE VOICES advocate or Executive Leadership credential in real time.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <VerifyPortalClient initialCode={initialCode} initialResult={initialResult} />
      </section>
    </PublicShell>
  );
}
