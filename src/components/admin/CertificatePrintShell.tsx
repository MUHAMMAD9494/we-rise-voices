"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Award, Printer, QrCode, Sparkles } from "lucide-react";
import {
  CertificateSheet,
  type CertificateData,
  type CertificateStyle,
} from "./CertificateSheet";

interface Props {
  items: CertificateData[];
  initialStyle: CertificateStyle;
  initialShowQr: boolean;
  autoPrint?: boolean;
  isBatch?: boolean;
}

export function CertificatePrintShell({
  items,
  initialStyle,
  initialShowQr,
  autoPrint = false,
  isBatch = false,
}: Props) {
  const [style, setStyle] = useState<CertificateStyle>(initialStyle);
  const [showQr, setShowQr] = useState<boolean>(initialShowQr);
  const [preparing, setPreparing] = useState<boolean>(false);

  const waitForAssets = async () => {
    try {
      if (document.fonts?.ready) await document.fonts.ready;
    } catch {
      /* ignore */
    }
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>(".wrv-cert-stage img"));
    await Promise.all(
      imgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete) {
              if (typeof img.decode === "function") {
                img.decode().then(() => resolve()).catch(() => resolve());
              } else {
                resolve();
              }
              return;
            }
            const done = () => resolve();
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
            setTimeout(done, 4000);
          })
      )
    );
  };

  const handlePrint = async () => {
    setPreparing(true);
    try {
      await waitForAssets();
      await new Promise((r) => setTimeout(r, 120));
      window.print();
    } finally {
      setPreparing(false);
    }
  };

  useEffect(() => {
    if (!autoPrint) return;
    let cancelled = false;
    const trigger = async () => {
      await waitForAssets();
      if (!cancelled) {
        setTimeout(() => {
          if (!cancelled) window.print();
        }, 350);
      }
    };
    void trigger();
    return () => {
      cancelled = true;
    };
  }, [autoPrint]);

  return (
    <div className="wrv-print-root min-h-screen bg-slate-900 print:min-h-0 print:bg-white">
      {/* Self-hosted Certificate Fonts (Cinzel, Cormorant Garamond, Montserrat) */}
      <link rel="stylesheet" href="/certificates/fonts.css" />
      <style>{`
        @page {
          size: 297mm 210mm;
          margin: 0;
        }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            width: 297mm !important;
            height: ${isBatch ? "auto" : "209.5mm"} !important;
            min-height: 0 !important;
            overflow: ${isBatch ? "visible" : "hidden"} !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          iframe {
            display: none !important;
          }
          .wrv-print-root {
            min-height: 0 !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }
          .wrv-print-root, .wrv-print-root * {
            visibility: visible !important;
          }
          .wrv-cert-toolbar {
            display: none !important;
          }
          .wrv-cert-stage {
            padding: 0 !important;
            margin: 0 !important;
            gap: 0 !important;
            overflow: ${isBatch ? "visible" : "hidden"} !important;
            height: ${isBatch ? "auto" : "209.5mm"} !important;
            background: #ffffff !important;
            display: block !important;
          }
          .wrv-cert-page-wrap {
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            width: 297mm !important;
            height: 209.5mm !important;
            max-height: 209.5mm !important;
            overflow: hidden !important;
            position: relative !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            break-after: page !important;
            page-break-after: always !important;
          }
          .wrv-cert-page-wrap:last-child {
            break-after: auto !important;
            page-break-after: auto !important;
          }
        }
      `}</style>

      {/* Screen-only Print & Customization Bar */}
      <div className="wrv-cert-toolbar sticky top-0 z-40 border-b border-white/10 bg-cobalt-950/95 px-4 py-3 text-white backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
            <div className="text-xs">
              <p className="font-display font-extrabold text-white">
                {isBatch
                  ? `Batch Advocate Certificates (${items.length} A4 Pages)`
                  : `Certificate — ${items[0]?.recipientName || "Blank Template"}`}
              </p>
              <p className="text-[11px] text-cobalt-200">
                Print Tip: Choose <strong>Save as PDF</strong>, Paper <strong>A4 Landscape</strong>, Margins <strong>None</strong>, and <strong>Background graphics ON</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setStyle("idcard")}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-colors cursor-pointer ${
                  style === "idcard" ? "bg-sun-400 text-cobalt-950" : "text-cobalt-100 hover:text-white"
                }`}
              >
                <Award className="h-3 w-3" />
                <span>ID Card Edition</span>
              </button>
              <button
                type="button"
                onClick={() => setStyle("classic")}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-colors cursor-pointer ${
                  style === "classic" ? "bg-sun-400 text-cobalt-950" : "text-cobalt-100 hover:text-white"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>Classic Gold</span>
              </button>
            </div>

            {items.some((i) => i.qrImageUrl) && (
              <button
                type="button"
                onClick={() => setShowQr((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  showQr
                    ? "border-teal-400 bg-teal-500/20 text-teal-200"
                    : "border-white/20 bg-white/10 text-cobalt-100 hover:bg-white/20"
                }`}
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>{showQr ? "QR On" : "Add QR"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void handlePrint()}
              disabled={preparing}
              className="inline-flex items-center gap-1.5 rounded-full bg-sun-400 px-5 py-2 text-xs font-extrabold text-cobalt-950 shadow-lg hover:bg-sun-300 disabled:opacity-70 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>
                {preparing
                  ? "Preparing PDF…"
                  : isBatch
                  ? `Print / Save All ${items.length} PDF`
                  : "Print / Save A4 PDF"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Rendered A4 Landscape Certificate Sheets */}
      <div className="wrv-cert-stage flex flex-col items-center gap-8 overflow-x-auto px-4 py-8">
        {items.map((item, idx) => (
          <div
            key={`${item.certificateId || "cert"}-${idx}`}
            className="wrv-cert-page-wrap shrink-0 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.45)]"
          >
            <CertificateSheet style={style} data={item} showQr={showQr} />
          </div>
        ))}
      </div>
    </div>
  );
}
