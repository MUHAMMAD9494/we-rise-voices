import React from "react";
import type { Metadata } from "next";
import { Calendar } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { EventsExplorerClient } from "@/components/EventsExplorerClient";
import { WhatsAppChannelBanner } from "@/components/WhatsAppChannelBanner";
import { getPublicEvents, getSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Community Events & Activities",
  description:
    "Explore upcoming youth dialogues, advocacy trainings, town halls, and past community engagements across Borno State and Nigeria.",
};

export default async function EventsPage() {
  const [settings, events] = await Promise.all([getSettings(), getPublicEvents()]);

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-22">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
            <Calendar className="h-3.5 w-3.5" />
            <span>Community Engagements</span>
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
            Events &amp; Activities Calendar
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-cobalt-100/85">
            Track upcoming youth dialogues, storytelling workshops, advocacy trainings, and verified community engagements across Borno State and beyond.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <EventsExplorerClient events={events} />
        <WhatsAppChannelBanner config={settings.whatsapp} />
      </section>
    </PublicShell>
  );
}
