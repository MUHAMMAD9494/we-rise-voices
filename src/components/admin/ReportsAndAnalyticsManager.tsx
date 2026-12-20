"use client";

import React from "react";
import {
  BarChart3,
  Database,
  Download,
  FileSpreadsheet,
  MapPin,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import type { Advocate, AnalyticsState, Lga } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface Props {
  analytics: AnalyticsState;
  advocates: Advocate[];
  lgas: Lga[];
  totals: {
    advocates: number;
    applications: number;
    enquiries: number;
    events: number;
    rsvps: number;
    resources: number;
  };
  canExport: boolean;
  canBackup: boolean;
}

export function ReportsAndAnalyticsManager({
  analytics,
  advocates,
  lgas,
  totals,
  canExport,
  canBackup,
}: Props) {
  const advByCode = new Map(advocates.map((a) => [a.code.toUpperCase(), a]));
  const lgaById = new Map(lgas.map((l) => [l.id, l.name]));

  const topQrScans = Object.entries(analytics.qr_scans_by_code ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const maxQr = Math.max(1, topQrScans[0]?.[1] ?? 1);

  const topLgaViews = Object.entries(analytics.lga_views ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const maxLga = Math.max(1, topLgaViews[0]?.[1] ?? 1);

  const exportsList = [
    {
      id: "advocates",
      title: "Advocates Registry (CSV)",
      desc: `${totals.advocates} advocates with ID codes, LGAs, education stages, interests & consent flags.`,
    },
    {
      id: "applications",
      title: "Advocate Applications (CSV)",
      desc: `${totals.applications} public /join applications with review statuses & guardian fields.`,
    },
    {
      id: "rsvps",
      title: "Event Attendance & RSVPs (CSV)",
      desc: `${totals.rsvps} registered attendees across all ${totals.events} community events.`,
    },
    {
      id: "events",
      title: "Community Events Summary (CSV)",
      desc: `${totals.events} events with dates, Borno LGAs, online RSVPs & verified turnout counts.`,
    },
    {
      id: "enquiries",
      title: "Support & Partner Enquiries (CSV)",
      desc: `${totals.enquiries} enquiries submitted via /support and /contact.`,
    },
    {
      id: "resources",
      title: "Resource Downloads Report (CSV)",
      desc: `${totals.resources} published documents with live download metrics.`,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
          Donor Reports, Privacy-Safe Analytics &amp; Backup
        </h2>
        <p className="text-xs text-cobalt-900/65">
          Track aggregate ID card QR scans, Borno LGA map engagement, download donor-ready Excel CSV reports, and save full JSON backups. Zero personal visitor tracking or ad cookies.
        </p>
      </div>

      {/* Aggregate Engagement KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-cobalt-700 flex items-center gap-1.5">
            <QrCode className="h-3.5 w-3.5 text-sun-500" />
            <span>ID Card QR Scans</span>
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-cobalt-950">
            {analytics.qr_scans_total || 0}
          </p>
          <p className="mt-1 text-[11px] text-cobalt-900/60">
            Across {Object.keys(analytics.qr_scans_by_code ?? {}).length} credentials
          </p>
        </div>

        <div className="rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-cobalt-700 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-teal-600" />
            <span>Borno LGA Map Views</span>
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-cobalt-950">
            {Object.values(analytics.lga_views ?? {}).reduce((a, b) => a + b, 0)}
          </p>
          <p className="mt-1 text-[11px] text-cobalt-900/60">
            {Object.keys(analytics.lga_views ?? {}).length} of 27 LGAs explored
          </p>
        </div>

        <div className="rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-cobalt-700 flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5 text-cobalt-600" />
            <span>Resource Downloads</span>
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-cobalt-950">
            {analytics.resource_downloads_total || 0}
          </p>
          <p className="mt-1 text-[11px] text-cobalt-900/60">
            Across {totals.resources} library items
          </p>
        </div>

        <div className="rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-cobalt-700 flex items-center gap-1.5">
            <BarChart3 className="h-3.5 w-3.5 text-coral-500" />
            <span>Event RSVPs Collected</span>
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-cobalt-950">
            {totals.rsvps}
          </p>
          <p className="mt-1 text-[11px] text-cobalt-900/60">
            Updated {formatDate(analytics.updated_at)}
          </p>
        </div>
      </div>

      {/* Leaderboards */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-4">
          <h3 className="font-display text-base font-extrabold text-cobalt-950 flex items-center gap-2">
            <QrCode className="h-4 w-4 text-cobalt-600" />
            <span>Most Verified ID Credentials (QR Scans)</span>
          </h3>
          {topQrScans.length === 0 ? (
            <p className="text-xs text-cobalt-900/60 py-6 text-center">
              Live scan counts will appear here automatically as physical ID cards are scanned.
            </p>
          ) : (
            <div className="space-y-3">
              {topQrScans.map(([code, count]) => {
                const adv = advByCode.get(code.toUpperCase());
                const label =
                  code === "WRV-ED-0001"
                    ? "Executive Director (WRV-ED-0001)"
                    : adv
                    ? `${adv.full_name} (${code})`
                    : code;
                const pct = Math.max(8, Math.round((count / maxQr) * 100));
                return (
                  <div key={code} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-cobalt-950 truncate">{label}</span>
                      <span className="font-mono font-extrabold text-teal-700">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-canvas overflow-hidden">
                      <div className="h-full rounded-full bg-cobalt-600" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-4">
          <h3 className="font-display text-base font-extrabold text-cobalt-950 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-teal-600" />
            <span>Most Explored Borno LGAs</span>
          </h3>
          {topLgaViews.length === 0 ? (
            <p className="text-xs text-cobalt-900/60 py-6 text-center">
              LGA map interaction counts will appear here as visitors explore the Borno State map.
            </p>
          ) : (
            <div className="space-y-3">
              {topLgaViews.map(([lgaId, count]) => {
                const pct = Math.max(8, Math.round((count / maxLga) * 100));
                return (
                  <div key={lgaId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-cobalt-950">
                        {lgaById.get(lgaId) || lgaId}
                      </span>
                      <span className="font-mono font-extrabold text-cobalt-700">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-canvas overflow-hidden">
                      <div className="h-full rounded-full bg-teal-600" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Donor-Ready CSV Exports */}
      {canExport && (
        <div className="rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-display text-lg font-extrabold text-cobalt-950 flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
              <span>Donor-Ready CSV Exports (Microsoft Excel Compatible)</span>
            </h3>
            <p className="text-xs text-cobalt-900/65 mt-0.5">
              One-click UTF-8 spreadsheet exports with automatic formula-injection protection.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {exportsList.map((ex) => (
              <div
                key={ex.id}
                className="rounded-2xl border border-cobalt-900/10 bg-canvas p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <p className="font-display text-sm font-extrabold text-cobalt-950">{ex.title}</p>
                  <p className="mt-1 text-[11px] text-cobalt-900/65 leading-relaxed">{ex.desc}</p>
                </div>
                <a
                  href={`/api/admin/export?dataset=${ex.id}`}
                  download
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-cobalt-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-cobalt-600 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download CSV</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 1-Click Full JSON Database Backup */}
      {canBackup && (
        <div className="rounded-2xl border border-cobalt-600/20 bg-cobalt-50/60 p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h3 className="font-display text-lg font-extrabold text-cobalt-950 flex items-center gap-2">
              <Database className="h-5 w-5 text-cobalt-700" />
              <span>1-Click Full Institutional Backup (JSON)</span>
            </h3>
            <p className="text-xs text-cobalt-900/75 max-w-2xl">
              Download a complete offline snapshot of your advocates, LGAs, states, Executive Director profile, programmes, media, events, galleries, resources, partners, and audit logs. Admin password hashes are automatically redacted for security.
            </p>
            <p className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Recommended: save a local copy monthly or before major updates.</span>
            </p>
          </div>
          <a
            href="/api/admin/backup"
            download
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-cobalt-950 px-6 py-3 text-xs font-extrabold text-sun-300 shadow hover:bg-cobalt-800 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Download Full Backup (.json)</span>
          </a>
        </div>
      )}
    </div>
  );
}
