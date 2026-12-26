import "server-only";
import fs from "fs";
import path from "path";
import React from "react";
import { ImageResponse } from "next/og";
import QRCode from "qrcode";

export type PostStyle = "idcard" | "classic";
export type PostFormat = "portrait" | "square";

export interface PostCardPayload {
  fullName: string;
  code: string;
  position: string;
  leadershipLabel: string;
  locationLabel: string;
  status: "active" | "alumni" | "inactive";
  cohort?: string;
  photoUrl: string | null;
  profileUrl: string;
  portalLabel: string;
  verificationEmail: string;
  style: PostStyle;
  format: PostFormat;
  showQr: boolean;
  headline?: string;
  tagline?: string;
}

interface CachedAssets {
  fonts: {
    name: string;
    data: ArrayBuffer;
    weight: 400 | 500 | 600 | 700;
    style: "normal" | "italic";
  }[];
  emblemLight: string;
  emblemGold: string;
  mbgLogo: string;
}

let cachedAssets: CachedAssets | null = null;

async function readAssetBuffer(relPath: string, origin: string): Promise<Buffer> {
  const localPath = path.join(process.cwd(), "public", relPath);
  if (fs.existsSync(localPath)) {
    return fs.readFileSync(localPath);
  }
  const res = await fetch(`${origin}/${relPath.replace(/^\/+/, "")}`);
  if (!res.ok) throw new Error(`Failed to load certificate asset: ${relPath}`);
  return Buffer.from(await res.arrayBuffer());
}

function toArrayBuffer(buf: Buffer): ArrayBuffer {
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}

async function loadAssets(origin: string): Promise<CachedAssets> {
  if (cachedAssets) return cachedAssets;
  const [m400, m500, m600, m700, cg500i, cg600i, cz600, embLight, embGold, mbg] =
    await Promise.all([
      readAssetBuffer("certificates/fonts/Montserrat-400-normal.woff", origin),
      readAssetBuffer("certificates/fonts/Montserrat-500-normal.woff", origin),
      readAssetBuffer("certificates/fonts/Montserrat-600-normal.woff", origin),
      readAssetBuffer("certificates/fonts/Montserrat-700-normal.woff", origin),
      readAssetBuffer("certificates/fonts/CormorantGaramond-500-italic.woff", origin),
      readAssetBuffer("certificates/fonts/CormorantGaramond-600-italic.woff", origin),
      readAssetBuffer("certificates/fonts/Cinzel-600-normal.woff", origin),
      readAssetBuffer("certificates/werise-emblem.png", origin),
      readAssetBuffer("certificates/werise-emblem-gold.png", origin),
      readAssetBuffer("certificates/mbg-logo.png", origin),
    ]);

  const fonts: CachedAssets["fonts"] = [
    { name: "Montserrat", data: toArrayBuffer(m400), weight: 400, style: "normal" },
    { name: "Montserrat", data: toArrayBuffer(m500), weight: 500, style: "normal" },
    { name: "Montserrat", data: toArrayBuffer(m600), weight: 600, style: "normal" },
    { name: "Montserrat", data: toArrayBuffer(m700), weight: 700, style: "normal" },
    { name: "Cormorant Garamond", data: toArrayBuffer(cg500i), weight: 500, style: "italic" },
    { name: "Cormorant Garamond", data: toArrayBuffer(cg600i), weight: 600, style: "italic" },
    { name: "Cinzel", data: toArrayBuffer(cz600), weight: 600, style: "normal" },
  ];

  cachedAssets = {
    fonts,
    emblemLight: `data:image/png;base64,${embLight.toString("base64")}`,
    emblemGold: `data:image/png;base64,${embGold.toString("base64")}`,
    mbgLogo: `data:image/png;base64,${mbg.toString("base64")}`,
  };
  return cachedAssets;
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

const SEAL_POINTS = sealPolygonPoints(45.5, 49, 64);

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

export function toDisplayName(name: string, titleCase = true): string {
  const clean = name.trim();
  if (!titleCase) return clean;
  return clean
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ""))
    .join(" ");
}

