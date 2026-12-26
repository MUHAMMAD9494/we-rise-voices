"use client";

import React, { useId, useMemo } from "react";

export type PostStyle = "idcard" | "classic";
export type PostFormat = "portrait" | "square";

export interface AdvocatePostData {
  id: string;
  slug: string;
  fullName: string;
  code: string;
  position: string;
  locationLabel: string;
  status: "active" | "alumni" | "inactive";
  cohort?: string;
  photoUrl: string | null;
  qrImageUrl?: string | null;
  verificationEmail: string;
  headline?: string;
  tagline?: string;
}

const f = (n: number) => +n.toFixed(2);

function polarWave(
  cx: number,
  cy: number,
  R: number,
  A: number,
  k: number,
  phi: number,
  steps = 240
): string {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = R + A * Math.sin(k * t + phi);
    d += `${i ? "L" : "M"}${f(cx + r * Math.cos(t))} ${f(cy + r * Math.sin(t))}`;
  }
  return d + "Z";
}

function sealPolygonPoints(rInner: number, rOuter: number, count = 64): string {
  let pts = "";
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const r = i % 2 ? rInner : rOuter;
    pts += `${f(50 + r * Math.cos(t))},${f(50 + r * Math.sin(t))} `;
  }
  return pts.trim();
}

