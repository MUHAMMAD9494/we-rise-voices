"use client";

import React, { useEffect, useId, useMemo, useRef } from "react";

export type CertificateStyle = "idcard" | "classic";

export interface CertificateData {
  recipientName: string;
  certificateId: string;
  issueDate: string;
  executiveDirector: string;
  programmeCoordinator: string;
  verificationEmail: string;
  qrImageUrl?: string | null;
}

const f = (n: number) => +n.toFixed(3);

function polarWave(
  cx: number,
  cy: number,
  R: number,
  A: number,
  k: number,
  phi: number,
  steps = 720
): string {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = R + A * Math.sin(k * t + phi);
    d += `${i ? "L" : "M"}${f(cx + r * Math.cos(t))} ${f(cy + r * Math.sin(t))}`;
  }
  return d + "Z";
}

function lineWave(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  A: number,
  cycles: number,
  phi: number,
  step = 0.45
): string {
  const L = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / L;
  const uy = (y1 - y0) / L;
  const nx = -uy;
  const ny = ux;
  const n = Math.ceil(L / step);
  let d = "";
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * L;
    const o = A * Math.sin((s / L) * cycles * Math.PI * 2 + phi);
    d += `${i ? "L" : "M"}${f(x0 + ux * s + nx * o)} ${f(y0 + uy * s + ny * o)}`;
  }
  return d;
}

function sealPolygonPoints(rInner: number, rOuter: number): string {
  let pts = "";
  for (let i = 0; i < 96; i++) {
    const t = (i / 96) * Math.PI * 2;
    const r = i % 2 ? rInner : rOuter;
    pts += `${f(r * Math.cos(t))},${f(r * Math.sin(t))} `;
  }
  return pts.trim();
}

/**
 * Pixel-exact A4 Landscape (297mm × 210mm) WE RISE VOICES Advocate Certificate.
 * Supports both:
 *  - "idcard": Official ID Card Edition (Navy #0A2C56 + Yellow #F6B828 + MBG Chip + Rosette Watermark)
 *  - "classic": Ceremonial Archival Ivory + Braided Gold Guilloché Edition
 */
