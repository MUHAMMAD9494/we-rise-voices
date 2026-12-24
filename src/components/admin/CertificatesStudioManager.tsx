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
import type { Advocate, ExecutiveDirectorProfile, Lga, SiteSettings } from "@/lib/types";
import { LEADERSHIP_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { CertificateSheet, type CertificateStyle } from "./CertificateSheet";
import { LetterSheet } from "./LetterSheet";

export type StudioDocMode = "certificate" | "letter";

const CERT_PX_W = (297 * 96) / 25.4; // ~1122.52 px (A4 Landscape)
const CERT_PX_H = (210 * 96) / 25.4; // ~793.70 px
const LETTER_PX_W = (210 * 96) / 25.4; // ~793.70 px (A4 Portrait)
const LETTER_PX_H = (297 * 96) / 25.4; // ~1122.52 px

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
  lgas: Lga[];
  executiveDirector: ExecutiveDirectorProfile;
  settings: SiteSettings;
  initialAdvocateId?: string | null;
  initialMode?: StudioDocMode;
}

export function CertificatesStudioManager({
  advocates,
  lgas,
  executiveDirector,
  settings,
  initialAdvocateId = null,
  initialMode = "certificate",
}: Props) {
  const defaultAdv =
    (initialAdvocateId && advocates.find((a) => a.id === initialAdvocateId)) ||
    advocates[0] ||
    null;

  const [docMode, setDocMode] = useState<StudioDocMode>(initialMode);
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
  const [showCertQr, setShowCertQr] = useState<boolean>(false);
  const [showLetterQr, setShowLetterQr] = useState<boolean>(true);

  // Letter-specific editable controls
  const [salutation, setSalutation] = useState<string>("TO WHOM IT MAY CONCERN,");
  const [customNote, setCustomNote] = useState<string>("");
  const [refNumber, setRefNumber] = useState<string>(
    `WRV/VER/${new Date().getFullYear()}/${defaultAdv?.code || "0001"}`
  );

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

  // Sync mode or selected advocate when triggered from Advocates table
  useEffect(() => {
    setDocMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!initialAdvocateId) return;
    const found = advocates.find((a) => a.id === initialAdvocateId);
    if (!found) return;
    setSelectedAdvId(found.id);
    setRecipientName(titleCase ? toTitleCase(found.full_name) : found.full_name);
    setCertificateId(found.code);
    setRefNumber(`WRV/VER/${new Date().getFullYear()}/${found.code}`);
    if (!issueDate) setIssueDate(todayDisplay());
  }, [initialAdvocateId, advocates]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedAdv = useMemo(
    () => advocates.find((a) => a.id === selectedAdvId) || null,
    [advocates, selectedAdvId]
  );

  const lgaNameMap = useMemo(() => new Map(lgas.map((l) => [l.id, l.name])), [lgas]);

  const handleSelectAdvocate = (id: string) => {
    setSelectedAdvId(id);
    if (id === "__blank__") {
      setRecipientName("");
      setCertificateId("");
      setRefNumber(`WRV/VER/${new Date().getFullYear()}/0001`);
      if (docMode === "certificate") setIssueDate("");
      return;
    }
    const found = advocates.find((a) => a.id === id);
    if (found) {
      setRecipientName(titleCase ? toTitleCase(found.full_name) : found.full_name);
      setCertificateId(found.code);
      setRefNumber(`WRV/VER/${new Date().getFullYear()}/${found.code}`);
      if (!issueDate) setIssueDate(todayDisplay());
    }
  };

  // Responsive scale calculation for crisp live preview (A4 Landscape for Certificate, A4 Portrait for Letter)
  const previewWrapRef = useRef<HTMLDivElement | null>(null);
  const sheetW = docMode === "certificate" ? CERT_PX_W : LETTER_PX_W;
  const sheetH = docMode === "certificate" ? CERT_PX_H : LETTER_PX_H;
  const [scale, setScale] = useState<number>(0.65);

  useEffect(() => {
    const node = previewWrapRef.current;
    if (!node) return;
    const recompute = () => {
      const w = node.clientWidth - 24;
      if (w > 0) {
        const maxScale = docMode === "letter" ? Math.min(0.88, w / sheetW) : Math.min(1, w / sheetW);
        setScale(Math.max(0.25, maxScale));
      }
    };
    recompute();
    const ro = new ResizeObserver(recompute);
    ro.observe(node);
    return () => ro.disconnect();
  }, [docMode, sheetW]);

  const buildCertUrl = (autoPrint: boolean) => {
    const qs = new URLSearchParams();
    qs.set("style", style);
    if (selectedAdv) qs.set("advocateId", selectedAdv.id);
    qs.set("name", recipientName);
    qs.set("id", certificateId);
    qs.set("date", issueDate);
    qs.set("ed", edName);
    qs.set("pc", pcName);
    qs.set("email", verificationEmail);
    if (showCertQr) qs.set("qr", "1");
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
    if (showCertQr) qs.set("qr", "1");
    if (autoPrint) qs.set("autoprint", "1");
    return `/admin/certificate/batch?${qs.toString()}`;
  };

  const buildLetterUrl = (autoPrint: boolean) => {
    const qs = new URLSearchParams();
    if (selectedAdv) qs.set("advocateId", selectedAdv.id);
    qs.set("name", recipientName);
    qs.set("id", certificateId);
    qs.set("date", issueDate || todayDisplay());
    qs.set("ref", refNumber);
    qs.set("salutation", salutation);
    if (customNote.trim()) qs.set("note", customNote.trim());
    qs.set("ed", edName);
    qs.set("pc", pcName);
    qs.set("email", verificationEmail);
    qs.set("qr", showLetterQr ? "1" : "0");
    if (autoPrint) qs.set("autoprint", "1");
    return `/admin/letter?${qs.toString()}`;
  };

  const publishedCount = advocates.filter(
    (a) =>
      a.is_published &&
      !a.is_restricted &&
      a.consent.consent_obtained &&
      (!a.consent.is_minor || a.consent.guardian_consent)
  ).length;

  const locationLabel = selectedAdv
    ? `${lgaNameMap.get(selectedAdv.lga_id) || selectedAdv.lga_id || selectedAdv.state}, ${selectedAdv.state}`
    : "Borno State, Nigeria";

  const statusLabel = selectedAdv
    ? selectedAdv.status === "active"
      ? "Active"
      : selectedAdv.status === "alumni"
      ? "Alumni"
      : "Inactive"
    : "Active";

  const portalUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/verify`
      : "https://we-rise-voices.wrv-ng.workers.dev/verify";

  return (
    <div className="space-y-6">
      {/* Load self-hosted Cinzel, Cormorant Garamond & Montserrat certificate fonts */}
      <link rel="stylesheet" href="/certificates/fonts.css" />

      {/* Header + Document Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950 flex items-center gap-2">
            <Award className="h-6 w-6 text-sun-500" />
            <span>Official Certificates &amp; Verification Letters Studio</span>
          </h2>
          <p className="text-xs text-cobalt-900/65 mt-0.5">
            Both Advocate Certificates and Official Verification Letters share your exact WE RISE VOICES ID card visual identity — ready for A4 vector PDF export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {docMode === "certificate" ? (
            <>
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
                href={buildCertUrl(true)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 transition-colors"
              >
                <Printer className="h-4 w-4" />
                <span>Print / Save A4 Certificate PDF</span>
              </a>
            </>
          ) : (
            <a
              href={buildLetterUrl(true)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 transition-colors"
            >
              <Printer className="h-4 w-4" />
              <span>Print / Save A4 Letter PDF</span>
            </a>
          )}
        </div>
      </div>

      {/* Prominent Document Mode Switcher */}
      <div className="inline-flex flex-wrap rounded-2xl border border-cobalt-900/12 bg-white p-1.5 shadow-sm gap-1.5">
        <button
          type="button"
          onClick={() => setDocMode("certificate")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
            docMode === "certificate"
              ? "bg-cobalt-950 text-sun-300 shadow"
              : "text-cobalt-900/75 hover:bg-canvas"
          }`}
        >
          <Award className="h-4 w-4" />
          <span>Advocate Certificate (A4 Landscape)</span>
        </button>
        <button
          type="button"
          onClick={() => setDocMode("letter")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
            docMode === "letter"
              ? "bg-cobalt-950 text-sun-300 shadow"
              : "text-cobalt-900/75 hover:bg-canvas"
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Verification Letter — ID Card Template (A4 Portrait)</span>
        </button>
      </div>

      {/* Main Split: Controls + Live A4 Preview */}
      <div className="grid gap-6 xl:grid-cols-12 items-start">
        {/* Left Controls Panel */}
        <div className="xl:col-span-4 rounded-3xl border border-cobalt-900/10 bg-white p-5 shadow-sm space-y-5">
          {/* Style Switcher (Certificate only — Letter uses unified ID Card Template) */}
          {docMode === "certificate" ? (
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
          ) : (
            <div className="rounded-2xl border border-cobalt-600/20 bg-cobalt-50/70 p-3.5 text-xs text-cobalt-900">
              <p className="font-display font-extrabold text-cobalt-950 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-sun-600" />
                <span>ID Card Edition Letterhead</span>
              </p>
              <p className="mt-1 text-[11px] text-cobalt-900/75">
                Matches your WE RISE VOICES ID cards &amp; Certificates with Navy/Yellow bands, official seal, MBG footer chip, and live verification QR.
              </p>
            </div>
          )}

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
              <option value="__blank__">— Blank Printable Template —</option>
              {advocates.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.code} · {a.full_name}
                </option>
              ))}
            </select>
          </div>

          {/* Recipient Name + Title Case */}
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
                Official ID Code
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

          {/* Letter-only extra fields */}
          {docMode === "letter" && (
            <div className="space-y-3 border-t border-cobalt-900/10 pt-3">
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1">
                    Reference Number
                  </label>
                  <input
                    value={refNumber}
                    onChange={(e) => setRefNumber(e.target.value)}
                    placeholder="WRV/VER/2026/WRV-BO-0016"
                    className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 font-mono text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1">
                    Addressed To / Salutation
                  </label>
                  <input
                    value={salutation}
                    onChange={(e) => setSalutation(e.target.value)}
                    placeholder="TO WHOM IT MAY CONCERN,"
                    className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1">
                    Additional Institutional Note (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="e.g. Specific fellowship, university, or partnership confirmation detail…"
                    className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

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

          {(docMode === "letter" || style === "idcard") && (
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
                checked={docMode === "certificate" ? showCertQr : showLetterQr}
                onChange={(e) =>
                  docMode === "certificate"
                    ? setShowCertQr(e.target.checked)
                    : setShowLetterQr(e.target.checked)
                }
              />
              <QrCode className="h-4 w-4 text-cobalt-600 shrink-0" />
              <span>Stamp live scannable verification QR code</span>
            </label>
          )}

          {/* Full-Screen Action */}
          <div className="flex flex-col gap-2 pt-2 border-t border-cobalt-900/10">
            <a
              href={docMode === "certificate" ? buildCertUrl(false) : buildLetterUrl(false)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-cobalt-900/15 bg-white px-4 py-2 text-xs font-bold text-cobalt-800 hover:bg-canvas"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>
                {docMode === "certificate" ? "Open Full-Screen A4 Certificate" : "Open Full-Screen A4 Letter"}
              </span>
            </a>
          </div>
        </div>

        {/* Right Live Scaled A4 Preview */}
        <div className="xl:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold uppercase tracking-wider text-cobalt-700">
              {docMode === "certificate"
                ? "Live A4 Landscape Preview (297mm × 210mm · Vector Print Quality)"
                : "Live A4 Portrait Preview (210mm × 297mm · ID Card Edition)"}
            </span>
            <span className="text-[11px] text-cobalt-900/60">
              Click <strong>Print / Save A4 PDF</strong> to export at full vector print quality.
            </span>
          </div>

          <div
            ref={previewWrapRef}
            className="w-full overflow-hidden rounded-3xl border border-cobalt-900/15 bg-slate-900/95 p-3 sm:p-5 shadow-xl"
          >
            <div
              style={{
                width: `${sheetW * scale}px`,
                height: `${sheetH * scale}px`,
                margin: "0 auto",
                position: "relative",
                overflow: "hidden",
                borderRadius: "6px",
                boxShadow: "0 18px 45px rgba(0,0,0,0.45)",
              }}
            >
              <div
                style={{
                  width: `${sheetW}px`,
                  height: `${sheetH}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                {docMode === "certificate" ? (
                  <CertificateSheet
                    style={style}
                    showQr={showCertQr}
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
                ) : (
                  <LetterSheet
                    showQr={showLetterQr}
                    data={{
                      recipientName,
                      certificateId,
                      position: selectedAdv?.position || "Youth Advocate",
                      leadershipLabel: selectedAdv ? LEADERSHIP_LABELS[selectedAdv.leadership] : "Advocate",
                      locationLabel,
                      statusLabel,
                      interests: selectedAdv?.interests ?? [],
                      joinedOn: selectedAdv?.joined_on
                        ? formatDate(selectedAdv.joined_on, { month: "long", year: "numeric" })
                        : "Verified Official Register",
                      issueDate: issueDate || todayDisplay(),
                      refNumber,
                      salutation,
                      customNote,
                      executiveDirector: edName,
                      programmeCoordinator: pcName,
                      verificationEmail,
                      portalUrl,
                      qrImageUrl: selectedAdv ? `/api/advocates/${selectedAdv.slug}/qr?format=svg` : null,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
