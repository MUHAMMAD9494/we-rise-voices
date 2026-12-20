"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send, ShieldAlert, Sparkles } from "lucide-react";
import { EDUCATION_LABELS, type EducationStage } from "@/lib/types";

interface Props {
  states: { id: string; official_name: string; zone: string }[];
  lgas: { id: string; official_name: string }[];
  interestOptions: string[];
  languageOptions: string[];
}

export function AdvocateApplicationForm({ states, lgas, interestOptions, languageOptions }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [stateId, setStateId] = useState("borno");
  const [lgaId, setLgaId] = useState("maiduguri");
  const [educationStage, setEducationStage] = useState<EducationStage>("undergraduate");
  const [interests, setInterests] = useState<string[]>(["Education", "Responsible Advocacy"]);
  const [languages, setLanguages] = useState<string[]>(["English", "Hausa"]);
  const [motivation, setMotivation] = useState("");
  const [experience, setExperience] = useState("");
  const [isMinor, setIsMinor] = useState(false);
  const [guardianName, setGuardianName] = useState("");
  const [guardianConfirmed, setGuardianConfirmed] = useState(false);
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const toggleItem = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          state_id: stateId,
          lga_id: lgaId,
          education_stage: educationStage,
          interests,
          languages,
          motivation,
          experience,
          is_minor: isMinor,
          guardian_name: guardianName,
          guardian_consent_confirmed: guardianConfirmed,
          consent_agreed: consentAgreed,
          website,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Please review your application details and try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error while submitting your application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-teal-200 bg-white p-8 sm:p-10 text-center shadow-lg space-y-4">
        <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-600">
          <CheckCircle2 className="h-9 w-9" />
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-cobalt-950">
          Application Received — Thank You!
        </h2>
        <p className="mx-auto max-w-lg text-sm leading-relaxed text-cobalt-900/75">
          Our Advocate Management team will review your application and follow up via email. Remember: no profile is ever published publicly without final safeguarding verification and signed consent.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/advocates"
            className="rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-extrabold text-white hover:bg-cobalt-600"
          >
            Meet Current Advocates
          </Link>
          <Link
            href="/presence"
            className="rounded-full border border-cobalt-900/15 px-6 py-2.5 text-xs font-bold text-cobalt-800 hover:bg-canvas"
          >
            Explore Our Geographic Map
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-cobalt-900/10 bg-white p-6 sm:p-10 shadow-xl space-y-6"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-cobalt-900">
          <Sparkles className="h-3.5 w-3.5 text-sun-600" />
          <span>Youth Advocate Application</span>
        </span>
        <h2 className="mt-2 font-display text-2xl font-extrabold text-cobalt-950">
          Represent Your Community Responsibly
        </h2>
        <p className="mt-1 text-xs text-cobalt-900/65">
          Your private contact details (email and phone) are kept strictly confidential for administrative review and are never shown publicly.
        </p>
      </div>

      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-cobalt-900 mb-1">Full Name *</label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your official full name"
            className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-cobalt-900 mb-1">Email Address * (Private)</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-cobalt-900 mb-1">Phone / WhatsApp (Private, optional)</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Never published publicly"
            className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-cobalt-900 mb-1">State *</label>
          <select
            value={stateId}
            onChange={(e) => {
              setStateId(e.target.value);
              setLgaId(e.target.value === "borno" ? "maiduguri" : "");
            }}
            className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
          >
            {states.map((s) => (
              <option key={s.id} value={s.id}>
                {s.official_name} ({s.zone})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-cobalt-900 mb-1">
            Local Government Area {stateId === "borno" ? "*" : "(LGA / City)"}
          </label>
          {stateId === "borno" ? (
            <select
              value={lgaId}
              onChange={(e) => setLgaId(e.target.value)}
              className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
            >
              {lgas.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.official_name}
                </option>
              ))}
            </select>
          ) : (
            <input
              value={lgaId}
              onChange={(e) => setLgaId(e.target.value)}
              placeholder="Enter your LGA or City"
              className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
            />
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-cobalt-900 mb-1">Current Educational Stage *</label>
          <select
            value={educationStage}
            onChange={(e) => setEducationStage(e.target.value as EducationStage)}
            className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
          >
            {Object.entries(EDUCATION_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Advocacy Interests */}
      <div>
        <label className="block text-xs font-bold text-cobalt-900 mb-2">
          Areas of Advocacy Interest * (click to select)
        </label>
        <div className="flex flex-wrap gap-2">
          {interestOptions.map((item) => {
            const active = interests.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(interests, item, setInterests)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-cobalt-700 text-white shadow-sm"
                    : "border border-cobalt-900/15 bg-canvas text-cobalt-900 hover:bg-cobalt-50"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Languages Spoken */}
      <div>
        <label className="block text-xs font-bold text-cobalt-900 mb-2">
          Languages You Speak (click to select)
        </label>
        <div className="flex flex-wrap gap-2">
          {languageOptions.map((lang) => {
            const active = languages.includes(lang);
            return (
              <button
                key={lang}
                type="button"
                onClick={() => toggleItem(languages, lang, setLanguages)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-teal-600 text-white shadow-sm"
                    : "border border-cobalt-900/15 bg-canvas text-cobalt-900 hover:bg-teal-50"
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-cobalt-900 mb-1">
          Why do you want to join WE RISE VOICES? *
        </label>
        <textarea
          required
          minLength={20}
          rows={4}
          value={motivation}
          onChange={(e) => setMotivation(e.target.value)}
          placeholder="Tell us about your community, the issues you care about, and how you want to practice constructive advocacy ('Amplify, Not Attack')…"
          className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-3 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-cobalt-900 mb-1">
          Community, Media, or Storytelling Experience (optional)
        </label>
        <textarea
          rows={3}
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          placeholder="Any youth clubs, volunteering, writing, video storytelling, or civic activities…"
          className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-4 py-3 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
        />
      </div>

      {/* Safeguarding & Minor Protection */}
      <div className="rounded-2xl border border-amber-300/70 bg-amber-50/70 p-5 space-y-3">
        <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-950">
          <ShieldAlert className="h-4 w-4 text-amber-700" />
          <span>Youth Safeguarding &amp; Consent</span>
        </p>

        <label className="flex items-center gap-2.5 text-xs font-bold text-cobalt-950 cursor-pointer">
          <input
            type="checkbox"
            checked={isMinor}
            onChange={(e) => setIsMinor(e.target.checked)}
            className="h-4 w-4 accent-amber-600"
          />
          <span>I am currently under 18 years of age</span>
        </label>

        {isMinor && (
          <div className="space-y-3 pt-2 border-t border-amber-300/60">
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                Parent / Legal Guardian Full Name *
              </label>
              <input
                required={isMinor}
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                placeholder="Parent or guardian full name"
                className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <label className="flex items-start gap-2.5 text-xs font-semibold text-cobalt-900 cursor-pointer">
              <input
                type="checkbox"
                checked={guardianConfirmed}
                onChange={(e) => setGuardianConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-teal-600"
              />
              <span>
                My parent or legal guardian is aware of this application and understands that verified written guardian consent is required before any public profile or photograph is published.
              </span>
            </label>
          </div>
        )}

        <label className="flex items-start gap-2.5 pt-2 border-t border-amber-300/60 text-xs font-semibold text-cobalt-950 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={consentAgreed}
            onChange={(e) => setConsentAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-cobalt-700"
          />
          <span>
            I commit to WE RISE VOICES&apos;s philosophy of constructive, non-partisan, factual advocacy (&ldquo;Amplify, Not Attack&rdquo;) and agree to the{" "}
            <Link href="/legal/safeguarding" className="underline text-cobalt-700">
              Safeguarding Policy
            </Link>{" "}
            and{" "}
            <Link href="/legal/privacy" className="underline text-cobalt-700">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
      </div>

      {error && (
        <div className="rounded-2xl border border-coral-500/40 bg-rose-50 px-4 py-3 text-xs font-bold text-coral-600">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-cobalt-700 px-8 py-3.5 text-sm font-extrabold text-white shadow-lg hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        <span>{submitting ? "Submitting Application…" : "Submit Advocate Application"}</span>
      </button>
    </form>
  );
}
