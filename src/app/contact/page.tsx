import React from "react";
import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { EnquiryForm } from "@/components/EnquiryForm";
import { getSettings } from "@/lib/queries";
import type { EnquiryType } from "@/lib/types";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact WE RISE VOICES for general enquiries, institutional partnerships, media requests, and support opportunities.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const sp = await searchParams;
  const settings = await getSettings();

  const validTypes: EnquiryType[] = ["general", "partnership", "media", "support"];
  const defaultType: EnquiryType = validTypes.includes(sp.type as EnquiryType)
    ? (sp.type as EnquiryType)
    : "general";

  const desks = [
    {
      title: "General Enquiries",
      email: settings.contact.general_email,
      desc: "Questions about WE RISE VOICES, youth advocacy, or community engagements.",
    },
    {
      title: "Partnership Enquiries",
      email: settings.contact.partnership_email,
      desc: "Institutional collaborations, technical support, research, and programme partnerships.",
    },
    {
      title: "Media & Press Enquiries",
      email: settings.contact.media_email,
      desc: "Interviews, broadcast permissions, press publications, and documentary collaborations.",
    },
  ];

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-hero-mesh text-white py-16 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/35 bg-sun-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sun-300">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Get In Touch</span>
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl lg:text-6xl">
            Contact Us
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-cobalt-100/85">
            {settings.contact.response_note}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Official Desks & Configurable Contacts */}
          <div className="lg:col-span-5 space-y-5">
            {desks.map((d) => (
              <div
                key={d.title}
                className="rounded-3xl border border-cobalt-900/10 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center gap-2.5 text-cobalt-700">
                  <Mail className="h-5 w-5 text-teal-600" />
                  <h2 className="font-display text-lg font-extrabold text-cobalt-950">{d.title}</h2>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-cobalt-900/70">{d.desc}</p>
                {d.email ? (
                  <a
                    href={`mailto:${d.email}`}
                    className="mt-3 inline-block font-mono text-sm font-bold text-cobalt-700 hover:text-teal-600 underline"
                  >
                    {d.email}
                  </a>
                ) : (
                  <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-[11px] font-medium text-cobalt-900/65">
                    Official email address configurable from Admin Dashboard — please use the direct contact form alongside.
                  </p>
                )}
              </div>
            ))}

            <div className="rounded-3xl bg-sand border border-cobalt-900/10 p-6 space-y-3 text-sm text-cobalt-900">
              {settings.contact.location && (
                <p className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-cobalt-600 shrink-0 mt-0.5" />
                  <span>{settings.contact.location}</span>
                </p>
              )}
              {settings.contact.phone && (
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-teal-600 shrink-0" />
                  <span>{settings.contact.phone}</span>
                </p>
              )}

              {settings.socials.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-cobalt-700 mb-2">
                    Official Social Channels
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {settings.socials.map((s) => (
                      <a
                        key={s.platform + s.url}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-white border border-cobalt-900/12 px-3.5 py-1.5 text-xs font-bold text-cobalt-900 hover:bg-cobalt-700 hover:text-white transition-colors"
                      >
                        <span>{s.platform}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Contact Form */}
          <div className="lg:col-span-7 rounded-3xl border border-cobalt-900/10 bg-white p-7 sm:p-9 shadow-lg">
            <EnquiryForm
              defaultType={defaultType}
              allowTypeChoice
              supportTypes={settings.support.support_types}
              heading="Send Us a Message"
              submitLabel="Send Enquiry"
            />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
