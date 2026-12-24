"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  ExternalLink,
  FileText,
  Layers,
  Printer,
  QrCode,
  Sparkles,
  Wand2,
} from "lucide-react";
import type { Advocate, ExecutiveDirectorProfile, SiteSettings } from "@/lib/types";
import {
  CertificateSheet,
  type CertificateStyle,
} from "./CertificateSheet";

const SHEET_PX_W = (297 * 96) / 25.4; // ~1122.52 px
const SHEET_PX_H = (210 * 96) / 25.4; // ~793.70 px

function todayDisplay(): string {
  return new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function toTitleCase(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ""))
    .join(" ");
}

function cleanEdName(raw: string): string {
  return (raw || "").replace(/^\[+/, "").replace(/^Executive Director\s+/i, "").trim();
}

interface Props {
  advocates: Advocate[];
  executiveDirector: ExecutiveDirectorProfile;
  settings: SiteSettings;
  initialAdvocateId?: string | null;
}

export function CertificatesStudioManager({
  advocates,
  executiveDirector,
  settings,
  initialAdvocateId = null,
}: Props) {
  const defaultAdv =
    (initialAdvocateId && advocates.find((a) => a.id === initialAdvocateId)) ||
    advocates[0] ||
    null;

  const [selectedAdvId, setSelectedAdvId] = useState<string>(defaultAdv?.id || "__blank__");
  const [style, setStyle] = useState<CertificateStyle>("idcard");
  const [titleCase, setTitleCase] = useState<boolean>(true);
  const [recipientName, setRecipientName] = useState<string>(
    defaultAdv ? toTitleCase(defaultAdv.full_name) : ""
  );
  const [certificateId, setCertificateId] = useState<string>(defaultAdv?.code || "");
  const [issueDate, setIssueDate] = useState<string>(todayDisplay());
  const [edName, setEdName] = useState<string>(cleanEdName(executiveDirector.full_name));
  const [pcName, setPcName] = useState<string>("");
  const [verificationEmail, setVerificationEmail] = useState<string>(
    settings.contact.general_email || "mbgtechnicalteam@gmail.com"
  );
  const [showQr, setShowQr] = useState<boolean>(false);

  // Remember Programme Coordinator name locally for convenience
  useEffect(() => {
    try {
      const savedPc = window.localStorage.getItem("wrv_cert_pc");
      if (savedPc) setPcName(savedPc);
    } catch {
      /* ignore */
    }
  }, []);

  const updatePcName = (val: string) => {
    setPcName(val);
    try {
      window.localStorage.setItem("wrv_cert_pc", val);
    } catch {
      /* ignore */
    }
  };

  // Sync if parent jumps here with a specific advocate from Advocates tab
  useEffect(() => {
    if (!initialAdvocateId) return;
    const found = advocates.find((a) => a.id === initialAdvocateId);
    if (!found) return;
    setSelectedAdvId(found.id);
    setRecipientName(titleCase ? toTitleCase(found.full_name) : found.full_name);
    setCertificateId(found.code);
    if (!issueDate) setIssueDate(todayDisplay());
  }, [initialAdvocateId, advocates]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedAdv = useMemo(
    () => advocates.find((a) => a.id === selectedAdvId) || null,
    [advocates, selectedAdvId]
  );

  const handleSelectAdvocate = (id: string) => {
    setSelectedAdvId(id);
    if (id === "__blank__") {
      setRecipientName("");
      setCertificateId("");
      setIssueDate("");
      return;
    }
    const found = advocates.find((a) => a.id === id);
    if (found) {
      setRecipientName(titleCase ? toTitleCase(found.full_name) : found.full_name);
      setCertificateId(found.code);
      if (!issueDate) setIssueDate(todayDisplay());
    }
  };

  // Responsive scale calculation for crisp live A4 preview
  const previewWrapRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState<number>(0.65);

  useEffect(() => {
    const node = previewWrapRef.current;
    if (!node) return;
    const recompute = () => {
      const w = node.clientWidth;
      if (w > 0) setScale(Math.min(1, w / SHEET_PX_W));
    };
    recompute();
    const ro = new ResizeObserver(recompute);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const buildSingleUrl = (autoPrint: boolean) => {
    const qs = new URLSearchParams();
    qs.set("style", style);
    if (selectedAdv) qs.set("advocateId", selectedAdv.id);
    qs.set("name", recipientName);
    qs.set("id", certificateId);
    qs.set("date", issueDate);
    qs.set("ed", edName);
    qs.set("pc", pcName);
    qs.set("email", verificationEmail);
    if (showQr) qs.set("qr", "1");
    if (autoPrint) qs.set("autoprint", "1");
    return `/admin/certificate?${qs.toString()}`;
  };

  const buildBatchUrl = (autoPrint: boolean) => {
    const qs = new URLSearchParams();
    qs.set("style", style);
    qs.set("date", issueDate || todayDisplay());
    qs.set("ed", edName);
    qs.set("pc", pcName);
    qs.set("email", verificationEmail);
    qs.set("case", titleCase ? "title" : "raw");
    if (showQr) qs.set("qr", "1");
    if (autoPrint) qs.set("autoprint", "1");
    return `/admin/certificate/batch?${qs.toString()}`;
  };

  const publishedCount = advocates.filter(
    (a) =>
      a.is_published &&
      !a.is_restricted &&
      a.consent.consent_obtained &&
      (!a.consent.is_minor || a.consent.guardian_consent)
  ).length;

  return (
    <div className="space-y-6">
      {/* Ensure certificate fonts (Cinzel, Cormorant Garamond, Montserrat) load for live preview */}
      <link rel="stylesheet" href="/certificates/fonts.css" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2">
            <Award className="h-6 w-6 text-sun-500" />
            <span>Official Advocate Certificate Studio</span>
          </h2>
          <p className="text-xs text-cobalt-900/65 mt-0.5">
            Generate print-ready A4 Landscape certificates matching your official WE RISE VOICES ID card design — individually or in 1-click batch for all published advocates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={buildBatchUrl(false)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-600/25 bg-cobalt-50 px-4 py-2 text-xs font-extrabold text-cobalt-800 hover:bg-cobalt-100 transition-colors"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Batch Print All ({publishedCount})</span>
          </a>
          <a
            href={buildSingleUrl(true)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 transition-colors"
          >
            <Printer className="h-4 w-4" />
            <span>Print / Save A4 PDF</span>
          </a>
        </div>
      </div>

      {/* Main Split: Controls + Live A4 Preview */}
      <div className="grid gap-6 xl:grid-cols-12 items-start">
        {/* Left Controls Panel */}
        <div className="xl:col-span-4 rounded-3xl border border-cobalt-900/10 bg-white p-5 shadow-sm space-y-5">
          {/* Style Switcher */}
          <div className="space-y-2">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-cobalt-700">
              Certificate Design Edition
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStyle("idcard")}
                className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                  style === "idcard"
                    ? "border-cobalt-700 bg-cobalt-50 ring-2 ring-cobalt-600/20"
                    : "border-cobalt-900/12 bg-canvas hover:bg-white"
                }`}
              >
                <p className="font-display text-xs font-extrabold text-cobalt-950 flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-sun-500" />
                  <span>ID Card Edition</span>
                </p>
                <p className="mt-0.5 text-[10px] text-cobalt-900/65">
                  Navy + Gold matching your ID cards &amp; MBG footer
                </p>
              </button>

              <button
                type="button"
                onClick={() => setStyle("classic")}
                className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                  style === "classic"
                    ? "border-amber-600 bg-amber-50 ring-2 ring-amber-500/20"
                    : "border-cobalt-900/12 bg-canvas hover:bg-white"
                }`}
              >
                <p className="font-display text-xs font-extrabold text-cobalt-950 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  <span>Classic Gold</span>
                </p>
                <p className="mt-0.5 text-[10px] text-cobalt-900/65">
                  Archival ivory &amp; braided gold guilloché frame
                </p>
              </button>
            </div>
          </div>

          {/* Advocate Picker */}
          <div className="space-y-2">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-cobalt-700">
              Select Registered Advocate
            </label>
            <select
              value={selectedAdvId}
              onChange={(e) => handleSelectAdvocate(e.target.value)}
              className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3 py-2.5 text-xs font-bold text-cobalt-950"
            >
              <option value="__blank__">— Blank Printable Template (Fill by Hand) —</option>
              {advocates.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.code} · {a.full_name}
                </option>
              ))}
            </select>
          </div>

          {/* Recipient Name + Title Case button */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-cobalt-900">Recipient Full Name</label>
              {recipientName && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !titleCase;
                    setTitleCase(next);
                    setRecipientName(
                      next
                        ? toTitleCase(recipientName)
                        : selectedAdv?.full_name || recipientName.toUpperCase()
                    );
                  }}
                  className="inline-flex items-center gap-1 text-[10px] font-extrabold text-cobalt-700 hover:underline cursor-pointer"
                >
                  <Wand2 className="h-3 w-3" />
                  <span>{titleCase ? "Use Exact Case" : "Format Title Case"}</span>
                </button>
              )}
            </div>
            <input
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Leave blank for template placeholder"
              className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                Certificate ID No.
              </label>
              <input
                value={certificateId}
                onChange={(e) => setCertificateId(e.target.value)}
                placeholder="WRV-BO-0016"
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 font-mono text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                Date of Issuance
              </label>
              <input
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                placeholder="24 December 2026"
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                Executive Director
              </label>
              <input
                value={edName}
                onChange={(e) => setEdName(e.target.value)}
                placeholder="Leave blank to sign by hand"
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                Programme Coordinator
              </label>
              <input
                value={pcName}
                onChange={(e) => updatePcName(e.target.value)}
                placeholder="Leave blank to sign by hand"
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {style === "idcard" && (
            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">
                Footer Verification Email / Contact
              </label>
              <input
                value={verificationEmail}
                onChange={(e) => setVerificationEmail(e.target.value)}
                placeholder="mbgtechnicalteam@gmail.com"
                className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
              />
            </div>
          )}

          {selectedAdv && (
            <label className="flex items-center gap-2.5 rounded-2xl border border-cobalt-900/10 bg-canvas px-3.5 py-2.5 text-xs font-bold text-cobalt-900 cursor-pointer">
              <input
                type="checkbox"
                checked={showQr}
                onChange={(e) => setShowQr(e.target.checked)}
              />
              <QrCode className="h-4 w-4 text-cobalt-600 shrink-0" />
              <span>Stamp live scannable verification QR code</span>
            </label>
          )}

          {/* Secondary Actions */}
          <div className="flex flex-col gap-2 pt-2 border-t border-cobalt-900/10">
            <a
              href={buildSingleUrl(false)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-cobalt-900/15 bg-white px-4 py-2 text-xs font-bold text-cobalt-800 hover:bg-canvas"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open Full-Screen A4 View</span>
            </a>

            {selectedAdv && (
              <a
                href={`/api/admin/advocates/${selectedAdv.id}/certificate?type=letter`}
                download
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-50 px-4 py-2 text-xs font-bold text-teal-900 hover:bg-teal-100"
              >
                <FileText className="h-3.5 w-3.5 text-teal-700" />
                <span>Download Formal Verification Letter (PDF)</span>
              </a>
            )}
          </div>
        </div>

        {/* Right Live Scaled A4 Preview */}
        <div className="xl:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold uppercase tracking-wider text-cobalt-700">
              Live A4 Landscape Preview (297mm × 210mm · Vector Print Quality)
            </span>
            <span className="text-[11px] text-cobalt-900/60">
              Changes appear instantaneously — click <strong>Print / Save A4 PDF</strong> to export.
            </span>
          </div>

          <div
            ref={previewWrapRef}
            className="w-full overflow-hidden rounded-3xl border border-cobalt-900/15 bg-slate-900/95 p-3 sm:p-5 shadow-xl"
          >
            <div
              style={{
                width: `${SHEET_PX_W * scale}px`,
                height: `${SHEET_PX_H * scale}px`,
                margin: "0 auto",
                position: "relative",
                overflow: "hidden",
                borderRadius: "6px",
                boxShadow: "0 18px 45px rgba(0,0,0,0.45)",
              }}
            >
              <div
                style={{
                  width: `${SHEET_PX_W}px`,
                  height: `${SHEET_PX_H}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                <CertificateSheet
                  style={style}
                  showQr={showQr}
                  data={{
                    recipientName,
                    certificateId,
                    issueDate,
                    executiveDirector: edName,
                    programmeCoordinator: pcName,
                    verificationEmail,
                    qrImageUrl: selectedAdv ? `/api/advocates/${selectedAdv.slug}/qr?format=svg` : null,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