function initialsOf(name: string): string {
  return (
    name
      .replace(/[^A-Za-z\s]/g, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "WRV"
  );
}

/**
 * Live interactive pixel-exact preview of the 1080×1350 (4:5) or 1080×1080 (1:1)
 * Advocate Spotlight Post styled in the exact WE RISE VOICES ID Card & Certificate identity.
 */
export function AdvocatePostSheet({
  data,
  style = "idcard",
  format = "portrait",
  showQr = true,
}: {
  data: AdvocatePostData;
  style?: PostStyle;
  format?: PostFormat;
  showQr?: boolean;
}) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "");
  const isSquare = format === "square";
  const W = 1080;
  const H = isSquare ? 1080 : 1350;
  const isAlumni = data.status === "alumni";
  const isClassic = style === "classic";

  const pad = 26;
  const panelW = W - pad * 2;
  const panelH = H - pad * 2;
  const headerH = isSquare ? 186 : 218;
  const footerH = isSquare ? 104 : 118;
  const fx = pad + 26;
  const fy = pad + headerH + 22;
  const fw = W - fx * 2;
  const fh = H - pad - footerH - 22 - fy;
  const bracketL = 44;

  const primaryNavy = isClassic ? "#0F2444" : "#0A2C56";
  const accentGold = isClassic ? "#C8A042" : "#F6B828";
  const deepGold = isClassic ? "#8A6620" : "#B47B09";
  const canvasBg = isClassic ? "#FAF5EA" : "#FFFFFF";
  const borderRule = isClassic ? "#D4B66A" : "#D3E1EC";
  const subtitleColor = isClassic ? "#6D5422" : "#56708A";

  const portraitSize = isSquare ? 286 : 368;
  const rosetteCx = W / 2;
  const rosetteCy = isSquare ? 478 : 568;
  const rosetteR1 = isSquare ? 214 : 264;
  const rosetteR2 = isSquare ? 155 : 192;

  const geom = useMemo(() => {
    const outerWaves = Array.from({ length: 6 }, (_, i) =>
      polarWave(rosetteCx, rosetteCy, rosetteR1, 22, 26, (i * Math.PI) / 3, 220)
    );
    const innerWaves = Array.from({ length: 4 }, (_, i) =>
      polarWave(rosetteCx, rosetteCy, rosetteR2, 15, 18, (i * Math.PI) / 2, 180)
    );
    const sealPts = sealPolygonPoints(45.5, 49, 64);
    return { outerWaves, innerWaves, sealPts };
  }, [rosetteCx, rosetteCy, rosetteR1, rosetteR2]);

  const badgeText = (
    data.headline?.trim() ||
    (isAlumni ? "DISTINGUISHED ALUMNI FELLOW" : "MEET OUR ADVOCATE")
  ).toUpperCase();

  const nameDisplay = data.fullName.trim() || "Advocate’s Full Name";
  const nameLen = nameDisplay.length;
  const nameFontSize = isSquare
    ? nameLen > 28
      ? 42
      : nameLen > 22
      ? 48
      : 54
    : nameLen > 28
    ? 48
    : nameLen > 22
    ? 56
    : 64;

  const initials = initialsOf(nameDisplay);

  return (
    <div
      className="wrv-post-sheet relative overflow-hidden select-none"
      style={{
        width: `${W}px`,
        height: `${H}px`,
        background: canvasBg,
        fontFamily: "'Montserrat', sans-serif",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      {/* Procedural Vector Frame, Navy Bands, Yellow Accents & Guilloché Rosette Watermark */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: "absolute", inset: 0 }}
      >
        {!isClassic && (
          <g>
            <ellipse cx={pad + panelW + 10} cy={rosetteCy} rx={78} ry={isSquare ? 210 : 270} fill="#EAF2F8" />
            <ellipse cx={pad - 10} cy={rosetteCy} rx={78} ry={isSquare ? 210 : 270} fill="#EAF2F8" />
          </g>
        )}

        <g
          fill="none"
          stroke={isClassic ? "#C49E48" : "#9BB7D2"}
          strokeWidth={1.1}
          strokeOpacity={isClassic ? 0.16 : 0.24}
        >
          {geom.outerWaves.map((d, i) => (
            <path key={`ow${i}`} d={d} />
          ))}
          {geom.innerWaves.map((d, i) => (
            <path key={`iw${i}`} d={d} />
          ))}
          <circle cx={rosetteCx} cy={rosetteCy} r={rosetteR1 + 26} />
          <circle cx={rosetteCx} cy={rosetteCy} r={rosetteR2 - 22} />
        </g>

        {/* Outer Margin Mask */}
        <rect x={0} y={0} width={W} height={pad} fill={canvasBg} />
        <rect x={0} y={H - pad} width={W} height={pad} fill={canvasBg} />
        <rect x={0} y={0} width={pad} height={H} fill={canvasBg} />
        <rect x={W - pad} y={0} width={pad} height={H} fill={canvasBg} />

        {isClassic ? (
          <g>
            <rect x={pad} y={pad} width={panelW} height={panelH} fill="none" stroke="#0F2444" strokeWidth={22} />
            <rect x={pad + 1} y={pad + 1} width={panelW - 2} height={panelH - 2} fill="none" stroke="#C8A042" strokeWidth={2} />
            <rect x={pad + 11} y={pad + 11} width={panelW - 22} height={panelH - 22} fill="none" stroke="#E2C77E" strokeWidth={1.6} />
            <rect x={pad + 12} y={pad + 12} width={panelW - 24} height={headerH - 12} fill="#0F2444" />
            <rect x={pad + 12} y={pad + headerH} width={panelW - 24} height={4} fill="#C8A042" />
            <rect x={pad + 12} y={H - pad - footerH} width={panelW - 24} height={footerH - 12} fill="#0F2444" />
            <rect x={pad + 12} y={H - pad - footerH - 4} width={panelW - 24} height={4} fill="#C8A042" />
          </g>
        ) : (
          <g>
            <rect x={pad} y={pad} width={panelW} height={headerH} fill="#0A2C56" />
            <rect x={pad} y={pad + headerH} width={panelW} height={5} fill="#F6B828" />
            <path d={`M${pad} ${pad} H${pad + 335} L${pad + 322} ${pad + 12} H${pad} Z`} fill="#F6B828" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={W - pad - 108 + i * 28} y={pad + 24} width={20} height={8} rx={3} fill="#F6B828" />
            ))}
            <g stroke="#FFFFFF" strokeWidth={0.8} strokeOpacity={0.055}>
              {Array.from({ length: 44 }, (_, i) => {
                const x = pad - 120 + i * 28;
                return <line key={i} x1={x} y1={pad + headerH} x2={x + headerH} y2={pad} />;
              })}
            </g>
            <rect x={pad} y={H - pad - footerH} width={panelW} height={footerH} fill="#0A2C56" />
            <rect x={pad} y={H - pad - footerH - 5} width={panelW} height={5} fill="#F6B828" />
            <path
              d={`M${W - pad} ${H - pad} H${W - pad - 335} L${W - pad - 322} ${H - pad - 12} H${W - pad} Z`}
              fill="#F6B828"
            />
            <rect x={pad} y={pad} width={panelW} height={panelH} fill="none" stroke="#0A2C56" strokeWidth={2.5} />
          </g>
        )}

        {/* Inner Body Frame + 4 Yellow Corner Brackets */}
        <rect x={fx} y={fy} width={fw} height={fh} fill="none" stroke={borderRule} strokeWidth={1.6} />
        <g fill="none" stroke={accentGold} strokeWidth={4.2} strokeLinecap="square">
          <path d={`M${fx} ${fy + bracketL} V${fy} H${fx + bracketL}`} />
          <path d={`M${fx + fw} ${fy + bracketL} V${fy} H${fx + fw - bracketL}`} />
          <path d={`M${fx} ${fy + fh - bracketL} V${fy + fh} H${fx + bracketL}`} />
          <path d={`M${fx + fw} ${fy + fh - bracketL} V${fy + fh} H${fx + fw - bracketL}`} />
        </g>
      </svg>

      {/* Header Lockup */}
      <div
        style={{
          position: "absolute",
          top: `${pad + (isSquare ? 22 : 30)}px`,
          left: `${pad}px`,
          width: `${panelW}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "22px" }}>
          <div
            style={{
              width: `${isSquare ? 88 : 102}px`,
              height: `${isSquare ? 88 : 102}px`,
              borderRadius: "999px",
              background: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "3px solid rgba(255,255,255,0.22)",
            }}
          >
            <img
              src="/certificates/werise-emblem.png"
              alt="WE RISE VOICES"
              style={{ width: `${isSquare ? 64 : 74}px`, height: `${isSquare ? 64 : 74}px`, objectFit: "contain" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <div style={{ fontWeight: 700, fontSize: `${isSquare ? 54 : 62}px`, color: "#FFFFFF", lineHeight: 0.92, letterSpacing: "1px" }}>
              WE RISE
            </div>
            <div
              style={{
                fontWeight: 700,
                fontSize: `${isSquare ? 22 : 25}px`,
                color: accentGold,
                letterSpacing: "5px",
                marginTop: "6px",
                marginLeft: "6px",
                lineHeight: 1,
              }}
            >
              VOICES
            </div>
            <div style={{ width: `${isSquare ? 186 : 214}px`, height: "5px", background: accentGold, marginTop: "7px" }} />
          </div>
        </div>

        <div
          style={{
            marginTop: `${isSquare ? 14 : 18}px`,
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: "12.5px",
            fontWeight: 600,
            letterSpacing: "3.8px",
            color: "#DCE6F2",
          }}
        >
          <span style={{ display: "block", width: "36px", height: "1.5px", background: accentGold }} />
          <span>AN INITIATIVE OF MBG DYNAMIC PRODUCTION LIMITED</span>
          <span style={{ display: "block", width: "36px", height: "1.5px", background: accentGold }} />
        </div>
      </div>

      {/* Main Spotlight Body */}
      <div
        style={{
          position: "absolute",
          top: `${fy + (isSquare ? 22 : 34)}px`,
          left: `${fx + 32}px`,
          width: `${fw - 64}px`,
          height: `${fh - (isSquare ? 44 : 68)}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Top Category Pill */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              background: isAlumni ? primaryNavy : accentGold,
              color: isAlumni ? accentGold : primaryNavy,
              border: isAlumni ? `2.5px solid ${accentGold}` : "none",
              borderRadius: "9px",
              padding: isSquare ? "10px 30px" : "12px 38px",
              fontWeight: 700,
              fontSize: isSquare ? "16px" : "18px",
              letterSpacing: "5px",
            }}
          >
            {badgeText}
          </div>
          {isAlumni && data.cohort && (
            <div style={{ fontSize: "14px", fontWeight: 700, letterSpacing: "2.5px", color: deepGold, textTransform: "uppercase" }}>
              {data.cohort}
            </div>
          )}
        </div>

        {/* Center Portrait Medallion + Official Seal */}
        <div
          style={{
            position: "relative",
            width: `${portraitSize + 28}px`,
            height: `${portraitSize + 28}px`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: `${portraitSize + 24}px`,
              height: `${portraitSize + 24}px`,
              borderRadius: "999px",
              background: `linear-gradient(135deg, ${accentGold} 0%, #FDE68A 48%, ${deepGold} 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 18px 40px rgba(10, 44, 86, 0.22)",
            }}
          >
            <div
              style={{
                width: `${portraitSize + 10}px`,
                height: `${portraitSize + 10}px`,
                borderRadius: "999px",
                background: primaryNavy,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: `${portraitSize}px`,
                  height: `${portraitSize}px`,
                  borderRadius: "999px",
                  overflow: "hidden",
                  background: "#E8F0F8",
                  border: "5px solid #FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {data.photoUrl ? (
                  <img
                    src={data.photoUrl}
                    alt={nameDisplay}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "50% 20%",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      background: `linear-gradient(145deg, ${primaryNavy} 0%, #14437A 100%)`,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FFFFFF",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'Cinzel', serif",
                        fontWeight: 600,
                        fontSize: `${isSquare ? 88 : 112}px`,
                        color: accentGold,
                        lineHeight: 1,
                      }}
                    >
                      {initials}
                    </div>
                    <div style={{ marginTop: "10px", fontSize: "13px", fontWeight: 700, letterSpacing: "4px", color: "#DCE6F2" }}>
                      WE RISE VOICES
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Official Scalloped Seal */}
          <svg
            viewBox="0 0 100 100"
            xmlns="http://www.w3.org/2000/svg"
            style={{
              position: "absolute",
              right: "-16px",
              bottom: "6px",
              width: `${isSquare ? 104 : 122}px`,
              height: `${isSquare ? 104 : 122}px`,
            }}
          >
            <defs>
              <path id={`${uid}_t`} d="M17 50 A33 33 0 0 1 83 50" />
              <path id={`${uid}_b`} d="M13 50 A37 37 0 0 0 87 50" />
            </defs>
            <polygon points={geom.sealPts} fill={accentGold} />
            <circle cx={50} cy={50} r={42} fill={primaryNavy} />
            <circle cx={50} cy={50} r={39.5} fill="none" stroke={accentGold} strokeWidth={1.2} />
            <circle cx={50} cy={50} r={27} fill={isClassic ? primaryNavy : "#FFFFFF"} stroke={accentGold} strokeWidth={1.2} />
            <text fill={accentGold} fontFamily="Montserrat" fontWeight={700} fontSize={5.8} letterSpacing={1.2} textAnchor="middle">
              <textPath href={`#${uid}_t`} startOffset="50%">
                WE RISE VOICES
              </textPath>
            </text>
            <text fill={accentGold} fontFamily="Montserrat" fontWeight={700} fontSize={5.8} letterSpacing={1.2} textAnchor="middle">
              <textPath href={`#${uid}_b`} startOffset="50%">
                OFFICIAL SEAL
              </textPath>
            </text>
            <image
              href={isClassic ? "/certificates/werise-emblem-gold.png" : "/certificates/werise-emblem.png"}
              x={31}
              y={30}
              width={38}
              height={38}
              preserveAspectRatio="xMidYMid meet"
            />
          </svg>
        </div>

        {/* Name + Gold Diamond Rule + Position + Location + ID */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
          <div
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: 600,
              fontStyle: "italic",
              fontSize: `${nameFontSize}px`,
              color: primaryNavy,
              lineHeight: 1.06,
              textAlign: "center",
              maxWidth: "880px",
            }}
          >
            {nameDisplay}
          </div>

          <svg width={520} height={16} viewBox="0 0 520 16" style={{ marginTop: "10px", marginBottom: isSquare ? "10px" : "14px" }}>
            <rect x={0} y={6.5} width={242} height={3} rx={1.5} fill={accentGold} fillOpacity={0.85} />
            <rect x={278} y={6.5} width={242} height={3} rx={1.5} fill={accentGold} fillOpacity={0.85} />
            <path d="M260 1 L267 8 L260 15 L253 8 Z" fill={primaryNavy} />
            <path d="M260 4 L264 8 L260 12 L256 8 Z" fill={accentGold} />
          </svg>

          <div
            style={{
              fontWeight: 700,
              fontSize: isSquare ? "20px" : "23px",
              letterSpacing: "3px",
              color: primaryNavy,
              textTransform: "uppercase",
              textAlign: "center",
            }}
          >
            {data.position || "Youth Advocate"}
          </div>

          <div
            style={{
              marginTop: isSquare ? "12px" : "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "14px",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: isClassic ? "#F3EBD8" : "#F0F5FA",
                border: `1.5px solid ${borderRule}`,
                borderRadius: "999px",
                padding: "7px 20px",
                fontSize: "15px",
                fontWeight: 600,
                color: primaryNavy,
              }}
            >
              <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "999px", background: accentGold }} />
              <span>{data.locationLabel}</span>
            </div>

            {data.code && (
              <div
                style={{
                  background: primaryNavy,
                  color: "#FFFFFF",
                  borderRadius: "999px",
                  padding: "7px 18px",
                  fontSize: "14px",
                  fontWeight: 700,
                  letterSpacing: "1.6px",
                }}
              >
                {data.code}
              </div>
            )}
          </div>

          <div
            style={{
              marginTop: isSquare ? "12px" : "18px",
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: isSquare ? "21px" : "24px",
              color: subtitleColor,
              textAlign: "center",
            }}
          >
            {data.tagline?.trim() ||
              (isAlumni
                ? "“Once a Voice for Change, Always an Ambassador of Impact.”"
                : "“Amplify, Not Attack — Responsible Youth Advocacy for Positive Change.”")}
          </div>
        </div>
      </div>

      {/* Optional Scannable QR Stamp */}
      {showQr && data.qrImageUrl && (
        <div
          style={{
            position: "absolute",
            right: `${fx + 22}px`,
            top: `${fy + 22}px`,
            background: "#FFFFFF",
            border: `2.5px solid ${accentGold}`,
            borderRadius: "10px",
            padding: "8px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            boxShadow: "0 8px 20px rgba(10, 44, 86, 0.12)",
          }}
        >
          <img
            src={data.qrImageUrl}
            alt="Scan to Verify"
            style={{ width: `${isSquare ? 88 : 102}px`, height: `${isSquare ? 88 : 102}px`, display: "block" }}
          />
          <div style={{ marginTop: "4px", fontSize: "9px", fontWeight: 700, letterSpacing: "1.5px", color: primaryNavy }}>
            SCAN TO VERIFY
          </div>
        </div>
      )}

      {/* Footer Band */}
      <div
        style={{
          position: "absolute",
          bottom: `${pad}px`,
          left: `${pad}px`,
          width: `${panelW}px`,
          height: `${footerH}px`,
          padding: "0 36px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "10px",
            padding: "8px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: `${isSquare ? 56 : 62}px`,
          }}
        >
          <img
            src="/certificates/mbg-logo.png"
            alt="MBG Dynamic Productions"
            style={{ height: `${isSquare ? 40 : 45}px`, objectFit: "contain", display: "block" }}
          />
        </div>

        <div style={{ textAlign: "center", lineHeight: 1 }}>
          <div style={{ fontWeight: 700, fontSize: isSquare ? "20px" : "22px", letterSpacing: "4.5px", color: "#FFFFFF" }}>
            WE RISE VOICES
          </div>
          <div
            style={{
              marginTop: "6px",
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: isSquare ? "21px" : "23px",
              color: accentGold,
            }}
          >
            From Local Voice to Global Impact.
          </div>
        </div>

        <div style={{ textAlign: "right", lineHeight: 1 }}>
          <div style={{ fontSize: "10.5px", fontWeight: 600, letterSpacing: "2.8px", color: "#9FB6CF" }}>
            OFFICIAL VERIFICATION
          </div>
          <div style={{ marginTop: "6px", fontSize: "13px", fontWeight: 700, color: "#FFFFFF" }}>
            {data.verificationEmail || "mbgtechnicalteam@gmail.com"}
          </div>
        </div>
      </div>
    </div>
  );
}
