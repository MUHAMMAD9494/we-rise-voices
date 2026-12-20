"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { CredentialVerification } from "@/lib/queries";
import { AdvocateAvatar } from "./AdvocateAvatar";

export function VerifyPortalClient({
  initialCode = "",
  initialResult = null,
}: {
  initialCode?: string;
  initialResult?: CredentialVerification | null;
}) {
  const [query, setQuery] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CredentialVerification | null>(initialResult);
  const [err, setErr] = useState<string | null>(null);

  const runLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) return;
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch(`/api/verify?code=${encodeURIComponent(cleaned)}`, { cache: "no-store" });
      const json = (await res.json()) as CredentialVerification & { error?: string };
      if (!res.ok) {
        setErr(json.error || "Unable to verify ID right now.");
        return;
      }
      setResult(json);
    } catch {
      setErr("Network error while verifying. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <form
        onSubmit={runLookup}
        className="rounded-3xl border border-cobalt-900/12 bg-white p-6 sm:p-8 shadow-lg space-y-4"
      >
        <label htmlFor="wrv-verify-code" className="block text-xs font-extrabold uppercase tracking-wider text-cobalt-800">
          Enter Official WE RISE VOICES Credential Code
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt-400" />
            <input
              id="wrv-verify-code"
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. WRV-BO-0015 or WRV-ED-0001"
              className="w-full rounded-2xl border border-cobalt-900/15 bg-canvas pl-11 pr-4 py-3.5 font-mono text-sm font-bold text-cobalt-950 uppercase placeholder:normal-case placeholder:font-sans focus:border-cobalt-600 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-cobalt-700 px-6 py-3.5 text-sm font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            <span>{loading ? "Checking…" : "Verify ID"}</span>
          </button>
        </div>
        <p className="text-xs text-cobalt-900/60">
          Every official WE RISE VOICES advocate and leadership ID card carries a unique code (such as{" "}
          <span className="font-mono font-bold text-cobalt-800">WRV-BO-0015</span> or{" "}
          <span className="font-mono font-bold text-cobalt-800">WRV-ED-0001</span>) and a scannable QR code.
        </p>
      </form>

      {err && (
        <div className="rounded-2xl border border-coral-500/40 bg-rose-50 px-5 py-4 text-xs font-bold text-coral-600">
          {err}
        </div>
      )}

      {result && (
        <div
          className={`overflow-hidden rounded-3xl border shadow-xl ${
            result.verified
              ? "border-teal-300 bg-white"
              : result.status === "revoked" || result.status === "inactive" || result.status === "alumni"
              ? "border-amber-300 bg-white"
              : "border-coral-400/40 bg-white"
          }`}
        >
          {/* Status Strip */}
          <div
            className={`px-6 py-4 flex items-center justify-between gap-3 ${
              result.verified
                ? "bg-teal-700 text-white"
                : result.status === "alumni"
                ? "bg-cobalt-800 text-white"
                : result.status === "revoked" || result.status === "inactive"
                ? "bg-amber-600 text-white"
                : "bg-coral-600 text-white"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {result.verified ? (
                <CheckCircle2 className="h-5 w-5 text-sun-300 shrink-0" />
              ) : result.status === "revoked" || result.status === "inactive" || result.status === "alumni" ? (
                <AlertTriangle className="h-5 w-5 shrink-0" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0" />
              )}
              <span className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wide">
                {result.verified
                  ? "Officially Verified — Active"
                  : result.status === "alumni"
                  ? "Verified Alumni Credential"
                  : result.status === "revoked"
                  ? "Credential Withheld / Not Active"
                  : result.status === "inactive"
                  ? "Credential Inactive"
                  : "No Active Credential Found"}
              </span>
            </div>
            {result.code && (
              <span className="rounded-full bg-white/15 px-3 py-0.5 font-mono text-xs font-bold">
                {result.code}
              </span>
            )}
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {result.full_name ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <AdvocateAvatar name={result.full_name} photoUrl={result.photo_url} size="md" />
                <div className="space-y-1 min-w-0">
                  <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
                    {result.full_name}
                  </h2>
                  {result.position && (
                    <p className="text-sm font-bold text-teal-700">{result.position}</p>
                  )}
                  {result.location && (
                    <p className="inline-flex items-center gap-1.5 text-xs text-cobalt-900/70">
                      <MapPin className="h-3.5 w-3.5 text-sun-500" />
                      <span>{result.location}</span>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-2xl bg-canvas p-4 text-xs text-cobalt-900/80">
                <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                <p>{result.message}</p>
              </div>
            )}

            {result.full_name && (
              <p className="text-sm text-cobalt-900/75 leading-relaxed">{result.message}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cobalt-900/10 pt-4">
              <span className="text-[11px] text-cobalt-900/55">
                Checked live against the WE RISE VOICES official register
              </span>
              {result.profile_url ? (
                <Link
                  href={result.profile_url}
                  className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-700 px-5 py-2 text-xs font-extrabold text-white hover:bg-cobalt-600"
                >
                  <span>View Official Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-900/15 px-4 py-2 text-xs font-bold text-cobalt-800 hover:bg-canvas"
                >
                  <span>Contact WE RISE VOICES</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
