"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send, ShieldCheck } from "lucide-react";
import type { EnquiryType } from "@/lib/types";

interface Props {
  defaultType?: EnquiryType;
  allowTypeChoice?: boolean;
  supportTypes?: string[];
  heading?: string;
  submitLabel?: string;
}

export function EnquiryForm({
  defaultType = "general",
  allowTypeChoice = false,
  supportTypes = [],
  heading,
  submitLabel = "Send Message",
}: Props) {
  const [type, setType] = useState<EnquiryType>(defaultType);
  const [fullName, setFullName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [email, setEmail] = useState("");
  const [supportType, setSupportType] = useState(supportTypes[0] ?? "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!consent) {
      setError("Please confirm that we may use your contact details to respond to your enquiry.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          full_name: fullName,
          organisation,
          email,
          support_type: type === "support" ? supportType : "",
          subject,
          message,
          website,
          consent: true,
        }),
      });
      const json = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) {
        setError(json.error || "Could not submit your enquiry. Please check your details.");
        return;
      }
      setSubmittedId(json.id ?? "received");
      setFullName("");
      setOrganisation("");
      setEmail("");
      setSubject("");
      setMessage("");
      setConsent(false);
    } catch {
      setError("Network error while sending your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="rounded-3xl border border-teal-500/30 bg-teal-50/70 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-teal-600" />
        <h3 className="mt-4 font-display text-2xl font-extrabold text-cobalt-950">
          Thank you — your enquiry has been received.
        </h3>
        <p className="mt-2 text-sm text-cobalt-900/75 max-w-md mx-auto">
          Our team has logged your submission in our internal desk and will review it promptly.
        </p>
        <p className="mt-3 font-mono text-xs text-teal-700">Reference: {submittedId}</p>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="mt-6 rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-bold text-white hover:bg-cobalt-600 cursor-pointer"
        >
          Submit another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {heading && (
        <h3 className="font-display text-2xl font-extrabold text-cobalt-950">{heading}</h3>
      )}

      {/* Invisible honeypot field against automated spam */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="wrv-website">Website</label>
        <input
          id="wrv-website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {allowTypeChoice && (
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-cobalt-800 mb-2">
            Enquiry Department
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                { id: "general", label: "General" },
                { id: "partnership", label: "Partnership" },
                { id: "media", label: "Media & Press" },
                { id: "support", label: "Support" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setType(opt.id)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                  type === opt.id
                    ? "border-cobalt-700 bg-cobalt-700 text-white shadow"
                    : "border-cobalt-900/15 bg-canvas text-cobalt-900 hover:bg-cobalt-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className="block text-xs font-bold text-cobalt-900 mb-1.5">
            Full Name <span className="text-coral-500">*</span>
          </label>
          <input
            id="enq-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-3 text-sm text-cobalt-950 focus:border-cobalt-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="enq-org" className="block text-xs font-bold text-cobalt-900 mb-1.5">
            Organisation / Institution
          </label>
          <input
            id="enq-org"
            type="text"
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            placeholder="Optional — NGO, agency, university, company"
            className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-3 text-sm text-cobalt-950 focus:border-cobalt-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-email" className="block text-xs font-bold text-cobalt-900 mb-1.5">
            Email Address <span className="text-coral-500">*</span>
          </label>
          <input
            id="enq-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@organisation.org"
            className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-3 text-sm text-cobalt-950 focus:border-cobalt-600 focus:bg-white focus:outline-none"
          />
        </div>

        {type === "support" && supportTypes.length > 0 ? (
          <div>
            <label htmlFor="enq-support" className="block text-xs font-bold text-cobalt-900 mb-1.5">
              Type of Support <span className="text-coral-500">*</span>
            </label>
            <select
              id="enq-support"
              value={supportType}
              onChange={(e) => setSupportType(e.target.value)}
              className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-3 text-sm text-cobalt-950 focus:border-cobalt-600 focus:bg-white focus:outline-none"
            >
              {supportTypes.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label htmlFor="enq-subject" className="block text-xs font-bold text-cobalt-900 mb-1.5">
              Subject
            </label>
            <input
              id="enq-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your enquiry"
              className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-3 text-sm text-cobalt-950 focus:border-cobalt-600 focus:bg-white focus:outline-none"
            />
          </div>
        )}
      </div>

      <div>
        <label htmlFor="enq-message" className="block text-xs font-bold text-cobalt-900 mb-1.5">
          Message <span className="text-coral-500">*</span>
        </label>
        <textarea
          id="enq-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us how we can collaborate, support youth voices, or assist with your enquiry…"
          className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-3 text-sm text-cobalt-950 focus:border-cobalt-600 focus:bg-white focus:outline-none"
        />
      </div>

      <label className="flex items-start gap-3 rounded-2xl border border-cobalt-900/10 bg-canvas/70 p-3.5 text-xs text-cobalt-900/80 cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded accent-cobalt-700"
        />
        <span>
          I confirm that WE RISE VOICES (a programme of MBG Dynamic Production Limited) may store and use these details strictly to respond to my enquiry.
        </span>
      </label>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-coral-500/35 bg-rose-50 px-4 py-3 text-xs font-semibold text-coral-600"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <p className="inline-flex items-center gap-1.5 text-[11px] text-cobalt-900/60">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          <span>Protected & logged securely for authorised team review</span>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-cobalt-600 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Sending…</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>{submitLabel}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
