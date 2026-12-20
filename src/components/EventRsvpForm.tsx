"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function EventRsvpForm({ slug, eventTitle }: { slug: string; eventTitle: string }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [lgaOrCity, setLgaOrCity] = useState("");
  const [website, setWebsite] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${encodeURIComponent(slug)}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          organisation,
          lga_or_city: lgaOrCity,
          website,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErr(json.error || "Could not complete registration.");
        return;
      }
      setDone(true);
    } catch {
      setErr("Network error while registering. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-3xl border border-teal-200 bg-teal-50 p-6 text-center space-y-2">
        <CheckCircle2 className="mx-auto h-8 w-8 text-teal-600" />
        <h3 className="font-display text-lg font-extrabold text-cobalt-950">You&apos;re Registered!</h3>
        <p className="text-xs text-cobalt-900/75">
          Your RSVP for <strong>{eventTitle}</strong> has been recorded. We look forward to welcoming you.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-cobalt-900/12 bg-white p-6 shadow-md space-y-4"
    >
      <div>
        <h3 className="font-display text-lg font-extrabold text-cobalt-950">Register / RSVP</h3>
        <p className="text-xs text-cobalt-900/65">Reserve your seat for this WE RISE VOICES activity.</p>
      </div>

      <input
        type="text"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div>
        <label className="block text-xs font-bold text-cobalt-900 mb-1">Full Name *</label>
        <input
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-cobalt-900 mb-1">Email Address *</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-cobalt-900 mb-1">Organisation / School (optional)</label>
        <input
          value={organisation}
          onChange={(e) => setOrganisation(e.target.value)}
          className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-cobalt-900 mb-1">LGA / City</label>
        <input
          value={lgaOrCity}
          onChange={(e) => setLgaOrCity(e.target.value)}
          placeholder="e.g. Maiduguri, Jere, Biu"
          className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-sm focus:border-cobalt-600 focus:bg-white focus:outline-none"
        />
      </div>

      {err && <p className="text-xs font-bold text-coral-600">{err}</p>}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cobalt-700 px-5 py-3 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        <span>{saving ? "Registering…" : "Confirm RSVP"}</span>
      </button>
    </form>
  );
}
