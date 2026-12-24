"use client";

import React, { useId, useMemo } from "react";

export interface LetterData {
  recipientName: string;
  certificateId: string;
  position: string;
  leadershipLabel: string;
  locationLabel: string;
  statusLabel: string;
  interests: string[];
  joinedOn: string;
  issueDate: string;
  refNumber: string;
  salutation: string;
  customNote: string;
  executiveDirector: string;
  programmeCoordinator: string;
  verificationEmail: string;
  portalUrl: string;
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
 * Pixel-exact A4 Portrait (210mm × 297mm) Official WE RISE VOICES Verification Letter
 * styled in the exact same ID Card Template as the Advocate Certificate & physical ID cards:
 *  - Navy #0A2C56 + Yellow #F6B828 header/footer bands, slanted accent bars & 3 dashes
 *  - Circular white emblem disc + WE RISE / VOICES lockup + initiative subline
 *  - Pale blue side curves + interwoven "voices" rosette guilloché watermark
 *  - Fine pale frame with yellow corner brackets
 *  - Scalloped Navy & Yellow WE RISE VOICES Official Seal + MBG Dynamic Productions chip
 */
export function LetterSheet({
  data,
  showQr = true,
}: {
  data: LetterData;
  showQr?: boolean;
}) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "");

  const geom = useMemo(() => {
    const WX = 105;
    const WY = 152;
    const outerWaves = Array.from({ length: 8 }, (_, i) =>
      polarWave(WX, WY, 44, 5, 30, (i * Math.PI) / 4)
    );
    const innerWaves = Array.from({ length: 6 }, (_, i) =>
      polarWave(WX, WY, 30, 3.4, 20, (i * Math.PI) / 3)
    );
    const ticks = Array.from({ length: 96 }, (_, i) => {
      const t = (i / 96) * Math.PI * 2;
      const r0 = 52;
      const r1 = r0 + (i % 2 ? 2.6 : 5.2);
      return {
        x1: f(WX + r0 * Math.cos(t)),
        y1: f(WY + r0 * Math.sin(t)),
        x2: f(WX + r1 * Math.cos(t)),
        y2: f(WY + r1 * Math.sin(t)),
      };
    });
    const headerLines: number[] = [];
    for (let x = -40; x < 210; x += 2.2) headerLines.push(f(x));
    const sealPts = sealPolygonPoints(18.7, 19.8);
    return { outerWaves, innerWaves, ticks, headerLines, sealPts };
  }, []);

  const P = { x: 7, y: 7, w: 196, h: 283 };
  const HB = 44.5;
  const FT = 271.5;
  const fx = 12.5;
  const fy = HB + 4.8;
  const fw = 210 - 2 * fx;
  const fh = FT - 4.8 - fy;
  const L = 10;

  const recipient = data.recipientName.trim() || "Advocate’s Full Name";
  const edDisplay = data.executiveDirector.trim() || "Name of Executive Director";
  const isEdBlank = !data.executiveDirector.trim();
  const pcDisplay = data.programmeCoordinator.trim() || "Name of Programme Coordinator";
  const isPcBlank = !data.programmeCoordinator.trim();
  const statusDisplay = data.statusLabel || "Active";
  const portalClean = (data.portalUrl || "we-rise-voices.wrv-ng.workers.dev/verify").replace(
    /^https?:\/\//,
    ""
  );

  return (
    <div
      className="wrv-letter-sheet relative overflow-hidden select-none"
      style={{
        width: "210mm",
        height: "297mm",
        background: "#fff",
        fontFamily: "'Montserrat', sans-serif",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      {/* Procedural Background Layer: Navy Header/Footer, Yellow Accents, Rosette Watermark & Corner Brackets */}
      <svg
        viewBox="0 0 210 297"
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: "absolute", inset: 0, width: "210mm", height: "297mm" }}
      >
        <defs>
          <clipPath id={`${uid}_panel`}>
            <rect x={P.x} y={P.y} width={P.w} height={P.h} />
          </clipPath>
          <radialGradient id={`${uid}_wmFade`} cx="50%" cy="51%" r="40%">
            <stop offset="0" stopColor="#fff" stopOpacity=".4" />
            <stop offset=".65" stopColor="#fff" stopOpacity=".9" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id={`${uid}_wmMask`}>
            <rect x="0" y="0" width="210" height="297" fill={`url(#${uid}_wmFade)`} />
          </mask>
        </defs>

        <g clipPath={`url(#${uid}_panel)`}>
          {/* Pale blue ID-card side curves */}
          <ellipse cx={P.x + P.w + 4} cy={156} rx={20} ry={66} fill="#EAF2F8" />
          <ellipse cx={P.x - 4} cy={156} rx={20} ry={66} fill="#EAF2F8" />

          {/* Interwoven "voices" rosette guilloché watermark */}
          <g fill="none" stroke="#9BB7D2" strokeWidth={0.15} opacity={0.28} mask={`url(#${uid}_wmMask)`}>
            {geom.outerWaves.map((d, i) => (
              <path key={`ow${i}`} d={d} />
            ))}
            {geom.innerWaves.map((d, i) => (
              <path key={`iw${i}`} d={d} />
            ))}
            {[36.2, 36.8, 50, 50.6].map((r) => (
              <circle key={r} cx={105} cy={152} r={r} />
            ))}
            {geom.ticks.map((ln, i) => (
              <line key={`tk${i}`} x1={ln.x1} y1={ln.y1} x2={ln.x2} y2={ln.y2} />
            ))}
          </g>

          {/* Header navy band + yellow accents */}
          <rect x={P.x} y={P.y} width={P.w} height={HB - P.y} fill="#0A2C56" />
          <rect x={P.x} y={HB} width={P.w} height={1.1} fill="#F6B828" />
          <path d={`M${P.x} ${P.y}H${P.x + 68}L${P.x + 65.5} ${P.y + 2.5}H${P.x}Z`} fill="#F6B828" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={176.5 + i * 6.8} y={12.5} width={4.8} height={1.8} rx={0.5} fill="#F6B828" />
          ))}
          <g stroke="#fff" strokeWidth={0.12} opacity={0.05}>
            {geom.headerLines.map((x) => (
              <line key={x} x1={x} y1={HB} x2={x + (HB - P.y)} y2={P.y} />
            ))}
          </g>

          {/* Footer navy band */}
          <rect x={P.x} y={FT} width={P.w} height={P.y + P.h - FT} fill="#0A2C56" />
          <rect x={P.x} y={FT - 1.1} width={P.w} height={1.1} fill="#F6B828" />
          <path
            d={`M${P.x + P.w} ${P.y + P.h}H${P.x + P.w - 68}L${P.x + P.w - 65.5} ${P.y + P.h - 2.5}H${P.x + P.w}Z`}
            fill="#F6B828"
          />
        </g>

        {/* Body pale rule + yellow corner brackets */}
        <rect x={fx} y={fy} width={fw} height={fh} fill="none" stroke="#D3E1EC" strokeWidth={0.3} />
        <g fill="none" stroke="#F6B828" strokeWidth={0.85} strokeLinecap="square">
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

      {/* Header Lockup (Mirrors ID Card & Certificate) */}
      <div
        style={{
          position: "absolute",
          top: "11.5mm",
          left: 0,
          width: "210mm",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "4.6mm",
        }}
      >
        <div
          style={{
            width: "21.5mm",
            height: "21.5mm",
            borderRadius: "50%",
            background: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 0 .65mm rgba(255,255,255,.18)",
          }}
        >
          <img
            src="/certificates/werise-emblem.png"
            alt="WE RISE VOICES emblem"
            style={{ height: "15.2mm", marginTop: "-0.5mm" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ fontWeight: 700, fontSize: "26.5pt", color: "#fff", lineHeight: 0.9, letterSpacing: "0.01em" }}>
            WE RISE
          </div>
          <div
            style={{
              fontWeight: 700,
              fontSize: "10.8pt",
              color: "#F6B828",
              letterSpacing: "0.14em",
              margin: "1.4mm 0 0 2.2mm",
              lineHeight: 1,
            }}
          >
            VOICES
          </div>
          <div style={{ width: "41mm", height: "1.15mm", background: "#F6B828", marginTop: "1.5mm" }} />
        </div>
      </div>

      {/* Initiative Line */}
      <div
        style={{
          position: "absolute",
          left: 0,
          width: "210mm",
          top: "37.8mm",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "2.6mm",
          fontWeight: 500,
          fontSize: "5.2pt",
          letterSpacing: "0.28em",
          color: "#DCE6F2",
          lineHeight: 1,
        }}
      >
        <span style={{ display: "block", width: "8mm", height: "0.28mm", background: "#F6B828" }} />
        AN INITIATIVE OF MBG DYNAMIC PRODUCTION LIMITED
        <span style={{ display: "block", width: "8mm", height: "0.28mm", background: "#F6B828" }} />
      </div>

      {/* Reference & Date Meta Strip */}
      <div
        style={{
          position: "absolute",
          top: "54mm",
          left: "19mm",
          right: "19mm",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          borderBottom: "0.3mm solid #D3E1EC",
          paddingBottom: "2.8mm",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: "2mm" }}>
          <span style={{ fontWeight: 700, fontSize: "5.8pt", letterSpacing: "0.2em", color: "#56708A" }}>
            OUR REF:
          </span>
          <span
            style={{
              fontWeight: 700,
              fontSize: "8pt",
              letterSpacing: "0.04em",
              color: "#0A2C56",
              borderBottom: "0.3mm solid #F6B828",
              paddingBottom: "0.5mm",
            }}
          >
            {data.refNumber || `WRV/VER/${new Date().getFullYear()}/${data.certificateId || "0001"}`}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: "2mm" }}>
          <span style={{ fontWeight: 700, fontSize: "5.8pt", letterSpacing: "0.2em", color: "#56708A" }}>
            DATE OF ISSUANCE:
          </span>
          <span
            style={{
              fontWeight: 700,
              fontSize: "8pt",
              letterSpacing: "0.03em",
              color: "#0A2C56",
              borderBottom: "0.3mm solid #F6B828",
              paddingBottom: "0.5mm",
            }}
          >
            {data.issueDate || "\u00A0"}
          </span>
        </div>
      </div>

      {/* Letter Title & Yellow Pill */}
      <div
        style={{
          position: "absolute",
          left: 0,
          width: "210mm",
          textAlign: "center",
          top: "65.5mm",
          fontWeight: 700,
          fontSize: "17.5pt",
          letterSpacing: "0.1em",
          paddingLeft: "0.1em",
          color: "#0A2C56",
          lineHeight: 1,
        }}
      >
        OFFICIAL VERIFICATION LETTER
      </div>
      <div style={{ position: "absolute", left: 0, width: "210mm", textAlign: "center", top: "75mm" }}>
        <div
          style={{
            display: "inline-block",
            background: "#F6B828",
            color: "#0A2C56",
            borderRadius: "1.6mm",
            padding: "1.8mm 5.8mm 1.7mm",
            fontWeight: 700,
            fontSize: "7.2pt",
            letterSpacing: "0.26em",
            lineHeight: 1,
          }}
        >
          <span style={{ paddingLeft: "0.26em" }}>CONFIRMATION OF ADVOCATE STANDING</span>
        </div>
      </div>

      {/* Main Letter Body */}
      <div
        style={{
          position: "absolute",
          top: "86.5mm",
          left: "21mm",
          right: "21mm",
          color: "#1F3553",
          fontSize: "8.8pt",
          lineHeight: 1.66,
        }}
      >
        <p style={{ fontWeight: 700, color: "#0A2C56", letterSpacing: "0.08em", fontSize: "8.6pt", margin: "0 0 3.6mm" }}>
          {data.salutation.trim() || "TO WHOM IT MAY CONCERN,"}
        </p>

        <p style={{ margin: "0 0 3.2mm", textAlign: "justify" }}>
          This letter formally confirms that{" "}
          <strong style={{ color: "#0A2C56", fontWeight: 700 }}>{recipient}</strong>{" "}
          {data.certificateId ? (
            <>
              (Official Credential ID:{" "}
              <strong style={{ color: "#0A2C56", fontWeight: 700 }}>{data.certificateId}</strong>)
            </>
          ) : null}{" "}
          is a duly accredited, <strong style={{ color: "#0A2C56" }}>{statusDisplay.toLowerCase()}</strong> youth
          advocate of <strong style={{ color: "#0A2C56" }}>WE RISE VOICES</strong>, serving in the capacity of{" "}
          <strong style={{ color: "#0A2C56" }}>
            {data.position || "Youth Advocate"}
            {data.leadershipLabel ? ` (${data.leadershipLabel})` : ""}
          </strong>{" "}
          representing <strong style={{ color: "#0A2C56" }}>{data.locationLabel || "Borno State, Nigeria"}</strong>.
        </p>

        <p style={{ margin: "0 0 3.2mm", textAlign: "justify" }}>
          <strong style={{ color: "#0A2C56" }}>WE RISE VOICES</strong> is a youth-led advocacy, storytelling, and
          community engagement platform operating under the institutional stewardship of{" "}
          <strong style={{ color: "#0A2C56" }}>MBG Dynamic Production Limited</strong>. Guided by our core philosophy,{" "}
          <em>&ldquo;Amplify, Not Attack,&rdquo;</em> our advocates promote responsible, factual, non-partisan civic
          participation, human dignity, and constructive community dialogue across Borno State and Nigeria.
        </p>

        <p style={{ margin: "0 0 3.2mm", textAlign: "justify" }}>
          {data.interests.length > 0 ? (
            <>
              In their service with <strong style={{ color: "#0A2C56" }}>WE RISE VOICES</strong>, {recipient} actively
              contributes to responsible community engagement and youth advocacy in the areas of{" "}
              <strong style={{ color: "#0A2C56" }}>{data.interests.slice(0, 6).join(", ")}</strong>.
            </>
          ) : (
            <>
              In their service with <strong style={{ color: "#0A2C56" }}>WE RISE VOICES</strong>, {recipient} actively
              contributes to grassroots community engagement, responsible storytelling, and constructive youth leadership.
            </>
          )}
        </p>

        {data.customNote.trim() && (
          <p style={{ margin: "0 0 3.2mm", textAlign: "justify" }}>{data.customNote.trim()}</p>
        )}

        <p style={{ margin: "0 0 4.5mm", textAlign: "justify" }}>
          This verification letter is issued in good faith for institutional, academic, scholarship, fellowship, or
          partnership confirmation. Any authorised institution may confirm the live status of this credential at{" "}
          <strong style={{ color: "#0A2C56" }}>{portalClean}</strong>
          {showQr && data.qrImageUrl ? " or by scanning the official QR code below." : "."}
        </p>

        {/* Credential Summary Card (ID-Card Mist Box + Optional Scannable QR) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "4mm",
            background: "#F4F8FC",
            border: "0.35mm solid #D3E1EC",
            borderLeft: "1.4mm solid #0A2C56",
            borderRadius: "2mm",
            padding: "3.6mm 4.4mm",
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontWeight: 700,
                fontSize: "6.4pt",
                letterSpacing: "0.22em",
                color: "#56708A",
                marginBottom: "2.2mm",
                display: "flex",
                alignItems: "center",
                gap: "2mm",
              }}
            >
              <span>VERIFIED CREDENTIAL SUMMARY</span>
              <span style={{ display: "inline-block", height: "0.4mm", flex: 1, background: "#F6B828" }} />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1.8mm 5mm",
                fontSize: "7.8pt",
                lineHeight: 1.35,
              }}
            >
              <div>
                <div style={{ fontSize: "5.5pt", fontWeight: 700, letterSpacing: "0.16em", color: "#56708A" }}>
                  FULL NAME
                </div>
                <div style={{ fontWeight: 700, color: "#0A2C56" }}>{recipient}</div>
              </div>
              <div>
                <div style={{ fontSize: "5.5pt", fontWeight: 700, letterSpacing: "0.16em", color: "#56708A" }}>
                  OFFICIAL CREDENTIAL ID
                </div>
                <div style={{ fontWeight: 700, color: "#0A2C56", letterSpacing: "0.04em" }}>
                  {data.certificateId || "—"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "5.5pt", fontWeight: 700, letterSpacing: "0.16em", color: "#56708A" }}>
                  ROLE / DESIGNATION
                </div>
                <div style={{ fontWeight: 600, color: "#1F3553" }}>{data.position || "Youth Advocate"}</div>
              </div>
              <div>
                <div style={{ fontSize: "5.5pt", fontWeight: 700, letterSpacing: "0.16em", color: "#56708A" }}>
                  REPRESENTATION
                </div>
                <div style={{ fontWeight: 600, color: "#1F3553" }}>{data.locationLabel || "Borno State, Nigeria"}</div>
              </div>
              <div>
                <div style={{ fontSize: "5.5pt", fontWeight: 700, letterSpacing: "0.16em", color: "#56708A" }}>
                  CURRENT STANDING
                </div>
                <div style={{ fontWeight: 700, color: "#0A6A63" }}>{statusDisplay} · Good Standing</div>
              </div>
              <div>
                <div style={{ fontSize: "5.5pt", fontWeight: 700, letterSpacing: "0.16em", color: "#56708A" }}>
                  REGISTRY RECORD
                </div>
                <div style={{ fontWeight: 600, color: "#1F3553" }}>{data.joinedOn || "Verified Official Register"}</div>
              </div>
            </div>
          </div>

          {showQr && data.qrImageUrl && (
            <div
              style={{
                flexShrink: 0,
                background: "#fff",
                border: "0.45mm solid #F6B828",
                borderRadius: "1.6mm",
                padding: "1.6mm",
                textAlign: "center",
              }}
            >
              <img src={data.qrImageUrl} alt="Official Verification QR" style={{ width: "21mm", height: "21mm", display: "block" }} />
              <div
                style={{
                  marginTop: "0.8mm",
                  fontWeight: 700,
                  fontSize: "4.6pt",
                  letterSpacing: "0.14em",
                  color: "#0A2C56",
                }}
              >
                SCAN TO VERIFY
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Signatory & Official Seal Row */}
      <div
        style={{
          position: "absolute",
          top: "223mm",
          left: "21mm",
          fontSize: "8.2pt",
          fontStyle: "italic",
          fontFamily: "'Cormorant Garamond', serif",
          color: "#56708A",
        }}
      >
        Yours faithfully,
      </div>

      {/* Left Signature */}
      <div style={{ position: "absolute", top: "228mm", left: "21mm", width: "58mm", textAlign: "center" }}>
        <div style={{ height: "15.5mm" }} />
        <div style={{ height: "0.4mm", background: "#0A2C56" }} />
        <div
          style={{
            marginTop: "1.8mm",
            fontFamily: "'Cormorant Garamond', serif",
            fontWeight: isEdBlank ? 500 : 600,
            fontStyle: isEdBlank ? "italic" : "normal",
            fontSize: isEdBlank ? "10.5pt" : "12pt",
            color: isEdBlank ? "#9DB0C3" : "#0A2C56",
            lineHeight: 1,
            minHeight: "4mm",
          }}
        >
          {edDisplay}
        </div>
        <div
          style={{
            marginTop: "1.4mm",
            fontWeight: 700,
            fontSize: "5.8pt",
            letterSpacing: "0.24em",
            paddingLeft: "0.24em",
            color: "#56708A",
            lineHeight: 1,
          }}
        >
          EXECUTIVE DIRECTOR
        </div>
      </div>

      {/* Center Official Seal: Exact ID-Card Navy + Yellow Seal */}
      <svg
        viewBox="-20 -20 40 40"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: "absolute",
          left: "calc(105mm - 15.5mm)",
          top: "227mm",
          width: "31mm",
          height: "31mm",
        }}
      >
        <defs>
          <path id={`${uid}_aT`} d="M-13 0 A13 13 0 0 1 13 0" />
          <path id={`${uid}_aB`} d="M-14.75 0 A14.75 14.75 0 0 0 14.75 0" />
        </defs>
        <polygon points={geom.sealPts} fill="#F6B828" />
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
      <div style={{ position: "absolute", top: "228mm", right: "21mm", width: "58mm", textAlign: "center" }}>
        <div style={{ height: "15.5mm" }} />
        <div style={{ height: "0.4mm", background: "#0A2C56" }} />
        <div
          style={{
            marginTop: "1.8mm",
            fontFamily: "'Cormorant Garamond', serif",
            fontWeight: isPcBlank ? 500 : 600,
            fontStyle: isPcBlank ? "italic" : "normal",
            fontSize: isPcBlank ? "10.5pt" : "12pt",
            color: isPcBlank ? "#9DB0C3" : "#0A2C56",
            lineHeight: 1,
            minHeight: "4mm",
          }}
        >
          {pcDisplay}
        </div>
        <div
          style={{
            marginTop: "1.4mm",
            fontWeight: 700,
            fontSize: "5.8pt",
            letterSpacing: "0.24em",
            paddingLeft: "0.24em",
            color: "#56708A",
            lineHeight: 1,
          }}
        >
          PROGRAMME COORDINATOR
        </div>
      </div>

      {/* Safeguarding & Privacy Footnote inside Body Frame */}
      <div
        style={{
          position: "absolute",
          top: "260.8mm",
          left: "18mm",
          right: "18mm",
          textAlign: "center",
          fontSize: "5.8pt",
          color: "#56708A",
          letterSpacing: "0.02em",
        }}
      >
        Safeguarding Notice: Private personal contact details are intentionally omitted. Confirm authenticity live at{" "}
        <strong style={{ color: "#0A2C56" }}>{portalClean}</strong>.
      </div>

      {/* Footer Band (Exact ID Card & Certificate Mirror) */}
      <div
        style={{
          position: "absolute",
          left: "13mm",
          top: "274.2mm",
          height: "9.4mm",
          padding: "1mm 2.3mm",
          background: "#fff",
          borderRadius: "1.5mm",
          display: "flex",
          alignItems: "center",
        }}
      >
        <img
          src="/certificates/mbg-logo.png"
          alt="MBG Dynamic Productions"
          style={{ height: "7.2mm", display: "block" }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: "274.5mm",
          left: 0,
          width: "210mm",
          textAlign: "center",
          lineHeight: 1,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: "9.2pt", letterSpacing: "0.18em", paddingLeft: "0.18em", color: "#fff" }}>
          WE RISE VOICES
        </div>
        <div
          style={{
            marginTop: "1.4mm",
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: "9.6pt",
            color: "#F6B828",
          }}
        >
          From Local Voice to Global Impact.
        </div>
      </div>

      <div style={{ position: "absolute", top: "275.4mm", right: "13mm", textAlign: "right", lineHeight: 1 }}>
        <div style={{ fontWeight: 600, fontSize: "4.9pt", letterSpacing: "0.24em", color: "#9FB6CF" }}>
          VERIFICATION
        </div>
        <div style={{ marginTop: "1.3mm", fontWeight: 600, fontSize: "6.6pt", letterSpacing: "0.02em", color: "#fff" }}>
          {data.verificationEmail || "mbgtechnicalteam@gmail.com"}
        </div>
      </div>
    </div>
  );
}
