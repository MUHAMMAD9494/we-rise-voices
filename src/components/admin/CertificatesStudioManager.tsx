"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Layers,
  Package,
  Printer,
  QrCode,
  RectangleVertical,
  Sparkles,
  Square,
  Wand2,
} from "lucide-react";
import type { Advocate, ExecutiveDirectorProfile, Lga, SiteSettings } from "@/lib/types";
import { LEADERSHIP_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { CertificateSheet, type CertificateStyle } from "./CertificateSheet";
import { LetterSheet } from "./LetterSheet";
import { AdvocatePostSheet, type PostFormat } from "./AdvocatePostSheet";
import { downloadBulkPostsZip } from "@/lib/client-posts-zip";

export type StudioDocMode = "certificate" | "letter" | "post";

const CERT_PX_W = (297 * 96) / 25.4; // ~1122.52 px (A4 Landscape)
const CERT_PX_H = (210 * 96) / 25.4; // ~793.70 px
const LETTER_PX_W = (210 * 96) / 25.4; // ~793.70 px (A4 Portrait)
const LETTER_PX_H = (297 * 96) / 25.4; // ~1122.52 px
const POST_PX_W = 1080;
const POST_PORTRAIT_H = 1350;
const POST_SQUARE_H = 1080;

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

  // Social Post-specific controls
  const [postFormat, setPostFormat] = useState<PostFormat>("portrait");
  const [postGroup, setPostGroup] = useState<"published" | "active" | "alumni">("published");
  const [showPostQr, setShowPostQr] = useState<boolean>(true);
  const [postHeadline, setPostHeadline] = useState<string>("");
  const [postTagline, setPostTagline] = useState<string>("");
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);
  const [zipProgress, setZipProgress] = useState<{ done: number; total: number } | null>(null);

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

  // Responsive scale calculation for crisp live preview
  const previewWrapRef = useRef<HTMLDivElement | null>(null);
  const sheetW =
    docMode === "certificate" ? CERT_PX_W : docMode === "letter" ? LETTER_PX_W : POST_PX_W;
  const sheetH =
    docMode === "certificate"
      ? CERT_PX_H
      : docMode === "letter"
      ? LETTER_PX_H
      : postFormat === "square"
      ? POST_SQUARE_H
      : POST_PORTRAIT_H;
  const [scale, setScale] = useState<number>(0.65);

  useEffect(() => {
    const node = previewWrapRef.current;
    if (!node) return;
    const recompute = () => {
      const w = node.clientWidth - 24;
      if (w > 0) {
        const cap = docMode === "post" ? 0.56 : docMode === "letter" ? 0.88 : 1;
        const maxScale = Math.min(cap, w / sheetW);
        setScale(Math.max(0.24, maxScale));
      }
    };
    recompute();
    const ro = new ResizeObserver(recompute);
    ro.observe(node);
    return () => ro.disconnect();
  }, [docMode, sheetW, postFormat]);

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

  const buildPostPngUrl = (download: boolean) => {
    const qs = new URLSearchParams();
    if (selectedAdv) qs.set("advocateId", selectedAdv.id);
    qs.set("style", style);
    qs.set("format", postFormat);
    qs.set("qr", showPostQr ? "1" : "0");
    qs.set("case", titleCase ? "title" : "raw");
    if (recipientName.trim()) qs.set("name", recipientName.trim());
    if (certificateId.trim()) qs.set("id", certificateId.trim());
    if (postHeadline.trim()) qs.set("headline", postHeadline.trim());
    if (postTagline.trim()) qs.set("tagline", postTagline.trim());
    if (verificationEmail.trim()) qs.set("email", verificationEmail.trim());
    if (download) qs.set("download", "1");
    return `/api/admin/advocates/post-card?${qs.toString()}`;
  };

  const handleDownloadBulkPostsZip = async () => {
    const targetList =
      postGroup === "active"
        ? publishedList.filter((a) => a.status === "active")
        : postGroup === "alumni"
        ? publishedList.filter((a) => a.status === "alumni")
        : publishedList;
    if (targetList.length === 0) return;
    setZipProgress({ done: 0, total: targetList.length });
    try {
      const origin =
        typeof window !== "undefined"
          ? window.location.origin
          : "https://we-rise-voices.wrv-ng.workers.dev";
      await downloadBulkPostsZip({
        items: targetList.map((a) => ({
          id: a.id,
          slug: a.slug,
          code: a.code,
          fullName: titleCase ? toTitleCase(a.full_name) : a.full_name,
          position: a.position,
          locationLabel: `${lgaNameMap.get(a.lga_id) || a.lga_id || a.state}, ${a.state}`,
          status: a.status,
          cohort: a.cohort || "",
        })),
        groupLabel: postGroup,
        style,
        format: postFormat,
        showQr: showPostQr,
        titleCase,
        headline: postHeadline,
        tagline: postTagline,
        verificationEmail,
        siteOrigin: origin,
        onProgress: (done, total) => setZipProgress({ done, total }),
      });
    } catch (e) {
      alert(e instanceof Error ? e.message : "Could not generate ZIP archive.");
    } finally {
      setZipProgress(null);
    }
  };

  const buildPostsGalleryUrl = () => {
    const qs = new URLSearchParams();
    qs.set("group", postGroup);
    qs.set("style", style);
    qs.set("format", postFormat);
    qs.set("qr", showPostQr ? "1" : "0");
    qs.set("case", titleCase ? "title" : "raw");
    return `/admin/posts/batch?${qs.toString()}`;
  };

  const copySelectedCaption = async () => {
    const name = recipientName.trim() || selectedAdv?.full_name || "Advocate";
    const pos = selectedAdv?.position || "Youth Advocate";
    const isAlum = selectedAdv?.status === "alumni";
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://we-rise-voices.wrv-ng.workers.dev";
    const profileLink = selectedAdv
      ? `${origin}/advocates/${selectedAdv.slug}?ref=qr&code=${encodeURIComponent(selectedAdv.code)}`
      : `${origin}/advocates`;
    const caption = isAlum
      ? `Honouring Our Alumni Network — ${name}\n\nFormer ${pos} representing ${locationLabel}${selectedAdv?.cohort ? ` (${selectedAdv.cohort})` : ""}.\nCredential ID: ${certificateId || selectedAdv?.code || ""}\n\nWe celebrate the lasting impact of our WE RISE VOICES Alumni Fellows who continue advancing responsible youth leadership and community progress.\n\nVerify profile: ${profileLink}\n#WeRiseVoices #AlumniNetwork #FromLocalVoicesToGlobalImpact #AmplifyNotAttack #BornoYouth #MBGDynamic`
      : `Meet Our Advocate — ${name}\n\nServing as ${pos} representing ${locationLabel} with WE RISE VOICES.\nOfficial Credential ID: ${certificateId || selectedAdv?.code || ""}\n\nTogether, we amplify local voices, promote human dignity, and drive positive social change — "Amplify, Not Attack."\n\nView official verified profile: ${profileLink}\n#WeRiseVoices #MeetOurAdvocates #FromLocalVoicesToGlobalImpact #AmplifyNotAttack #BornoYouth #MBGDynamic`;
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2200);
    } catch {
      /* ignore */
    }
  };

  const publishedList = advocates.filter(
    (a) =>
      a.is_published &&
      !a.is_restricted &&
      a.consent.consent_obtained &&
      (!a.consent.is_minor || a.consent.guardian_consent)
  );
  const publishedCount = publishedList.length;
  const activePublishedCount = publishedList.filter((a) => a.status === "active").length;
  const alumniPublishedCount = publishedList.filter((a) => a.status === "alumni").length;
  const postGroupCount =
    postGroup === "active"
      ? activePublishedCount
      : postGroup === "alumni"
      ? alumniPublishedCount
      : publishedCount;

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
            <span>Certificates, Letters &amp; Spotlight Posts Studio</span>
          </h2>
          <p className="text-xs text-cobalt-900/65 mt-0.5">
            Advocate Certificates, Official Verification Letters, and Ready-to-Post Social Media Cards — all matching your exact WE RISE VOICES ID card &amp; certificate design.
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
          ) : docMode === "letter" ? (
            <a
              href={buildLetterUrl(true)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 transition-colors"
            >
              <Printer className="h-4 w-4" />
              <span>Print / Save A4 Letter PDF</span>
            </a>
          ) : (
            <>
              <a
                href={buildPostsGalleryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-600/25 bg-cobalt-50 px-4 py-2 text-xs font-extrabold text-cobalt-800 hover:bg-cobalt-100 transition-colors"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>View All {postGroupCount} Posts Gallery</span>
              </a>
              <button
                type="button"
                disabled={!!zipProgress || postGroupCount === 0}
                onClick={() => void handleDownloadBulkPostsZip()}
                className="inline-flex items-center gap-2 rounded-full bg-sun-400 px-5 py-2.5 text-xs font-extrabold text-cobalt-950 shadow hover:bg-sun-300 disabled:opacity-70 transition-colors cursor-pointer"
              >
                <Package className="h-4 w-4" />
                <span>
                  {zipProgress
                    ? `Generating ${zipProgress.done}/${zipProgress.total} PNGs…`
                    : `Download All ${postGroupCount} PNGs (ZIP)`}
                </span>
              </button>
              {selectedAdv && (
                <a
                  href={buildPostPngUrl(true)}
                  download
                  className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-700 px-4 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>Download This PNG</span>
                </a>
              )}
            </>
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
          <span>Verification Letter (A4 Portrait)</span>
        </button>
        <button
          type="button"
          onClick={() => setDocMode("post")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
            docMode === "post"
              ? "bg-cobalt-950 text-sun-300 shadow"
              : "text-cobalt-900/75 hover:bg-canvas"
          }`}
        >
          <ImageIcon className="h-4 w-4" />
          <span>Advocate Spotlight Posts (Social PNG)</span>
        </button>
      </div>

      {/* Main Split: Controls + Live A4 Preview */}
      <div className="grid gap-6 xl:grid-cols-12 items-start">
        {/* Left Controls Panel */}
        <div className="xl:col-span-4 rounded-3xl border border-cobalt-900/10 bg-white p-5 shadow-sm space-y-5">
          {/* Style Switcher (Certificate & Post share ID Card Edition vs Classic Gold) */}
          {docMode === "certificate" || docMode === "post" ? (
            <div className="space-y-3">
              <div className="space-y-2">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-cobalt-700">
                  {docMode === "post" ? "Post Design Template" : "Certificate Design Edition"}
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
                      Archival ivory &amp; gold guilloché certificate frame
                    </p>
                  </button>
                </div>
              </div>

              {docMode === "post" && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPostFormat("portrait")}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                      postFormat === "portrait"
                        ? "border-teal-600 bg-teal-50 text-teal-900"
                        : "border-cobalt-900/12 bg-canvas text-cobalt-800"
                    }`}
                  >
                    <RectangleVertical className="h-3.5 w-3.5" />
                    <span>4:5 Portrait (IG/FB)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPostFormat("square")}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                      postFormat === "square"
                        ? "border-teal-600 bg-teal-50 text-teal-900"
                        : "border-cobalt-900/12 bg-canvas text-cobalt-800"
                    }`}
                  >
                    <Square className="h-3.5 w-3.5" />
                    <span>1:1 Square (WA/X)</span>
                  </button>
                </div>
              )}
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
                  {a.code} · {a.full_name} {a.status === "alumni" ? "(Alumni)" : ""}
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

          {/* Post-only custom controls + Bulk ZIP group selector */}
          {docMode === "post" && (
            <div className="space-y-3 border-t border-cobalt-900/10 pt-3">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Bulk Export Group (for Download All ZIP &amp; Gallery)
                </label>
                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                  {(
                    [
                      ["published", `All (${publishedCount})`],
                      ["active", `Active (${activePublishedCount})`],
                      ["alumni", `Alumni (${alumniPublishedCount})`],
                    ] as const
                  ).map(([g, label]) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setPostGroup(g)}
                      className={`rounded-xl border py-2 cursor-pointer ${
                        postGroup === g
                          ? "border-cobalt-700 bg-cobalt-700 text-white"
                          : "border-cobalt-900/12 bg-canvas text-cobalt-900"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Top Pill Headline (optional override)
                </label>
                <input
                  value={postHeadline}
                  onChange={(e) => setPostHeadline(e.target.value)}
                  placeholder={
                    selectedAdv?.status === "alumni"
                      ? "Default: DISTINGUISHED ALUMNI FELLOW"
                      : "Default: MEET OUR ADVOCATE"
                  }
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Bottom Quote / Motto (optional override)
                </label>
                <input
                  value={postTagline}
                  onChange={(e) => setPostTagline(e.target.value)}
                  placeholder="Default: Amplify, Not Attack..."
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}

          {docMode !== "post" && (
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
          )}

          {(docMode === "letter" || docMode === "post" || style === "idcard") && (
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
                checked={
                  docMode === "certificate"
                    ? showCertQr
                    : docMode === "letter"
                    ? showLetterQr
                    : showPostQr
                }
                onChange={(e) => {
                  if (docMode === "certificate") setShowCertQr(e.target.checked);
                  else if (docMode === "letter") setShowLetterQr(e.target.checked);
                  else setShowPostQr(e.target.checked);
                }}
              />
              <QrCode className="h-4 w-4 text-cobalt-600 shrink-0" />
              <span>Stamp live scannable verification QR code</span>
            </label>
          )}

          {/* Full-Screen / Caption Actions */}
          <div className="flex flex-col gap-2 pt-2 border-t border-cobalt-900/10">
            {docMode === "post" ? (
              <>
                <button
                  type="button"
                  onClick={() => void copySelectedCaption()}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-cobalt-900/15 bg-white px-4 py-2 text-xs font-bold text-cobalt-800 hover:bg-canvas cursor-pointer"
                >
                  {copiedCaption ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal-600" />
                      <span>Social Media Caption Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Ready-to-Post Social Caption</span>
                    </>
                  )}
                </button>
                <a
                  href={buildPostsGalleryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-cobalt-600/20 bg-cobalt-50 px-4 py-2 text-xs font-extrabold text-cobalt-800 hover:bg-cobalt-100"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open All {postGroupCount} Posts Gallery</span>
                </a>
              </>
            ) : (
              <a
                href={docMode === "certificate" ? buildCertUrl(false) : buildLetterUrl(false)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-cobalt-900/15 bg-white px-4 py-2 text-xs font-bold text-cobalt-800 hover:bg-canvas"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>
                  {docMode === "certificate"
                    ? "Open Full-Screen A4 Certificate"
                    : "Open Full-Screen A4 Letter"}
                </span>
              </a>
            )}
          </div>
        </div>

        {/* Right Live Scaled A4 Preview */}
        <div className="xl:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold uppercase tracking-wider text-cobalt-700">
              {docMode === "certificate"
                ? "Live A4 Landscape Preview (297mm × 210mm · Vector Print Quality)"
                : docMode === "letter"
                ? "Live A4 Portrait Preview (210mm × 297mm · ID Card Edition)"
                : postFormat === "square"
                ? "Live Social Media Post Preview (1080×1080px · Square 1:1 PNG)"
                : "Live Social Media Post Preview (1080×1350px · Portrait 4:5 PNG)"}
            </span>
            <span className="text-[11px] text-cobalt-900/60">
              {docMode === "post"
                ? "Export single 1080px PNG or Download All Posts ZIP (includes ready captions)."
                : "Click Print / Save A4 PDF to export at full vector print quality."}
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
                ) : docMode === "letter" ? (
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
                ) : (
                  <AdvocatePostSheet
                    style={style}
                    format={postFormat}
                    showQr={showPostQr}
                    data={{
                      id: selectedAdv?.id || "preview",
                      slug: selectedAdv?.slug || "preview",
                      fullName: recipientName || selectedAdv?.full_name || "Advocate’s Full Name",
                      code: certificateId || selectedAdv?.code || "WRV-BO-0001",
                      position: selectedAdv?.position || "Youth Advocate",
                      locationLabel,
                      status: selectedAdv?.status || "active",
                      cohort: selectedAdv?.cohort || "",
                      photoUrl: selectedAdv?.photo_url || null,
                      qrImageUrl: selectedAdv ? `/api/advocates/${selectedAdv.slug}/qr?format=svg` : null,
                      verificationEmail,
                      headline: postHeadline,
                      tagline: postTagline,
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
