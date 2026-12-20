"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";

interface Props {
  code: string;
  fullName: string;
  roleLabel: string;
  status: "active" | "inactive" | "alumni";
  locationLabel: string;
}

/**
 * Displays a prominent institutional verification banner when a visitor arrives
 * by scanning a printed WE RISE VOICES physical ID card (?ref=qr).
 */
export function QrVerifiedBanner({ code, fullName, roleLabel, status, locationLabel }: Props) {
  const params = useSearchParams();
  const isFromQr = params.get("ref") === "qr" || Boolean(params.get("code"));

  useEffect(() => {
    if (!isFromQr || !code) return;
    try {
      const key = `wrv_qr_ping_${code}`;
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
    fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "qr_scan", code }),
      keepalive: true,
    }).catch(() => undefined);
  }, [isFromQr, code]);

  if (!isFromQr) return null;

  const isActive = status === "active";

  return (
    <div
      role="status"
      aria-live="polite"
      className={
        isActive
          ? "border-b border-teal-500/30 bg-gradient-to-r from-teal-950 via-cobalt-900 to-teal-950 text-white"
          : "border-b border-amber-400/40 bg-gradient-to-r from-amber-950 via-cobalt-950 to-amber-950 text-white"
      }
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-start sm:items-center gap-3">
          <span
            className={
              isActive
                ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-400/20 text-teal-300 ring-1 ring-teal-400/40"
                : "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40"
            }
          >
            {isActive ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
          </span>
          <div>
            <p className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-extrabold">
              <span className={isActive ? "text-teal-300" : "text-amber-300"}>
                {isActive
                  ? "OFFICIALLY VERIFIED ACTIVE CREDENTIAL"
                  : `CREDENTIAL STATUS: ${status.toUpperCase()}`}
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-sun-300">
                {code}
              </span>
            </p>
            <p className="text-[11px] sm:text-xs text-cobalt-100/85">
              {fullName} · {roleLabel} · {locationLabel}
            </p>
          </div>
        </div>

        <Link
          href={`/verify?code=${encodeURIComponent(code)}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-white/20 transition-colors"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-sun-300" />
          <span>Verify Another ID</span>
        </Link>
      </div>
    </div>
  );
}
