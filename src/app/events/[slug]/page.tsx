import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ExternalLink, MapPin, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { EventRsvpForm } from "@/components/EventRsvpForm";
import { ShareBar } from "@/components/ShareBar";
import { WhatsAppChannelBanner } from "@/components/WhatsAppChannelBanner";
import { getPublicEvent, getSettings } from "@/lib/queries";
import { EVENT_STATUS_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ev = await getPublicEvent(slug);
  if (!ev) return { title: "Event" };
  const ogUrl = `/api/og?type=event&slug=${encodeURIComponent(ev.slug)}`;
  return {
    title: ev.title,
    description: ev.summary,
    openGraph: {
      title: `${ev.title} | WE RISE VOICES`,
      description: ev.summary,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: ev.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${ev.title} | WE RISE VOICES`,
      description: ev.summary,
      images: [ogUrl],
    },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, event] = await Promise.all([getSettings(), getPublicEvent(slug)]);
  if (!event) notFound();

  const canRsvp = event.registration_open && (event.status === "upcoming" || event.status === "ongoing");

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-14 sm:py-20">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-xs font-bold text-cobalt-200 hover:text-sun-300"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Events Calendar</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sun-400 px-3.5 py-1 text-xs font-extrabold text-cobalt-950">
              {event.category}
            </span>
            <span className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold text-teal-300">
              {EVENT_STATUS_LABELS[event.status]}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold max-w-4xl leading-tight">
            {event.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-cobalt-100/90">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-sun-400" />
              <span>
                {formatDate(event.start_date)}
                {event.end_date ? ` – ${formatDate(event.end_date)}` : ""}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-teal-400" />
              <span>
                {event.location_label}
                {event.lga_name ? ` · ${event.lga_name}, ${event.state_name}` : ` · ${event.state_name}`}
              </span>
            </span>
            {event.attendance_count !== null && (
              <span className="inline-flex items-center gap-1.5 text-sun-300 font-bold">
                <Users className="h-4 w-4" />
                <span>{event.attendance_count} verified participants</span>
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-6">
            {event.cover_image && (
              <div className="overflow-hidden rounded-3xl border border-cobalt-900/10 bg-white shadow-sm">
                <img src={event.cover_image} alt={event.title} className="w-full max-h-[420px] object-cover" />
              </div>
            )}
            <div className="rounded-3xl border border-cobalt-900/10 bg-white p-7 sm:p-9 shadow-sm space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-cobalt-950">About This Activity</h2>
              <p className="text-base font-medium text-cobalt-900/85 leading-relaxed">{event.summary}</p>
              {event.description && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-cobalt-900/75 pt-2 border-t border-cobalt-900/10">
                  {event.description}
                </p>
              )}
            </div>
            <ShareBar
              title={event.title}
              text={`${formatDate(event.start_date)} · ${event.location_label}`}
              path={`/events/${event.slug}`}
            />
            <WhatsAppChannelBanner config={settings.whatsapp} compact />
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            {canRsvp ? (
              event.registration_url ? (
                <div className="rounded-3xl border border-cobalt-900/12 bg-white p-6 shadow-md space-y-3">
                  <h3 className="font-display text-lg font-extrabold text-cobalt-950">External Registration</h3>
                  <p className="text-xs text-cobalt-900/70">Register for this event through our official registration link.</p>
                  <a
                    href={event.registration_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cobalt-700 px-5 py-3 text-xs font-extrabold text-white hover:bg-cobalt-600"
                  >
                    <span>Open Registration Link</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <EventRsvpForm slug={event.slug} eventTitle={event.title} />
              )
            ) : (
              <div className="rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-2">
                <p className="font-display text-base font-extrabold text-cobalt-950">
                  {event.status === "completed" ? "Activity Completed" : "Registration Closed"}
                </p>
                <p className="text-xs text-cobalt-900/70">
                  {event.attendance_count !== null
                    ? `This engagement recorded ${event.attendance_count} verified participants.`
                    : "Explore other upcoming WE RISE VOICES events and advocacy programmes."}
                </p>
              </div>
            )}
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
