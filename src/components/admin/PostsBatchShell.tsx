"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Check,
  Copy,
  Download,
  Package,
  Printer,
  QrCode,
  Sparkles,
  Square,
  RectangleVertical,
} from "lucide-react";
import {
  AdvocatePostSheet,
  type AdvocatePostData,
  type PostFormat,
  type PostStyle,
} from "./AdvocatePostSheet";
import { downloadBulkPostsZip } from "@/lib/client-posts-zip";

interface Props {
  items: AdvocatePostData[];
  initialStyle: PostStyle;
  initialFormat: PostFormat;
  initialShowQr: boolean;
  initialGroup: "published" | "active" | "alumni" | "all";
  siteOrigin: string;
}

export function PostsBatchShell({
  items,
  initialStyle,
  initialFormat,
  initialShowQr,
  initialGroup,
  siteOrigin,
}: Props) {
  const [style, setStyle] = useState<PostStyle>(initialStyle);
  const [format, setFormat] = useState<PostFormat>(initialFormat);
  const [showQr, setShowQr] = useState<boolean>(initialShowQr);
  const [group, setGroup] = useState<"published" | "active" | "alumni" | "all">(initialGroup);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState<{ done: number; total: number } | null>(null);

  const visibleItems = useMemo(() => {
    if (group === "active") return items.filter((i) => i.status === "active");
    if (group === "alumni") return items.filter((i) => i.status === "alumni");
    return items;
  }, [items, group]);

  const activeCount = items.filter((i) => i.status === "active").length;
  const alumniCount = items.filter((i) => i.status === "alumni").length;

  const handleDownloadAllZip = async () => {
    if (visibleItems.length === 0) return;
    setZipProgress({ done: 0, total: visibleItems.length });
    try {
      await downloadBulkPostsZip({
        items: visibleItems.map((i) => ({
          id: i.id,
          slug: i.slug,
          code: i.code,
          fullName: i.fullName,
          position: i.position,
          locationLabel: i.locationLabel,
          status: i.status,
          cohort: i.cohort || "",
        })),
        groupLabel: group,
        style,
        format,
        showQr,
        titleCase: true,
        verificationEmail: visibleItems[0]?.verificationEmail || "",
        siteOrigin,
        onProgress: (done, total) => setZipProgress({ done, total }),
      });
    } catch (e) {
      alert(e instanceof Error ? e.message : "Could not generate ZIP archive.");
    } finally {
      setZipProgress(null);
    }
  };

  const singlePngUrl = (item: AdvocatePostData) =>
    `/api/admin/advocates/post-card?advocateId=${encodeURIComponent(item.id)}&style=${style}&format=${format}&qr=${showQr ? "1" : "0"}&download=1`;

  const copyCaption = async (item: AdvocatePostData) => {
    const profileUrl = `${siteOrigin}/advocates/${item.slug}?ref=qr&code=${encodeURIComponent(item.code)}`;
    const caption =
      item.status === "alumni"
        ? `Honouring Our Alumni Network — ${item.fullName}\n\nFormer ${item.position} representing ${item.locationLabel}${item.cohort ? ` (${item.cohort})` : ""}.\nCredential ID: ${item.code}\n\nWe celebrate the lasting impact of our WE RISE VOICES Alumni Fellows who continue advancing responsible youth leadership and community progress.\n\nVerify profile: ${profileUrl}\n#WeRiseVoices #AlumniNetwork #FromLocalVoicesToGlobalImpact #AmplifyNotAttack #BornoYouth #MBGDynamic`
        : `Meet Our Advocate — ${item.fullName}\n\nServing as ${item.position} representing ${item.locationLabel} with WE RISE VOICES.\nOfficial Credential ID: ${item.code}\n\nTogether, we amplify local voices, promote human dignity, and drive positive social change — "Amplify, Not Attack."\n\nView official verified profile: ${profileUrl}\n#WeRiseVoices #MeetOurAdvocates #FromLocalVoicesToGlobalImpact #AmplifyNotAttack #BornoYouth #MBGDynamic`;
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      /* ignore */
    }
  };

  const cardW = 1080;
  const cardH = format === "square" ? 1080 : 1350;
  const previewScale = 0.34;

  return (
    <div className="wrv-print-root min-h-screen bg-slate-950 text-white print:min-h-0 print:bg-white">
      <link rel="stylesheet" href="/certificates/fonts.css" />
      <style>{`
        @page {
          size: ${format === "square" ? "210mm 210mm" : "210mm 262.5mm"};
          margin: 0;
        }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          iframe, .wrv-posts-toolbar, .wrv-posts-grid-screen {
            display: none !important;
          }
          .wrv-posts-print-pages {
            display: block !important;
          }
          .wrv-post-print-page {
            width: 210mm !important;
            height: ${format === "square" ? "209.5mm" : "262mm"} !important;
            overflow: hidden !important;
            page-break-after: always !important;
            break-after: page !important;
            position: relative !important;
          }
          .wrv-post-print-page:last-child {
            page-break-after: auto !important;
            break-after: auto !important;
          }
          .wrv-post-print-scaler {
            transform-origin: top left;
            transform: scale(${(210 * 96) / 25.4 / 1080});
          }
        }
      `}</style>

      {/* Top Action Toolbar */}
      <div className="wrv-posts-toolbar sticky top-0 z-40 border-b border-white/10 bg-cobalt-950/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
            <div>
              <h1 className="font-display text-sm sm:text-base font-extrabold text-white">
                All Advocate Spotlight Posts ({visibleItems.length})
              </h1>
              <p className="text-[11px] text-cobalt-200">
                Download every post as ready-to-upload 1080px PNGs in one ZIP (with captions) or individually below.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Group Filter */}
            <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-0.5 text-[11px] font-bold">
              {(
                [
                  ["published", `All (${items.length})`],
                  ["active", `Active (${activeCount})`],
                  ["alumni", `Alumni (${alumniCount})`],
                ] as const
              ).map(([g, label]) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroup(g)}
                  className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                    group === g ? "bg-sun-400 text-cobalt-950" : "text-cobalt-100 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Style Switcher */}
            <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setStyle("idcard")}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 cursor-pointer ${
                  style === "idcard" ? "bg-sun-400 text-cobalt-950" : "text-cobalt-100"
                }`}
              >
                <Award className="h-3 w-3" />
                <span>ID Card</span>
              </button>
              <button
                type="button"
                onClick={() => setStyle("classic")}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 cursor-pointer ${
                  style === "classic" ? "bg-sun-400 text-cobalt-950" : "text-cobalt-100"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>Classic Gold</span>
              </button>
            </div>

            {/* Format Switcher */}
            <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setFormat("portrait")}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 cursor-pointer ${
                  format === "portrait" ? "bg-teal-400 text-cobalt-950" : "text-cobalt-100"
                }`}
              >
                <RectangleVertical className="h-3 w-3" />
                <span>4:5</span>
              </button>
              <button
                type="button"
                onClick={() => setFormat("square")}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 cursor-pointer ${
                  format === "square" ? "bg-teal-400 text-cobalt-950" : "text-cobalt-100"
                }`}
              >
                <Square className="h-3 w-3" />
                <span>1:1</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowQr((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                showQr
                  ? "border-teal-400 bg-teal-500/20 text-teal-200"
                  : "border-white/20 bg-white/10 text-cobalt-100"
              }`}
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>{showQr ? "QR On" : "QR Off"}</span>
            </button>

            <button
              type="button"
              disabled={!!zipProgress || visibleItems.length === 0}
              onClick={() => void handleDownloadAllZip()}
              className="inline-flex items-center gap-1.5 rounded-full bg-sun-400 px-4 py-2 text-xs font-extrabold text-cobalt-950 shadow-lg hover:bg-sun-300 disabled:opacity-70 cursor-pointer"
            >
              <Package className="h-4 w-4" />
              <span>
                {zipProgress
                  ? `Generating ${zipProgress.done}/${zipProgress.total}…`
                  : `Download All ${visibleItems.length} PNGs (ZIP)`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Screen Gallery Grid */}
      <div className="wrv-posts-grid-screen mx-auto max-w-7xl px-4 py-8">
        {visibleItems.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 justify-items-center">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col items-center rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-xl"
              >
                <div
                  style={{
                    width: `${cardW * previewScale}px`,
                    height: `${cardH * previewScale}px`,
                    overflow: "hidden",
                    borderRadius: "10px",
                    boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
                  }}
                >
                  <div
                    style={{
                      width: `${cardW}px`,
                      height: `${cardH}px`,
                      transform: `scale(${previewScale})`,
                      transformOrigin: "top left",
                    }}
                  >
                    <AdvocatePostSheet data={item} style={style} format={format} showQr={showQr} />
                  </div>
                </div>

                <div className="mt-4 w-full flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-extrabold text-white truncate">
                      {item.fullName}
                    </p>
                    <p className="text-[11px] text-cobalt-200 truncate">
                      {item.code} · {item.status === "alumni" ? "Alumni Fellow" : "Active Advocate"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void copyCaption(item)}
                      title="Copy ready-to-post social caption"
                      className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-white/20 cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-teal-300" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Caption</span>
                        </>
                      )}
                    </button>
                    <a
                      href={singlePngUrl(item)}
                      download
                      className="inline-flex items-center gap-1 rounded-full bg-sun-400 px-3 py-1.5 text-[11px] font-extrabold text-cobalt-950 hover:bg-sun-300"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PNG</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-white/15 bg-white/5 p-14 text-center">
            <p className="font-display text-lg font-bold text-white">No advocates in this group yet.</p>
          </div>
        )}
      </div>

      {/* Print-Only Full-Resolution Pages */}
      <div className="wrv-posts-print-pages hidden">
        {visibleItems.map((item) => (
          <div key={`print-${item.id}`} className="wrv-post-print-page">
            <div className="wrv-post-print-scaler">
              <AdvocatePostSheet data={item} style={style} format={format} showQr={showQr} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