export async function fetchPhotoDataUri(
  url: string | null | undefined,
  origin: string
): Promise<string | null> {
  if (!url) return null;
  // Support local public files directly from disk for zero latency
  if (url.startsWith("/") && !url.startsWith("/media/uploads/")) {
    try {
      const localPath = path.join(process.cwd(), "public", url.replace(/^\/+/, ""));
      if (fs.existsSync(localPath)) {
        const ext = path.extname(localPath).toLowerCase();
        const mime =
          ext === ".png" ? "image/png" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : null;
        if (mime) {
          const buf = fs.readFileSync(localPath);
          return `data:${mime};base64,${buf.toString("base64")}`;
        }
      }
    } catch {
      /* fallback to fetch */
    }
  }

  const target = url.startsWith("http")
    ? url
    : `${origin}${url.startsWith("/") ? url : `/${url}`}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(target, { signal: controller.signal });
    if (!res.ok) return null;
    const ct = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    // Satori supports JPEG, PNG, GIF (skip WebP/SVG cleanly so image generation never throws)
    if (!["image/jpeg", "image/jpg", "image/png", "image/gif"].includes(ct)) return null;
    const arr = new Uint8Array(await res.arrayBuffer());
    if (arr.byteLength === 0 || arr.byteLength > 6 * 1024 * 1024) return null;
    const mime = ct === "image/jpg" ? "image/jpeg" : ct;
    return `data:${mime};base64,${Buffer.from(arr).toString("base64")}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function buildSocialCaption(p: {
  fullName: string;
  position: string;
  locationLabel: string;
  code: string;
  status: "active" | "alumni" | "inactive";
  cohort?: string;
  profileUrl: string;
}): string {
  if (p.status === "alumni") {
    return [
      `Honouring Our Alumni Network — ${p.fullName}`,
      ``,
      `Former ${p.position} representing ${p.locationLabel}${p.cohort ? ` (${p.cohort})` : ""}.`,
      `Credential ID: ${p.code}`,
      ``,
      `We celebrate the lasting impact of our WE RISE VOICES Alumni Fellows who continue advancing responsible youth leadership and community progress.`,
      ``,
      `Verify profile: ${p.profileUrl}`,
      `#WeRiseVoices #AlumniNetwork #FromLocalVoicesToGlobalImpact #AmplifyNotAttack #BornoYouth #MBGDynamic`,
    ].join("\n");
  }
  return [
    `Meet Our Advocate — ${p.fullName}`,
    ``,
    `Serving as ${p.position} representing ${p.locationLabel} with WE RISE VOICES.`,
    `Official Credential ID: ${p.code}`,
    ``,
    `Together, we amplify local voices, promote human dignity, and drive positive social change — "Amplify, Not Attack."`,
    ``,
    `View official verified profile: ${p.profileUrl}`,
    `#WeRiseVoices #MeetOurAdvocates #FromLocalVoicesToGlobalImpact #AmplifyNotAttack #BornoYouth #MBGDynamic`,
  ].join("\n");
}

/**
 * Generates a print- and social-media-ready PNG (`1080×1350` Portrait or `1080×1080` Square)
 * matching the exact WE RISE VOICES ID Card & Certificate visual identity.
 */
export async function renderAdvocatePostPng(
  payload: PostCardPayload,
  origin: string,
  preloadedPhoto?: string | null
): Promise<Uint8Array> {
  const assets = await loadAssets(origin);
  const isSquare = payload.format === "square";
  const W = 1080;
  const H = isSquare ? 1080 : 1350;
  const isAlumni = payload.status === "alumni";
  const isClassic = payload.style === "classic";

  const [photoData, qrDataUri] = await Promise.all([
    preloadedPhoto !== undefined
      ? Promise.resolve(preloadedPhoto)
      : fetchPhotoDataUri(payload.photoUrl, origin),
    payload.showQr
      ? QRCode.toDataURL(payload.profileUrl, {
          errorCorrectionLevel: "M",
          margin: 1,
          width: 220,
          color: { dark: isClassic ? "#0F2444" : "#0A2C56", light: "#FFFFFF" },
        }).catch(() => null)
      : Promise.resolve(null),
  ]);

  const badgeText = (
    payload.headline?.trim() ||
    (isAlumni ? "DISTINGUISHED ALUMNI FELLOW" : "MEET OUR ADVOCATE")
  ).toUpperCase();

  const nameLen = payload.fullName.length;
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

  const initials = initialsOf(payload.fullName);
  const portraitSize = isSquare ? 286 : 368;
  const rosetteCx = W / 2;
  const rosetteCy = isSquare ? 500 : 620;
  const rosetteR1 = isSquare ? 220 : 270;
  const rosetteR2 = isSquare ? 155 : 190;

  const outerWaves = Array.from({ length: 6 }, (_, i) =>
    polarWave(rosetteCx, rosetteCy, rosetteR1, 22, 26, (i * Math.PI) / 3, 220)
  );
  const innerWaves = Array.from({ length: 4 }, (_, i) =>
    polarWave(rosetteCx, rosetteCy, rosetteR2, 15, 18, (i * Math.PI) / 2, 180)
  );

  // Dimensions matching ID Card & Certificate geometry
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

  const element = (
    <div
      style={{
        width: `${W}px`,
        height: `${H}px`,
        display: "flex",
        position: "relative",
        background: canvasBg,
        fontFamily: "Montserrat",
      }}
    >
      {/* Procedural Background SVG Layer: Navy Bands, Yellow Accents, Pale Side Arcs, Rosette Watermark & Corner Brackets */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        {/* Subtle side curves (ID Card motif) */}
        {!isClassic && (
          <g>
            <ellipse cx={pad + panelW + 10} cy={rosetteCy} rx={78} ry={isSquare ? 210 : 270} fill="#EAF2F8" />
            <ellipse cx={pad - 10} cy={rosetteCy} rx={78} ry={isSquare ? 210 : 270} fill="#EAF2F8" />
          </g>
        )}

        {/* Interwoven Guilloché Rosette Watermark */}
        <g
          fill="none"
          stroke={isClassic ? "#C49E48" : "#9BB7D2"}
          strokeWidth={1.1}
          strokeOpacity={isClassic ? 0.16 : 0.24}
        >
          {outerWaves.map((d, i) => (
            <path key={`ow${i}`} d={d} />
          ))}
          {innerWaves.map((d, i) => (
            <path key={`iw${i}`} d={d} />
          ))}
          <circle cx={rosetteCx} cy={rosetteCy} r={rosetteR1 + 26} />
          <circle cx={rosetteCx} cy={rosetteCy} r={rosetteR2 - 22} />
        </g>

        {/* Outer White Margin Clip Mask Frame */}
        <rect x={0} y={0} width={W} height={pad} fill={canvasBg} />
        <rect x={0} y={H - pad} width={W} height={pad} fill={canvasBg} />
        <rect x={0} y={0} width={pad} height={H} fill={canvasBg} />
        <rect x={W - pad} y={0} width={pad} height={H} fill={canvasBg} />

        {/* Classic Gold Outer Navy Frame OR ID Card Header & Footer Navy Bands */}
        {isClassic ? (
          <g>
            <rect
              x={pad}
              y={pad}
              width={panelW}
              height={panelH}
              fill="none"
              stroke="#0F2444"
              strokeWidth={22}
            />
            <rect
              x={pad + 1}
              y={pad + 1}
              width={panelW - 2}
              height={panelH - 2}
              fill="none"
              stroke="#C8A042"
              strokeWidth={2}
            />
            <rect
              x={pad + 11}
              y={pad + 11}
              width={panelW - 22}
              height={panelH - 22}
              fill="none"
              stroke="#E2C77E"
              strokeWidth={1.6}
            />
            {/* Top header navy ribbon on Classic */}
            <rect x={pad + 12} y={pad + 12} width={panelW - 24} height={headerH - 12} fill="#0F2444" />
            <rect x={pad + 12} y={pad + headerH} width={panelW - 24} height={4} fill="#C8A042" />
            {/* Bottom footer navy ribbon on Classic */}
            <rect
              x={pad + 12}
              y={H - pad - footerH}
              width={panelW - 24}
              height={footerH - 12}
              fill="#0F2444"
            />
            <rect x={pad + 12} y={H - pad - footerH - 4} width={panelW - 24} height={4} fill="#C8A042" />
          </g>
        ) : (
          <g>
            {/* Header Navy Band */}
            <rect x={pad} y={pad} width={panelW} height={headerH} fill="#0A2C56" />
            <rect x={pad} y={pad + headerH} width={panelW} height={5} fill="#F6B828" />
            {/* Top-left slanted yellow accent bar */}
            <path
              d={`M${pad} ${pad} H${pad + 335} L${pad + 322} ${pad + 12} H${pad} Z`}
              fill="#F6B828"
            />
            {/* Top-right 3 yellow ID card dashes */}
            {[0, 1, 2].map((i) => (
              <rect
                key={i}
                x={W - pad - 108 + i * 28}
                y={pad + 24}
                width={20}
                height={8}
                rx={3}
                fill="#F6B828"
              />
            ))}
            {/* Subtle diagonal hatch lines inside header */}
            <g stroke="#FFFFFF" strokeWidth={0.8} strokeOpacity={0.055}>
              {Array.from({ length: 44 }, (_, i) => {
                const x = pad - 120 + i * 28;
                return (
                  <line
                    key={i}
                    x1={x}
                    y1={pad + headerH}
                    x2={x + headerH}
                    y2={pad}
                  />
                );
              })}
            </g>

            {/* Footer Navy Band */}
            <rect x={pad} y={H - pad - footerH} width={panelW} height={footerH} fill="#0A2C56" />
            <rect x={pad} y={H - pad - footerH - 5} width={panelW} height={5} fill="#F6B828" />
            {/* Bottom-right slanted yellow accent wedge */}
            <path
              d={`M${W - pad} ${H - pad} H${W - pad - 335} L${W - pad - 322} ${H - pad - 12} H${W - pad} Z`}
              fill="#F6B828"
            />
            {/* Outer navy panel keyline */}
            <rect
              x={pad}
              y={pad}
              width={panelW}
              height={panelH}
              fill="none"
              stroke="#0A2C56"
              strokeWidth={2.5}
            />
          </g>
        )}

        {/* Inner Body Frame + 4 Yellow/Gold Corner Brackets */}
        <rect x={fx} y={fy} width={fw} height={fh} fill="none" stroke={borderRule} strokeWidth={1.6} />
        <g fill="none" stroke={accentGold} strokeWidth={4.2} strokeLinecap="square">
          <path d={`M${fx} ${fy + bracketL} V${fy} H${fx + bracketL}`} />
          <path d={`M${fx + fw} ${fy + bracketL} V${fy} H${fx + fw - bracketL}`} />
          <path d={`M${fx} ${fy + fh - bracketL} V${fy + fh} H${fx + bracketL}`} />
          <path d={`M${fx + fw} ${fy + fh - bracketL} V${fy + fh} H${fx + fw - bracketL}`} />
        </g>
      </svg>

      {/* =====================================================================
          HEADER LOCKUP (Exact Mirror of ID Card & Certificate)
      ===================================================================== */}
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
              src={assets.emblemLight}
              alt="WE RISE VOICES"
              width={isSquare ? 64 : 74}
              height={isSquare ? 64 : 74}
              style={{ objectFit: "contain" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <div
              style={{
                fontWeight: 700,
                fontSize: `${isSquare ? 54 : 62}px`,
                color: "#FFFFFF",
                lineHeight: 0.92,
                letterSpacing: "1px",
              }}
            >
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
            <div
              style={{
                width: `${isSquare ? 186 : 214}px`,
                height: "5px",
                background: accentGold,
                marginTop: "7px",
              }}
            />
          </div>
        </div>

        {/* Initiative Subline */}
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
          <div style={{ width: "36px", height: "1.5px", background: accentGold }} />
          <span>AN INITIATIVE OF MBG DYNAMIC PRODUCTION LIMITED</span>
          <div style={{ width: "36px", height: "1.5px", background: accentGold }} />
        </div>
      </div>

      {/* =====================================================================
          BODY CONTENT: PILL + PORTRAIT MEDALLION + SEAL + NAME + ROLE + QR
      ===================================================================== */}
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
        {/* Top Category Pill (Distinct Navy+Gold for Alumni, Bright Yellow+Navy for Active) */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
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

          {isAlumni && payload.cohort && (
            <div
              style={{
                fontSize: "14px",
                fontWeight: 700,
                letterSpacing: "2.5px",
                color: deepGold,
                textTransform: "uppercase",
              }}
            >
              {payload.cohort}
            </div>
          )}
        </div>

        {/* Center Portrait Medallion + Official Scalloped Seal */}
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
          {/* Outer Gold Halo Ring */}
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
            {/* Inner Navy Ring */}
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
              {/* Inner Crisp White Ring + Portrait */}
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
                {photoData ? (
                  <img
                    src={photoData}
                    alt={payload.fullName}
                    width={portraitSize}
                    height={portraitSize}
                    style={{
                      width: `${portraitSize}px`,
                      height: `${portraitSize}px`,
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
                        fontFamily: "Cinzel",
                        fontWeight: 600,
                        fontSize: `${isSquare ? 88 : 112}px`,
                        color: accentGold,
                        lineHeight: 1,
                      }}
                    >
                      {initials}
                    </div>
                    <div
                      style={{
                        marginTop: "10px",
                        fontSize: "13px",
                        fontWeight: 700,
                        letterSpacing: "4px",
                        color: "#DCE6F2",
                      }}
                    >
                      WE RISE VOICES
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Overlapping Official Scalloped WE RISE VOICES Seal (lower-right of portrait) */}
          <div
            style={{
              position: "absolute",
              right: "-16px",
              bottom: "6px",
              width: `${isSquare ? 104 : 122}px`,
              height: `${isSquare ? 104 : 122}px`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width={isSquare ? 104 : 122}
              height={isSquare ? 104 : 122}
              viewBox="0 0 100 100"
              style={{ position: "absolute", top: 0, left: 0 }}
            >
              <polygon points={SEAL_POINTS} fill={accentGold} />
              <circle cx={50} cy={50} r={42} fill={primaryNavy} />
              <circle cx={50} cy={50} r={39.5} fill="none" stroke={accentGold} strokeWidth={1.2} />
              <circle cx={50} cy={50} r={28} fill={isClassic ? primaryNavy : "#FFFFFF"} stroke={accentGold} strokeWidth={1.2} />
            </svg>
            <img
              src={isClassic ? assets.emblemGold : assets.emblemLight}
              alt="Official Seal"
              width={isSquare ? 42 : 50}
              height={isSquare ? 42 : 50}
              style={{ position: "relative", objectFit: "contain" }}
            />
          </div>
        </div>

        {/* Recipient Name + Signature Gold Diamond Divider + Role + LGA + ID */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              fontFamily: "Cormorant Garamond",
              fontWeight: 600,
              fontStyle: "italic",
              fontSize: `${nameFontSize}px`,
              color: primaryNavy,
              lineHeight: 1.06,
              textAlign: "center",
              maxWidth: "880px",
            }}
          >
            {payload.fullName}
          </div>

          {/* Signature Certificate Gold Diamond Divider Rule */}
          <svg
            width={520}
            height={16}
            viewBox="0 0 520 16"
            style={{ marginTop: "10px", marginBottom: isSquare ? "10px" : "14px" }}
          >
            <rect x={0} y={6.5} width={242} height={3} rx={1.5} fill={accentGold} fillOpacity={0.85} />
            <rect x={278} y={6.5} width={242} height={3} rx={1.5} fill={accentGold} fillOpacity={0.85} />
            <path d="M260 1 L267 8 L260 15 L253 8 Z" fill={primaryNavy} />
            <path d="M260 4 L264 8 L260 12 L256 8 Z" fill={accentGold} />
          </svg>

          {/* Official Position / Designation */}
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
            {payload.position || "Youth Advocate"}
          </div>

          {/* Location + Credential ID Metadata Strip */}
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
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "999px",
                  background: accentGold,
                }}
              />
              <span>{payload.locationLabel}</span>
            </div>

            {payload.code && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  background: primaryNavy,
                  color: "#FFFFFF",
                  borderRadius: "999px",
                  padding: "7px 18px",
                  fontSize: "14px",
                  fontWeight: 700,
                  letterSpacing: "1.6px",
                }}
              >
                {payload.code}
              </div>
            )}
          </div>

          {/* Motto line */}
          <div
            style={{
              marginTop: isSquare ? "12px" : "18px",
              fontFamily: "Cormorant Garamond",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: isSquare ? "21px" : "24px",
              color: subtitleColor,
              textAlign: "center",
            }}
          >
            {payload.tagline?.trim() ||
              (isAlumni
                ? "“Once a Voice for Change, Always an Ambassador of Impact.”"
                : "“Amplify, Not Attack — Responsible Youth Advocacy for Positive Change.”")}
          </div>
        </div>
      </div>

      {/* Optional Scannable Verification QR Stamp (Bottom-Right inside Body Frame) */}
      {payload.showQr && qrDataUri && (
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
            src={qrDataUri}
            alt="Scan to Verify"
            width={isSquare ? 88 : 102}
            height={isSquare ? 88 : 102}
          />
          <div
            style={{
              marginTop: "4px",
              fontSize: "9px",
              fontWeight: 700,
              letterSpacing: "1.5px",
              color: primaryNavy,
            }}
          >
            SCAN TO VERIFY
          </div>
        </div>
      )}

      {/* =====================================================================
          FOOTER BAND (Exact Mirror of ID Card & Certificate)
      ===================================================================== */}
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
        {/* MBG Dynamic Productions White Logo Chip */}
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
            src={assets.mbgLogo}
            alt="MBG Dynamic Productions"
            height={isSquare ? 40 : 45}
            style={{ objectFit: "contain" }}
          />
        </div>

        {/* Center Brand & Tagline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontWeight: 700,
              fontSize: isSquare ? "20px" : "22px",
              letterSpacing: "4.5px",
              color: "#FFFFFF",
            }}
          >
            WE RISE VOICES
          </div>
          <div
            style={{
              marginTop: "4px",
              fontFamily: "Cormorant Garamond",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: isSquare ? "21px" : "23px",
              color: accentGold,
            }}
          >
            From Local Voice to Global Impact.
          </div>
        </div>

        {/* Right Verification Stamp */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontSize: "10.5px",
              fontWeight: 600,
              letterSpacing: "2.8px",
              color: "#9FB6CF",
            }}
          >
            OFFICIAL VERIFICATION
          </div>
          <div
            style={{
              marginTop: "4px",
              fontSize: "13px",
              fontWeight: 700,
              color: "#FFFFFF",
            }}
          >
            {payload.verificationEmail || payload.portalLabel}
          </div>
        </div>
      </div>
    </div>
  );

  const img = new ImageResponse(element, {
    width: W,
    height: H,
    fonts: assets.fonts,
  });
  const ab = await img.arrayBuffer();
  return new Uint8Array(ab);
}
