"use client";

import React, { useState } from "react";
import { Check, Copy, Download, Printer, QrCode, ShieldCheck, X } from "lucide-react";
import { WeRiseVoicesLogo } from "./BrandLogos";
import { AdvocateAvatar } from "./AdvocateAvatar";

export interface QrAdvocateInfo {
  slug: string;
  code: string;
  full_name: string;
  position: string;
  lga_name: string;
  state: string;
  photo_url: string | null;
}

/**
 * Generates and renders a verifiable, downloadable & printable QR Credential
 * for any advocate (both on public profile pages and in the Admin Dashboard).
 */
export function AdvocateQrCard({
  advocate,
  compact = false,
}: {
  advocate: QrAdvocateInfo;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const qrPngUrl = `/api/advocates/${encodeURIComponent(advocate.slug)}/qr?format=png`;
  const qrPngDownload = `/api/advocates/${encodeURIComponent(advocate.slug)}/qr?format=png&download=1`;
  const qrSvgDownload = `/api/advocates/${encodeURIComponent(advocate.slug)}/qr?format=svg&download=1`;

  const printQrCard = () => {
    document.body.classList.add("wrv-printing-qr");
    const cleanup = () => {
      document.body.classList.remove("wrv-printing-qr");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 2500);
  };

  const copyProfileLink = async () => {
    try {
      const link = `${window.location.origin}/advocates/${advocate.slug}?ref=qr&code=${encodeURIComponent(advocate.code)}`;
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* ignore */
    }
  };

  if (compact) {
    return (
      <>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-600/20 bg-cobalt-50 px-3 py-1.5 text-xs font-bold text-cobalt-700 hover:bg-cobalt-100 transition-colors cursor-pointer"
        >
          <QrCode className="h-3.5 w-3.5" />
          <span>QR Card</span>
        </button>

        {modalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-cobalt-950/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={`QR verification card for ${advocate.full_name}`}
            onClick={() => setModalOpen(false)}
          >
            <div
              className="relative w-full max-w-md rounded-3xl bg-white p-6 pt-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-cobalt-800">
                  Official Advocate QR Card
                </span>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close QR modal"
                  className="rounded-full border border-cobalt-900/15 bg-canvas p-1.5 text-cobalt-900 hover:bg-cobalt-50 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <AdvocateQrCard advocate={advocate} />
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="space-y-4">
      {/* Printable Official Digital Verification Badge */}
      <div className="printable-credential overflow-hidden rounded-3xl border border-cobalt-900/12 bg-white shadow-xl">
        <div className="bg-brand-gradient px-5 py-4 text-white flex items-center justify-between gap-2">
          <WeRiseVoicesLogo variant="dark" size="sm" />
          <span className="rounded-full bg-sun-400/20 border border-sun-400/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sun-300">
            Verified Profile
          </span>
        </div>

        <div className="p-5 text-center">
          <div className="flex items-center gap-3 text-left mb-4">
            <AdvocateAvatar name={advocate.full_name} photoUrl={advocate.photo_url} size="sm" />
            <div className="min-w-0">
              <p className="font-display text-base font-extrabold text-cobalt-900 truncate">
                {advocate.full_name}
              </p>
              <p className="text-xs font-semibold text-teal-600 truncate">{advocate.position}</p>
              <p className="text-[11px] text-cobalt-900/65">
                {advocate.lga_name}, {advocate.state}
              </p>
            </div>
          </div>

          <div className="mx-auto inline-flex flex-col items-center rounded-2xl border-2 border-cobalt-600/15 bg-cobalt-50/50 p-3">
            <img
              src={qrPngUrl}
              alt={`Scannable QR code for ${advocate.full_name}'s WE RISE VOICES profile`}
              className="h-44 w-44 rounded-xl bg-white p-1.5 shadow-sm"
            />
            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-mono font-bold text-cobalt-700">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
              {advocate.code}
            </span>
          </div>

          <p className="mt-3 text-[11px] text-cobalt-900/60">
            Scan to view this advocate&apos;s official WE RISE VOICES profile
          </p>
        </div>
      </div>

      {/* Actions: Download PNG, Download SVG, Copy Link, Print */}
      <div className="grid grid-cols-2 gap-2">
        <a
          href={qrPngDownload}
          download
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cobalt-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-cobalt-700 transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download PNG</span>
        </a>
        <a
          href={qrSvgDownload}
          download
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cobalt-600/25 bg-cobalt-50 px-3.5 py-2.5 text-xs font-bold text-cobalt-800 hover:bg-cobalt-100 transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download SVG</span>
        </a>
        <button
          type="button"
          onClick={copyProfileLink}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2.5 text-xs font-bold text-cobalt-900 hover:bg-sand transition-colors cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-teal-600" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Link Copied" : "Copy Link"}</span>
        </button>
        <button
          type="button"
          onClick={printQrCard}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2.5 text-xs font-bold text-cobalt-900 hover:bg-sand transition-colors cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Print Card</span>
        </button>
      </div>
    </div>
  );
}