export function CertificateSheet({
  style = "idcard",
  data,
  showQr = false,
}: {
  style?: CertificateStyle;
  data: CertificateData;
  showQr?: boolean;
}) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "");
  const nameRef = useRef<HTMLDivElement | null>(null);

  // Auto-fit very long recipient names cleanly inside the 215mm center span
  useEffect(() => {
    const el = nameRef.current;
    if (!el) return;
    let cancelled = false;
    const baseSize = style === "idcard" ? 48 : 49;
    const fit = () => {
      if (cancelled || !nameRef.current) return;
      const target = nameRef.current;
      target.style.fontSize = `${baseSize}pt`;
      const maxPx = (215 * 96) / 25.4;
      let size = baseSize;
      while (target.scrollWidth > maxPx && size > 24) {
        size -= 1;
        target.style.fontSize = `${size}pt`;
      }
    };
    fit();
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(fit).catch(() => undefined);
    }
    return () => {
      cancelled = true;
    };
  }, [data.recipientName, style]);

  const idCardGeometry = useMemo(() => {
    const WX = 148.5;
    const WY = 120;
    const outerWaves = Array.from({ length: 8 }, (_, i) =>
      polarWave(WX, WY, 52, 6, 30, (i * Math.PI) / 4)
    );
    const innerWaves = Array.from({ length: 6 }, (_, i) =>
      polarWave(WX, WY, 36, 4, 20, (i * Math.PI) / 3)
    );
    const ticks = Array.from({ length: 96 }, (_, i) => {
      const t = (i / 96) * Math.PI * 2;
      const r0 = 61.5;
      const r1 = r0 + (i % 2 ? 3 : 6);
      return {
        x1: f(WX + r0 * Math.cos(t)),
        y1: f(WY + r0 * Math.sin(t)),
        x2: f(WX + r1 * Math.cos(t)),
        y2: f(WY + r1 * Math.sin(t)),
      };
    });
    const headerLines: number[] = [];
    for (let x = -40; x < 297; x += 2.2) headerLines.push(f(x));
    const sealPts = sealPolygonPoints(18.7, 19.8);
    return { outerWaves, innerWaves, ticks, headerLines, sealPts };
  }, []);

  const classicGeometry = useMemo(() => {
    const WX = 148.5;
    const WY = 113;
    const wmOuter = Array.from({ length: 8 }, (_, i) =>
      polarWave(WX, WY, 55, 6.5, 30, (i * Math.PI * 2) / 8)
    );
    const wmMid = Array.from({ length: 6 }, (_, i) =>
      polarWave(WX, WY, 38.5, 4.2, 20, (i * Math.PI * 2) / 6)
    );
    const wmInner = Array.from({ length: 5 }, (_, i) =>
      polarWave(WX, WY, 23, 3, 14, (i * Math.PI * 2) / 5)
    );
    const wmTicks = Array.from({ length: 96 }, (_, i) => {
      const t = (i / 96) * Math.PI * 2;
      const r0 = 64.6;
      const r1 = r0 + (i % 2 ? 3.2 : 6.5);
      return {
        x1: f(WX + r0 * Math.cos(t)),
        y1: f(WY + r0 * Math.sin(t)),
        x2: f(WX + r1 * Math.cos(t)),
        y2: f(WY + r1 * Math.sin(t)),
      };
    });

    const O = 6;
    const B = 15;
    const mid = (O + B) / 2;
    const sides: [number, number, number, number, number][] = [
      [B, mid, 297 - B, mid, 44],
      [297 - mid, B, 297 - mid, 210 - B, 30],
      [297 - B, 210 - mid, B, 210 - mid, 44],
      [mid, 210 - B, mid, B, 30],
    ];
    const braidPaths: string[] = [];
    const braidCenterLines: string[] = [];
    for (const [x0, y0, x1, y1, c] of sides) {
      for (let p = 0; p < 4; p++) {
        braidPaths.push(lineWave(x0, y0, x1, y1, 2.55, c, (p * Math.PI) / 2));
      }
      braidCenterLines.push(`M${x0} ${y0}L${x1} ${y1}`);
    }

    const medallions = [
      [O, O],
      [297 - B, O],
      [O, 210 - B],
      [297 - B, 210 - B],
    ].map(([x, y]) => {
      const c = (B - O) / 2;
      const waves = Array.from({ length: 4 }, (_, i) =>
        polarWave(x + c, y + c, 2.35, 0.95, 8, (i * Math.PI) / 4, 240)
      );
      return { x, y, c, waves };
    });

    const sealWaves = Array.from({ length: 3 }, (_, i) =>
      polarWave(0, 0, 9.4, 0.55, 24, (i * Math.PI * 2) / 3, 360)
    );
    const sealPts = sealPolygonPoints(18.6, 19.7);

    return {
      wmOuter,
      wmMid,
      wmInner,
      wmTicks,
      braidPaths,
      braidCenterLines,
      medallions,
      sealWaves,
      sealPts,
    };
  }, []);

  const recipientDisplay = data.recipientName.trim() || "Advocate’s Full Name";
  const isRecipientBlank = !data.recipientName.trim();
  const edDisplay = data.executiveDirector.trim() || "Name of Executive Director";
  const isEdBlank = !data.executiveDirector.trim();
  const pcDisplay = data.programmeCoordinator.trim() || "Name of Programme Coordinator";
  const isPcBlank = !data.programmeCoordinator.trim();

  if (style === "classic") {
    const O = 6;
    const B = 15;
    const R1 = 18.6;
    const R2 = 20.1;
    const N = 4.2;
    const notchedPath = `M${R2 + N} ${R2}H${297 - R2 - N}A${N} ${N} 0 0 0 ${297 - R2} ${R2 + N}V${210 - R2 - N}A${N} ${N} 0 0 0 ${297 - R2 - N} ${210 - R2}H${R2 + N}A${N} ${N} 0 0 0 ${R2} ${210 - R2 - N}V${R2 + N}A${N} ${N} 0 0 0 ${R2 + N} ${R2}Z`;
    const cx = R2 - R1 + N;
    const cy = R2 - R1 + N;
    const cornerFans: [number, number, number, number][] = [
      [1, 1, R1, R1],
      [-1, 1, 297 - R1, R1],
      [1, -1, R1, 210 - R1],
      [-1, -1, 297 - R1, 210 - R1],
    ];

    return (
      <div
        className="wrv-cert-sheet relative overflow-hidden select-none"
        style={{
          width: "297mm",
          height: "210mm",
          background:
            "radial-gradient(ellipse 75% 70% at 50% 48%, #FDFAF3 0%, #FAF5EA 62%, #F3EBD8 100%)",
          WebkitPrintColorAdjust: "exact",
          printColorAdjust: "exact",
        }}
      >
        {/* Full Guilloché Vector Frame & Watermark */}
        <svg
          viewBox="0 0 297 210"
          xmlns="http://www.w3.org/2000/svg"
          style={{ position: "absolute", inset: 0, width: "297mm", height: "210mm" }}
        >
          <defs>
            <radialGradient id={`${uid}_wmFade`} cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#fff" stopOpacity=".55" />
              <stop offset=".55" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id={`${uid}_wmMask`}>
              <rect x="0" y="0" width="297" height="210" fill={`url(#${uid}_wmFade)`} />
            </mask>
          </defs>

          {/* Watermark rosette */}
          <g fill="none" stroke="#B48A36" strokeWidth={0.16} opacity={0.16} mask={`url(#${uid}_wmMask)`}>
            {classicGeometry.wmOuter.map((d, i) => (
              <path key={`wo${i}`} d={d} />
            ))}
            {classicGeometry.wmMid.map((d, i) => (
              <path key={`wm${i}`} d={d} />
            ))}
            {classicGeometry.wmInner.map((d, i) => (
              <path key={`wi${i}`} d={d} />
            ))}
            {[45.6, 46.3, 62.4, 63.1, 30.8, 16.5].map((r) => (
              <circle key={r} cx={148.5} cy={113} r={r} />
            ))}
            {classicGeometry.wmTicks.map((ln, i) => (
              <line key={`wt${i}`} x1={ln.x1} y1={ln.y1} x2={ln.x2} y2={ln.y2} />
            ))}
          </g>

          {/* Navy outer band with gold guilloché braid */}
          <path
            d={`M${O} ${O}H${297 - O}V${210 - O}H${O}Z M${B} ${B}V${210 - B}H${297 - B}V${B}Z`}
            fill="#0F2444"
            fillRule="evenodd"
          />
          <g fill="none" stroke="#B48A36" strokeLinecap="round">
            <rect x={O + 0.8} y={O + 0.8} width={297 - 2 * (O + 0.8)} height={210 - 2 * (O + 0.8)} strokeWidth={0.32} />
            <rect x={B - 0.8} y={B - 0.8} width={297 - 2 * (B - 0.8)} height={210 - 2 * (B - 0.8)} strokeWidth={0.32} />
            <rect x={O - 0.02} y={O - 0.02} width={297 - 2 * O + 0.04} height={210 - 2 * O + 0.04} strokeWidth={0.2} stroke="#8A6620" />
            <g stroke="#D8BC74" strokeWidth={0.15} opacity={0.95}>
              {classicGeometry.braidPaths.map((d, i) => (
                <path key={`bp${i}`} d={d} />
              ))}
              {classicGeometry.braidCenterLines.map((d, i) => (
                <path key={`bc${i}`} d={d} stroke="#B48A36" strokeWidth={0.12} strokeDasharray=".25 .9" />
              ))}
            </g>
          </g>

          {/* 4 Corner Medallions */}
          {classicGeometry.medallions.map((m, idx) => (
            <g key={`med${idx}`}>
              <rect x={m.x} y={m.y} width={B - O} height={B - O} fill="#0F2444" stroke="#B48A36" strokeWidth={0.35} />
              <rect x={m.x + 0.8} y={m.y + 0.8} width={B - O - 1.6} height={B - O - 1.6} fill="none" stroke="#B48A36" strokeWidth={0.18} />
              {m.waves.map((d, wi) => (
                <path key={`mw${wi}`} d={d} fill="none" stroke="#D8BC74" strokeWidth={0.13} />
              ))}
              <circle cx={m.x + m.c} cy={m.y + m.c} r={0.6} fill="#D8BC74" />
            </g>
          ))}

          {/* Inner double notched rule */}
          <rect x={R1} y={R1} width={297 - 2 * R1} height={210 - 2 * R1} fill="none" stroke="#B48A36" strokeWidth={0.5} />
          <path d={notchedPath} fill="none" stroke="#B48A36" strokeWidth={0.2} />

          {/* 4 Sunburst corner fan ornaments */}
          {cornerFans.map(([sx, sy, x, y], ci) => (
            <g
              key={`cf${ci}`}
              transform={`translate(${x} ${y}) scale(${sx} ${sy})`}
              fill="none"
              stroke="#B48A36"
              strokeLinecap="round"
            >
              <path d="M0 -1.1 L1.1 0 L0 1.1 L-1.1 0Z" fill="#B48A36" stroke="none" />
              <path d={`M${f(cx + 9.2)} ${f(cy)} A9.2 9.2 0 0 1 ${f(cx)} ${f(cy + 9.2)}`} strokeWidth={0.3} />
              <path d={`M${f(cx + 10.3)} ${f(cy)} A10.3 10.3 0 0 1 ${f(cx)} ${f(cy + 10.3)}`} strokeWidth={0.16} />
              {Array.from({ length: 13 }, (_, i) => {
                const t = (i / 12) * (Math.PI / 2);
                const r0 = 3.4;
                const r1 = i % 2 ? 6.4 : 7.9;
                return (
                  <line
                    key={`cr${i}`}
                    x1={f(cx + r0 * Math.cos(t))}
                    y1={f(cy + r0 * Math.sin(t))}
                    x2={f(cx + r1 * Math.cos(t))}
                    y2={f(cy + r1 * Math.sin(t))}
                    strokeWidth={0.2}
                  />
                );
              })}
              <circle cx={cx} cy={cy} r={1.6} strokeWidth={0.22} />
              <circle cx={cx} cy={cy} r={0.55} fill="#B48A36" stroke="none" />
              <path d={`M${f(cx + 10.3)} ${f(cy + 2.6)}H25`} strokeWidth={0.2} />
              <path d={`M${f(cy + 2.6)} ${f(cy + 10.3)}V19`} strokeWidth={0.2} />
              <path d={`M25.3 ${f(cy + 2.6)} l1 -1 l1 1 l-1 1z`} fill="#B48A36" stroke="none" />
              <path d={`M${f(cy + 2.6)} 19.3 l-1 1 l1 1 l1 -1z`} fill="#B48A36" stroke="none" />
            </g>
          ))}

          {/* Side midpoint jewels */}
          {[
            [R1, 105],
            [297 - R1, 105],
          ].map(([x, y], ji) => (
            <g key={`jw${ji}`}>
              <path d={`M${x} ${y - 3.2} L${x + 1.6} ${y} L${x} ${y + 3.2} L${x - 1.6} ${y}Z`} fill="#FAF5EA" stroke="#B48A36" strokeWidth={0.3} />
              <path d={`M${x} ${y - 1.4} L${x + 0.7} ${y} L${x} ${y + 1.4} L${x - 0.7} ${y}Z`} fill="#B48A36" />
            </g>
          ))}
        </svg>

        {/* Emblem & Header */}
        <div style={{ position: "absolute", left: 0, width: "297mm", textAlign: "center", top: "23.2mm" }}>
          <img
            src="/certificates/werise-emblem.png"
            alt="WE RISE VOICES emblem"
            style={{ height: "15.5mm", display: "inline-block" }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            width: "297mm",
            textAlign: "center",
            top: "40.2mm",
            fontFamily: "'Cinzel', serif",
            fontWeight: 600,
            fontSize: "14.5pt",
            letterSpacing: "0.34em",
            color: "#0F2444",
            paddingLeft: "0.34em",
            lineHeight: 1,
          }}
        >
          WE RISE VOICES
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            width: "297mm",
            top: "47.4mm",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "3.2mm",
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 500,
            fontSize: "5.9pt",
            letterSpacing: "0.3em",
            color: "#8A6620",
            lineHeight: 1,
          }}
        >
          <span style={{ display: "block", width: "14mm", height: "0.25mm", background: "linear-gradient(90deg, transparent, #B48A36)" }} />
          AN INITIATIVE OF MBG DYNAMIC PRODUCTION LIMITED
          <span style={{ display: "block", width: "14mm", height: "0.25mm", background: "linear-gradient(90deg, #B48A36, transparent)" }} />
        </div>

        {/* Title */}
        <div
          style={{
            position: "absolute",
            left: 0,
            width: "297mm",
            textAlign: "center",
            top: "55mm",
            fontFamily: "'Cinzel', serif",
            fontWeight: 500,
            fontSize: "29pt",
            letterSpacing: "0.13em",
            color: "#0F2444",
            lineHeight: 1,
            paddingLeft: "0.13em",
          }}
        >
          Certificate of Recognition
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            width: "297mm",
            top: "68.2mm",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "3mm",
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: "7.6pt",
            letterSpacing: "0.46em",
            color: "#8A6620",
            lineHeight: 1,
          }}
        >
          <svg width="26mm" height="3mm" viewBox="0 0 26 3" style={{ display: "block" }}>
            <line x1="0" y1="1.5" x2="22.4" y2="1.5" stroke="#B48A36" strokeWidth=".25" />
            <path d="M23 1.5 L24.5 .3 L26 1.5 L24.5 2.7Z" fill="#B48A36" />
          </svg>
          <span style={{ paddingLeft: "0.46em" }}>ADVOCATE CERTIFICATE</span>
          <svg width="26mm" height="3mm" viewBox="0 0 26 3" style={{ display: "block" }}>
            <path d="M0 1.5 L1.5 .3 L3 1.5 L1.5 2.7Z" fill="#B48A36" />
            <line x1="3.6" y1="1.5" x2="26" y2="1.5" stroke="#B48A36" strokeWidth=".25" />
          </svg>
        </div>

        {/* Recipient */}
        <div
          style={{
            position: "absolute",
            left: 0,
            width: "297mm",
            textAlign: "center",
            top: "77.6mm",
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: "14pt",
            color: "#2A3954",
            lineHeight: 1,
          }}
        >
          This certificate is proudly presented to
        </div>
        <div
          ref={nameRef}
          style={{
            position: "absolute",
            left: 0,
            width: "297mm",
            top: "82.4mm",
            height: "17.4mm",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "'Cormorant Garamond', serif",
            fontWeight: 600,
            fontStyle: "italic",
            fontSize: "49pt",
            color: isRecipientBlank ? "#22396a" : "#0F2444",
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          {recipientDisplay}
        </div>
        <div style={{ position: "absolute", left: 0, width: "297mm", textAlign: "center", top: "100.6mm" }}>
          <svg width="150mm" height="4mm" viewBox="0 0 150 4" style={{ display: "inline-block" }}>
            <defs>
              <linearGradient id={`${uid}_cnr`} x1="0" x2="1">
                <stop offset="0" stopColor="#B48A36" stopOpacity="0" />
                <stop offset=".18" stopColor="#B48A36" />
                <stop offset=".5" stopColor="#D8BC74" />
                <stop offset=".82" stopColor="#B48A36" />
                <stop offset="1" stopColor="#B48A36" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line x1="0" y1="2" x2="71.4" y2="2" stroke={`url(#${uid}_cnr)`} strokeWidth=".35" />
            <line x1="78.6" y1="2" x2="150" y2="2" stroke={`url(#${uid}_cnr)`} strokeWidth=".35" />
            <path d="M75 .2 L76.8 2 L75 3.8 L73.2 2Z" fill="#B48A36" />
            <circle cx="72.4" cy="2" r=".45" fill="#B48A36" />
            <circle cx="77.6" cy="2" r=".45" fill="#B48A36" />
          </svg>
        </div>

        {/* Body Citation */}
        <div
          style={{
            position: "absolute",
            top: "105.4mm",
            left: "46.5mm",
            width: "204mm",
            textAlign: "center",
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 400,
            fontSize: "8.55pt",
            lineHeight: 1.62,
            color: "#2A3954",
          }}
        >
          <p style={{ margin: 0 }}>
            In recognition of your commitment, dedication, and valuable contribution as a{" "}
            <b style={{ fontWeight: 600, color: "#0F2444", letterSpacing: "0.03em" }}>WE RISE VOICES</b> Advocate.
          </p>
          <p style={{ margin: "1.6mm 0 0" }}>
            Your willingness to amplify local voices, promote positive social change, and contribute to responsible community advocacy reflects the values and mission of{" "}
            <b style={{ fontWeight: 600, color: "#0F2444", letterSpacing: "0.03em" }}>WE RISE VOICES</b>.
          </p>
          <p style={{ margin: "1.6mm 0 0" }}>
            We recognise your commitment to making a meaningful difference and advancing the vision of a more informed, empowered, and inclusive society.
          </p>
        </div>

        {/* Left Signature */}
        <div style={{ position: "absolute", top: "143mm", left: "41mm", width: "74mm", textAlign: "center" }}>
          <div style={{ height: "18.6mm" }} />
          <div style={{ height: "0.3mm", background: "linear-gradient(90deg, transparent 0%, #B48A36 12%, #B48A36 88%, transparent 100%)" }} />
          <div
            style={{
              marginTop: "2.1mm",
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: isEdBlank ? 500 : 600,
              fontStyle: isEdBlank ? "italic" : "normal",
              fontSize: isEdBlank ? "11pt" : "12.5pt",
              color: isEdBlank ? "#9AA3B4" : "#0F2444",
              lineHeight: 1,
              minHeight: "4.4mm",
            }}
          >
            {edDisplay}
          </div>
          <div
            style={{
              marginTop: "1.6mm",
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: "6pt",
              letterSpacing: "0.32em",
              color: "#8A6620",
              paddingLeft: "0.32em",
              lineHeight: 1,
            }}
          >
            EXECUTIVE DIRECTOR
          </div>
        </div>

        {/* Official Metallic Gold Seal */}
        <svg
          viewBox="-20 -20 40 40"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: "absolute",
            left: "calc(148.5mm - 18.5mm)",
            top: "139mm",
            width: "37mm",
            height: "37mm",
          }}
        >
          <defs>
            <linearGradient id={`${uid}_sf`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#7E5C1A" />
              <stop offset=".3" stopColor="#E6CF90" />
              <stop offset=".52" stopColor="#B48A36" />
              <stop offset=".75" stopColor="#EBD69E" />
              <stop offset="1" stopColor="#7E5C1A" />
            </linearGradient>
            <path id={`${uid}_arcTop`} d="M-13.15 0 A13.15 13.15 0 0 1 13.15 0" />
            <path id={`${uid}_arcBot`} d="M-15.05 0 A15.05 15.05 0 0 0 15.05 0" />
          </defs>
          <polygon points={classicGeometry.sealPts} fill={`url(#${uid}_sf)`} />
          <circle r={17.75} fill="none" stroke="#7E5C1A" strokeWidth={0.2} />
          <circle r={17.2} fill="#0F2444" />
          <circle r={16.55} fill="none" stroke={`url(#${uid}_sf)`} strokeWidth={0.35} />
          <circle r={11.35} fill="none" stroke={`url(#${uid}_sf)`} strokeWidth={0.35} />
          <circle r={10.75} fill="none" stroke="#B48A36" strokeWidth={0.12} />
          <g fill="none" stroke="#B48A36" strokeWidth={0.1} opacity={0.55}>
            {classicGeometry.sealWaves.map((d, i) => (
              <path key={`sw${i}`} d={d} />
            ))}
          </g>
          <text fill="#E3CB8A" fontFamily="Cinzel" fontWeight={600} fontSize={2.55} letterSpacing={0.55} textAnchor="middle">
            <textPath href={`#${uid}_arcTop`} startOffset="50%">
              WE RISE VOICES
            </textPath>
          </text>
          <text fill="#E3CB8A" fontFamily="Cinzel" fontWeight={600} fontSize={2.55} letterSpacing={0.55} textAnchor="middle">
            <textPath href={`#${uid}_arcBot`} startOffset="50%">
              OFFICIAL SEAL
            </textPath>
          </text>
          {[-1, 1].map((s) => (
            <path key={s} d={`M${s * 14.1} -.9 L${s * 14.1 + 0.45} 0 L${s * 14.1} .9 L${s * 14.1 - 0.45} 0Z`} fill="#E3CB8A" />
          ))}
          <image
            href="/certificates/werise-emblem-gold.png"
            x={-7.6}
            y={-7.9}
            width={15.2}
            height={15.2}
            preserveAspectRatio="xMidYMid meet"
          />
        </svg>

        {/* Right Signature */}
        <div style={{ position: "absolute", top: "143mm", left: "182mm", width: "74mm", textAlign: "center" }}>
          <div style={{ height: "18.6mm" }} />
          <div style={{ height: "0.3mm", background: "linear-gradient(90deg, transparent 0%, #B48A36 12%, #B48A36 88%, transparent 100%)" }} />
          <div
            style={{
              marginTop: "2.1mm",
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: isPcBlank ? 500 : 600,
              fontStyle: isPcBlank ? "italic" : "normal",
              fontSize: isPcBlank ? "11pt" : "12.5pt",
              color: isPcBlank ? "#9AA3B4" : "#0F2444",
              lineHeight: 1,
              minHeight: "4.4mm",
            }}
          >
            {pcDisplay}
          </div>
          <div
            style={{
              marginTop: "1.6mm",
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: "6pt",
              letterSpacing: "0.32em",
              color: "#8A6620",
              paddingLeft: "0.32em",
              lineHeight: 1,
            }}
          >
            PROGRAMME COORDINATOR
          </div>
        </div>

        {/* Footer fields */}
        <div
          style={{
            position: "absolute",
            top: "180.2mm",
            left: "44.5mm",
            width: "74mm",
            display: "flex",
            alignItems: "baseline",
            justifyContent: "center",
            gap: "2mm",
            fontFamily: "'Montserrat', sans-serif",
            lineHeight: 1,
          }}
        >
          <span style={{ fontWeight: 600, fontSize: "5.6pt", letterSpacing: "0.26em", color: "#1B3560", whiteSpace: "nowrap" }}>
            DATE OF ISSUANCE
          </span>
          <span
            style={{
              minWidth: "27mm",
              borderBottom: "0.22mm solid #B48A36",
              padding: "0 1mm 0.7mm",
              fontWeight: 500,
              fontSize: "8pt",
              letterSpacing: "0.06em",
              color: "#0F2444",
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            {data.issueDate || "\u00A0"}
          </span>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            width: "297mm",
            textAlign: "center",
            top: "179.4mm",
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: "10.5pt",
            color: "#8A6620",
            letterSpacing: "0.02em",
            lineHeight: 1,
          }}
        >
          From Local Voice to Global Impact.
        </div>

        <div
          style={{
            position: "absolute",
            top: "180.2mm",
            left: "178.5mm",
            width: "74mm",
            display: "flex",
            alignItems: "baseline",
            justifyContent: "center",
            gap: "2mm",
            fontFamily: "'Montserrat', sans-serif",
            lineHeight: 1,
          }}
        >
          <span style={{ fontWeight: 600, fontSize: "5.6pt", letterSpacing: "0.26em", color: "#1B3560", whiteSpace: "nowrap" }}>
            CERTIFICATE ID NO.
          </span>
          <span
            style={{
              minWidth: "27mm",
              borderBottom: "0.22mm solid #B48A36",
              padding: "0 1mm 0.7mm",
              fontWeight: 500,
              fontSize: "8pt",
              letterSpacing: "0.06em",
              color: "#0F2444",
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            {data.certificateId || "\u00A0"}
          </span>
        </div>

        {/* Optional Scannable Live QR Verification Stamp */}
        {showQr && data.qrImageUrl && (
          <div
            style={{
              position: "absolute",
              right: "22mm",
              top: "23mm",
              background: "#fff",
              border: "0.35mm solid #B48A36",
              borderRadius: "1.5mm",
              padding: "1.4mm",
              textAlign: "center",
              boxShadow: "0 1mm 3mm rgba(15,36,68,0.08)",
            }}
          >
            <img src={data.qrImageUrl} alt="Verify QR" style={{ width: "17mm", height: "17mm", display: "block" }} />
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: "4.2pt", letterSpacing: "0.14em", color: "#0F2444", marginTop: "0.7mm" }}>
              SCAN TO VERIFY
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ==========================================================================
     ID CARD EDITION (Default — Matches Official WE RISE VOICES ID Card Design)
  ========================================================================== */
  const P = { x: 7, y: 7, w: 283, h: 196 };
  const HB = 49;
  const FT = 188;
  const fx = 13;
  const fy = HB + 5;
  const fw = 297 - 2 * fx;
  const fh = FT - 5 - fy;
  const L = 12;

  return (
    <div
      className="wrv-cert-sheet relative overflow-hidden select-none"
      style={{
        width: "297mm",
        height: "210mm",
        background: "#fff",
        fontFamily: "'Montserrat', sans-serif",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      {/* Procedural Background Layer: Navy Header/Footer, Yellow Accents, Rosette Watermark & Corner Brackets */}
      <svg
        viewBox="0 0 297 210"
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: "absolute", inset: 0, width: "297mm", height: "210mm" }}
      >
        <defs>
          <clipPath id={`${uid}_panel`}>
            <rect x={P.x} y={P.y} width={P.w} height={P.h} />
          </clipPath>
          <radialGradient id={`${uid}_wmFade`} cx="50%" cy="56%" r="36%">
            <stop offset="0" stopColor="#fff" stopOpacity=".45" />
            <stop offset=".65" stopColor="#fff" stopOpacity=".95" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id={`${uid}_wmMask`}>
            <rect x="0" y="0" width="297" height="210" fill={`url(#${uid}_wmFade)`} />
          </mask>
        </defs>

        <g clipPath={`url(#${uid}_panel)`}>
          {/* Pale blue side shapes matching ID card */}
          <ellipse cx={P.x + P.w + 4} cy={120} rx={24} ry={52} fill="#EAF2F8" />
          <ellipse cx={P.x - 4} cy={120} rx={24} ry={52} fill="#EAF2F8" />

          {/* Interwoven voices rosette watermark */}
          <g fill="none" stroke="#9BB7D2" strokeWidth={0.16} opacity={0.34} mask={`url(#${uid}_wmMask)`}>
            {idCardGeometry.outerWaves.map((d, i) => (
              <path key={`ow${i}`} d={d} />
            ))}
            {idCardGeometry.innerWaves.map((d, i) => (
              <path key={`iw${i}`} d={d} />
            ))}
            {[43, 43.7, 59, 59.7].map((r) => (
              <circle key={r} cx={148.5} cy={120} r={r} />
            ))}
            {idCardGeometry.ticks.map((ln, i) => (
              <line key={`tk${i}`} x1={ln.x1} y1={ln.y1} x2={ln.x2} y2={ln.y2} />
            ))}
          </g>

          {/* Header navy band + yellow accents */}
          <rect x={P.x} y={P.y} width={P.w} height={HB - P.y} fill="#0A2C56" />
          <rect x={P.x} y={HB} width={P.w} height={1.1} fill="#F6B828" />
          <path d={`M${P.x} ${P.y}H${P.x + 96}L${P.x + 93} ${P.y + 2.6}H${P.x}Z`} fill="#F6B828" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={261.5 + i * 7.2} y={13} width={5.2} height={1.9} rx={0.55} fill="#F6B828" />
          ))}
          <g stroke="#fff" strokeWidth={0.12} opacity={0.05}>
            {idCardGeometry.headerLines.map((x) => (
              <line key={x} x1={x} y1={HB} x2={x + (HB - P.y)} y2={P.y} />
            ))}
          </g>

          {/* Footer navy band */}
          <rect x={P.x} y={FT} width={P.w} height={P.y + P.h - FT} fill="#0A2C56" />
          <rect x={P.x} y={FT - 1.1} width={P.w} height={1.1} fill="#F6B828" />
          <path
            d={`M${P.x + P.w} ${P.y + P.h}H${P.x + P.w - 96}L${P.x + P.w - 93} ${P.y + P.h - 2.6}H${P.x + P.w}Z`}
            fill="#F6B828"
          />
        </g>

        {/* Body pale rule + yellow corner brackets */}
        <rect x={fx} y={fy} width={fw} height={fh} fill="none" stroke="#D3E1EC" strokeWidth={0.3} />
        <g fill="none" stroke="#F6B828" strokeWidth={0.9} strokeLinecap="square">
          {[
            [fx, fy, 1, 1],
            [fx + fw, fy, -1, 1],
            [fx, fy + fh, 1, -1],
            [fx + fw, fy + fh, -1, -1],
          ].map(([x, y, sx, sy], idx) => (
            <path key={idx} d={`M${x} ${y + sy * L}V${y}H${x + sx * L}`} />
          ))}
        </g>

        {/* Outer panel keyline */}
        <rect x={P.x} y={P.y} width={P.w} height={P.h} fill="none" stroke="#0A2C56" strokeWidth={0.5} />
      </svg>

      {/* Header Lockup (Mirrors ID Card) */}
      <div
        style={{
          position: "absolute",
          top: "12.2mm",
          left: 0,
          width: "297mm",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "5.5mm",
        }}
      >
        <div
          style={{
            width: "25mm",
            height: "25mm",
            borderRadius: "50%",
            background: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 0 .7mm rgba(255,255,255,.18)",
          }}
        >
          <img
            src="/certificates/werise-emblem.png"
            alt="WE RISE VOICES emblem"
            style={{ height: "17.6mm", marginTop: "-0.6mm" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ fontWeight: 700, fontSize: "31pt", color: "#fff", lineHeight: 0.9, letterSpacing: "0.01em" }}>
            WE RISE
          </div>
          <div
            style={{
              fontWeight: 700,
              fontSize: "12.5pt",
              color: "#F6B828",
              letterSpacing: "0.14em",
              margin: "1.6mm 0 0 2.6mm",
              lineHeight: 1,
            }}
          >
            VOICES
          </div>
          <div style={{ width: "47mm", height: "1.3mm", background: "#F6B828", marginTop: "1.7mm" }} />
        </div>
      </div>

      {/* Initiative Line */}
      <div
        style={{
          position: "absolute",
          left: 0,
          width: "297mm",
          top: "41.6mm",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "3mm",
          fontWeight: 500,
          fontSize: "5.7pt",
          letterSpacing: "0.32em",
          color: "#DCE6F2",
          lineHeight: 1,
        }}
      >
        <span style={{ display: "block", width: "10mm", height: "0.3mm", background: "#F6B828" }} />
        AN INITIATIVE OF MBG DYNAMIC PRODUCTION LIMITED
        <span style={{ display: "block", width: "10mm", height: "0.3mm", background: "#F6B828" }} />
      </div>

      {/* Title & Yellow Pill */}
      <div
        style={{
          position: "absolute",
          left: 0,
          width: "297mm",
          textAlign: "center",
          top: "58.6mm",
          fontWeight: 700,
          fontSize: "24.5pt",
          letterSpacing: "0.12em",
          paddingLeft: "0.12em",
          color: "#0A2C56",
          lineHeight: 1,
        }}
      >
        CERTIFICATE OF RECOGNITION
      </div>
      <div style={{ position: "absolute", left: 0, width: "297mm", textAlign: "center", top: "70.8mm" }}>
        <div
          style={{
            display: "inline-block",
            background: "#F6B828",
            color: "#0A2C56",
            borderRadius: "1.8mm",
            padding: "2.1mm 7mm 2mm",
            fontWeight: 700,
            fontSize: "8.6pt",
            letterSpacing: "0.3em",
            lineHeight: 1,
          }}
        >
          <span style={{ paddingLeft: "0.3em" }}>ADVOCATE CERTIFICATE</span>
        </div>
      </div>

      {/* Recipient */}
      <div
        style={{
          position: "absolute",
          left: 0,
          width: "297mm",
          textAlign: "center",
          top: "83.2mm",
          fontFamily: "'Cormorant Garamond', serif",
          fontStyle: "italic",
          fontWeight: 500,
          fontSize: "14pt",
          color: "#56708A",
          lineHeight: 1,
        }}
      >
        This certificate is proudly presented to
      </div>
      <div
        ref={nameRef}
        style={{
          position: "absolute",
          left: 0,
          width: "297mm",
          top: "88mm",
          height: "17mm",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Cormorant Garamond', serif",
          fontWeight: 600,
          fontStyle: "italic",
          fontSize: "48pt",
          color: "#0A2C56",
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        {recipientDisplay}
      </div>
      <div style={{ position: "absolute", left: 0, width: "297mm", textAlign: "center", top: "106.2mm" }}>
        <svg width="150mm" height="3.6mm" viewBox="0 0 150 3.6" style={{ display: "inline-block" }}>
          <defs>
            <linearGradient id={`${uid}_nr`} x1="0" x2="1">
              <stop offset="0" stopColor="#F6B828" stopOpacity="0" />
              <stop offset=".15" stopColor="#F6B828" />
              <stop offset=".85" stopColor="#F6B828" />
              <stop offset="1" stopColor="#F6B828" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="0" y="1.5" width="71" height=".6" rx=".3" fill={`url(#${uid}_nr)`} />
          <rect x="79" y="1.5" width="71" height=".6" rx=".3" fill={`url(#${uid}_nr)`} />
          <path d="M75 .25 L76.55 1.8 L75 3.35 L73.45 1.8Z" fill="#0A2C56" />
          <path d="M75 .9 L75.9 1.8 L75 2.7 L74.1 1.8Z" fill="#F6B828" />
        </svg>
      </div>

      {/* Recognition Body */}
      <div
        style={{
          position: "absolute",
          top: "112mm",
          left: "48.5mm",
          width: "200mm",
          textAlign: "center",
          fontWeight: 400,
          fontSize: "8.4pt",
          lineHeight: 1.62,
          color: "#1F3553",
        }}
      >
        <p style={{ margin: 0 }}>
          In recognition of your commitment, dedication, and valuable contribution as a{" "}
          <b style={{ fontWeight: 700, color: "#0A2C56" }}>WE RISE VOICES</b> Advocate.
        </p>
        <p style={{ margin: "1.5mm 0 0" }}>
          Your willingness to amplify local voices, promote positive social change, and contribute to responsible community advocacy reflects the values and mission of{" "}
          <b style={{ fontWeight: 700, color: "#0A2C56" }}>WE RISE VOICES</b>.
        </p>
        <p style={{ margin: "1.5mm 0 0" }}>
          We recognise your commitment to making a meaningful difference and advancing the vision of a more informed, empowered, and inclusive society.
        </p>
      </div>

      {/* Left Signature */}
      <div style={{ position: "absolute", top: "144.6mm", left: "42mm", width: "72mm", textAlign: "center" }}>
        <div style={{ height: "16.8mm" }} />
        <div style={{ height: "0.4mm", background: "#0A2C56" }} />
        <div
          style={{
            marginTop: "2mm",
            fontFamily: "'Cormorant Garamond', serif",
            fontWeight: isEdBlank ? 500 : 600,
            fontStyle: isEdBlank ? "italic" : "normal",
            fontSize: isEdBlank ? "11pt" : "12.5pt",
            color: isEdBlank ? "#9DB0C3" : "#0A2C56",
            lineHeight: 1,
            minHeight: "4.4mm",
          }}
        >
          {edDisplay}
        </div>
        <div
          style={{
            marginTop: "1.5mm",
            fontWeight: 700,
            fontSize: "6.2pt",
            letterSpacing: "0.26em",
            paddingLeft: "0.26em",
            color: "#56708A",
            lineHeight: 1,
          }}
        >
          EXECUTIVE DIRECTOR
        </div>
      </div>

      {/* Official Seal: Navy + Yellow with White Emblem Disc */}
      <svg
        viewBox="-20 -20 40 40"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: "absolute",
          left: "calc(148.5mm - 17mm)",
          top: "141.6mm",
          width: "34mm",
          height: "34mm",
        }}
      >
        <defs>
          <path id={`${uid}_aT`} d="M-13 0 A13 13 0 0 1 13 0" />
          <path id={`${uid}_aB`} d="M-14.75 0 A14.75 14.75 0 0 0 14.75 0" />
        </defs>
        <polygon points={idCardGeometry.sealPts} fill="#F6B828" />
        <circle r={17.6} fill="none" stroke="#D59A10" strokeWidth={0.25} />
        <circle r={17.1} fill="#0A2C56" />
        <circle r={16.45} fill="none" stroke="#F6B828" strokeWidth={0.35} />
        <circle r={11.3} fill="none" stroke="#F6B828" strokeWidth={0.35} />
        <circle r={10.4} fill="#fff" />
        <text fill="#F6B828" fontFamily="Montserrat" fontWeight={700} fontSize={2.4} letterSpacing={0.5} textAnchor="middle">
          <textPath href={`#${uid}_aT`} startOffset="50%">
            WE RISE VOICES
          </textPath>
        </text>
        <text fill="#F6B828" fontFamily="Montserrat" fontWeight={700} fontSize={2.4} letterSpacing={0.5} textAnchor="middle">
          <textPath href={`#${uid}_aB`} startOffset="50%">
            OFFICIAL SEAL
          </textPath>
        </text>
        {[-1, 1].map((s) => (
          <circle key={s} cx={s * 14.05} cy={0} r={0.55} fill="#F6B828" />
        ))}
        <image
          href="/certificates/werise-emblem.png"
          x={-7.2}
          y={-7.9}
          width={14.4}
          height={15.4}
          preserveAspectRatio="xMidYMid meet"
        />
      </svg>

      {/* Right Signature */}
      <div style={{ position: "absolute", top: "144.6mm", left: "183mm", width: "72mm", textAlign: "center" }}>
        <div style={{ height: "16.8mm" }} />
        <div style={{ height: "0.4mm", background: "#0A2C56" }} />
        <div
          style={{
            marginTop: "2mm",
            fontFamily: "'Cormorant Garamond', serif",
            fontWeight: isPcBlank ? 500 : 600,
            fontStyle: isPcBlank ? "italic" : "normal",
            fontSize: isPcBlank ? "11pt" : "12.5pt",
            color: isPcBlank ? "#9DB0C3" : "#0A2C56",
            lineHeight: 1,
            minHeight: "4.4mm",
          }}
        >
          {pcDisplay}
        </div>
        <div
          style={{
            marginTop: "1.5mm",
            fontWeight: 700,
            fontSize: "6.2pt",
            letterSpacing: "0.26em",
            paddingLeft: "0.26em",
            color: "#56708A",
            lineHeight: 1,
          }}
        >
          PROGRAMME COORDINATOR
        </div>
      </div>

      {/* Date of Issuance & Certificate ID No. */}
      <div
        style={{
          position: "absolute",
          top: "177.2mm",
          left: "42mm",
          width: "72mm",
          display: "flex",
          alignItems: "baseline",
          justifyContent: "center",
          gap: "2.2mm",
          lineHeight: 1,
        }}
      >
        <span style={{ fontWeight: 700, fontSize: "6pt", letterSpacing: "0.2em", color: "#56708A", whiteSpace: "nowrap" }}>
          DATE OF ISSUANCE
        </span>
        <span
          style={{
            minWidth: "27mm",
            borderBottom: "0.3mm solid #F6B828",
            padding: "0 1mm 0.8mm",
            fontWeight: 700,
            fontSize: "8.6pt",
            letterSpacing: "0.04em",
            color: "#0A2C56",
            textAlign: "center",
            whiteSpace: "nowrap",
          }}
        >
          {data.issueDate || "\u00A0"}
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          top: "177.2mm",
          left: "183mm",
          width: "72mm",
          display: "flex",
          alignItems: "baseline",
          justifyContent: "center",
          gap: "2.2mm",
          lineHeight: 1,
        }}
      >
        <span style={{ fontWeight: 700, fontSize: "6pt", letterSpacing: "0.2em", color: "#56708A", whiteSpace: "nowrap" }}>
          CERTIFICATE ID NO.
        </span>
        <span
          style={{
            minWidth: "27mm",
            borderBottom: "0.3mm solid #F6B828",
            padding: "0 1mm 0.8mm",
            fontWeight: 700,
            fontSize: "8.6pt",
            letterSpacing: "0.04em",
            color: "#0A2C56",
            textAlign: "center",
            whiteSpace: "nowrap",
          }}
        >
          {data.certificateId || "\u00A0"}
        </span>
      </div>

      {/* Optional Scannable Live QR Verification Stamp */}
      {showQr && data.qrImageUrl && (
        <div
          style={{
            position: "absolute",
            right: "18mm",
            top: "58.5mm",
            background: "#fff",
            border: "0.4mm solid #F6B828",
            borderRadius: "1.6mm",
            padding: "1.4mm",
            textAlign: "center",
            boxShadow: "0 1mm 3mm rgba(10,44,86,0.1)",
          }}
        >
          <img src={data.qrImageUrl} alt="Verify QR" style={{ width: "17mm", height: "17mm", display: "block" }} />
          <div style={{ fontWeight: 700, fontSize: "4.2pt", letterSpacing: "0.14em", color: "#0A2C56", marginTop: "0.7mm" }}>
            SCAN TO VERIFY
          </div>
        </div>
      )}

      {/* Footer Band (Mirrors ID Card) */}
      <div
        style={{
          position: "absolute",
          left: "15mm",
          top: "190.6mm",
          height: "9.8mm",
          padding: "1.1mm 2.6mm",
          background: "#fff",
          borderRadius: "1.6mm",
          display: "flex",
          alignItems: "center",
        }}
      >
        <img
          src="/certificates/mbg-logo.png"
          alt="MBG Dynamic Productions"
          style={{ height: "7.6mm", display: "block" }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: "190.9mm",
          left: 0,
          width: "297mm",
          textAlign: "center",
          lineHeight: 1,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: "10pt", letterSpacing: "0.2em", paddingLeft: "0.2em", color: "#fff" }}>
          WE RISE VOICES
        </div>
        <div
          style={{
            marginTop: "1.5mm",
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: "10.5pt",
            color: "#F6B828",
          }}
        >
          From Local Voice to Global Impact.
        </div>
      </div>

      <div style={{ position: "absolute", top: "192mm", right: "15mm", textAlign: "right", lineHeight: 1 }}>
        <div style={{ fontWeight: 600, fontSize: "5.2pt", letterSpacing: "0.26em", color: "#9FB6CF" }}>
          VERIFICATION
        </div>
        <div style={{ marginTop: "1.5mm", fontWeight: 600, fontSize: "7.2pt", letterSpacing: "0.02em", color: "#fff" }}>
          {data.verificationEmail || "mbgtechnicalteam@gmail.com"}
        </div>
      </div>
    </div>
  );
}
