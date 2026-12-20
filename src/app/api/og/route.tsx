import React from "react";
import { ImageResponse } from "next/og";
import { readDb } from "@/lib/db/store";
import { isAdvocatePublic } from "@/lib/queries";
import { EVENT_STATUS_LABELS, LEADERSHIP_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function fetchImageDataUri(url: string | null | undefined, origin: string): Promise<string | null> {
  if (!url) return null;
  const target = url.startsWith("http") ? url : `${origin}${url.startsWith("/") ? url : `/${url}`}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(target, { signal: controller.signal });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    if (!ct.startsWith("image/") || ct.includes("svg")) return null;
    const arr = new Uint8Array(await res.arrayBuffer());
    if (arr.byteLength === 0 || arr.byteLength > 3 * 1024 * 1024) return null;
    return `data:${ct.split(";")[0]};base64,${Buffer.from(arr).toString("base64")}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function initialsOf(name: string): string {
  return name
    .replace(/[^A-Za-z\s]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "WRV";
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const type = (url.searchParams.get("type") || "home").toLowerCase();
  const slug = (url.searchParams.get("slug") || "").trim();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
      ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")
      : `${url.protocol}//${url.host}`;

  let badge = "WE RISE VOICES · BORNO STATE, NIGERIA";
  let title = "From Local Voices to Global Impact";
  let subtitle = "Youth-led responsible advocacy, storytelling, and community engagement across all 27 LGAs of Borno State.";
  let metaLine = "Amplify, Not Attack · MBG Dynamic Production Limited";
  let codePill = "";
  let photoUrl: string | null = null;
  let isPortrait = false;
  let fallbackInitials = "WRV";

  try {
    const db = await readDb();
    if (type === "advocate" && slug) {
      const adv = db.advocates.find((a) => a.slug === slug);
      if (adv && isAdvocatePublic(adv)) {
        const lga = db.lgas.find((l) => l.id === adv.lga_id);
        badge = `${LEADERSHIP_LABELS[adv.leadership].toUpperCase()} · OFFICIALLY VERIFIED`;
        title = adv.full_name;
        subtitle = adv.position;
        metaLine = `${lga?.name || adv.lga_id || adv.state}, ${adv.state} · WE RISE VOICES`;
        codePill = adv.code;
        photoUrl = adv.photo_public ? adv.photo_url : null;
        isPortrait = true;
        fallbackInitials = initialsOf(adv.full_name);
      }
    } else if (type === "ed") {
      const ed = db.executive_director;
      badge = "EXECUTIVE LEADERSHIP · OFFICIALLY VERIFIED";
      title = ed.full_name.replace(/^\[+/, "");
      subtitle = ed.designation;
      metaLine = "A Personal Welcome from Our Executive Director · WE RISE VOICES";
      codePill = "WRV-ED-0001";
      photoUrl = ed.photo_url;
      isPortrait = true;
      fallbackInitials = initialsOf(title);
    } else if (type === "event" && slug) {
      const ev = (db.events ?? []).find((e) => e.slug === slug && e.is_published);
      if (ev) {
        const lga = ev.lga_id ? db.lgas.find((l) => l.id === ev.lga_id) : null;
        badge = `${ev.category.toUpperCase()} · ${EVENT_STATUS_LABELS[ev.status].toUpperCase()}`;
        title = ev.title;
        subtitle = ev.summary.slice(0, 150);
        metaLine = `${formatDate(ev.start_date)} · ${ev.location_label}${lga ? ` (${lga.name})` : ""}`;
        codePill = "COMMUNITY EVENT";
        photoUrl = ev.cover_image;
      }
    } else if (type === "programme" && slug) {
      const prg = db.programmes.find((p) => p.slug === slug && p.is_published);
      if (prg) {
        badge = "ADVOCACY PROGRAMME · WE RISE VOICES";
        title = prg.name;
        subtitle = (prg.tagline || prg.description).slice(0, 150);
        metaLine = `Borno State Youth Advocacy · ${db.settings.parent_org.name}`;
        codePill = prg.status.toUpperCase();
        photoUrl = prg.cover_image;
      }
    } else {
      title = `${db.settings.hero.headline} ${db.settings.hero.headline_accent}`.trim();
      subtitle = db.settings.hero.description.slice(0, 165);
      photoUrl = db.settings.hero.background_image || null;
      codePill = "27 BORNO LGAs";
    }
  } catch {
    // Render clean branded fallback even if DB read temporarily fails
  }

  const embeddedPhoto = await fetchImageDataUri(photoUrl, origin);

  const response = new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "52px 60px",
          background: "linear-gradient(135deg, #021E3A 0%, #024A86 52%, #0B6B74 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Accent Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(251, 191, 36, 0.55)",
              borderRadius: "999px",
              padding: "10px 22px",
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "1.6px",
              color: "#FCD34D",
            }}
          >
            <span>{badge}</span>
          </div>

          {codePill ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#F59E0B",
                color: "#021E3A",
                borderRadius: "999px",
                padding: "10px 22px",
                fontSize: "19px",
                fontWeight: 800,
                letterSpacing: "1px",
              }}
            >
              <span>{codePill}</span>
            </div>
          ) : null}
        </div>

        {/* Center Content Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "44px",
            width: "100%",
            marginTop: "12px",
            marginBottom: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              gap: "18px",
            }}
          >
            <div
              style={{
                fontSize: title.length > 42 ? "46px" : "58px",
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: "-1px",
                color: "#FFFFFF",
                display: "flex",
              }}
            >
              {title}
            </div>
            <div
              style={{
                fontSize: "26px",
                fontWeight: 500,
                lineHeight: 1.38,
                color: "#CCFBF1",
                display: "flex",
              }}
            >
              {subtitle}
            </div>
          </div>

          {/* Right Media / Portrait Frame */}
          <div
            style={{
              width: isPortrait ? "290px" : "340px",
              height: isPortrait ? "330px" : "290px",
              borderRadius: "32px",
              overflow: "hidden",
              border: "4px solid rgba(251, 191, 36, 0.72)",
              background: "rgba(2, 30, 58, 0.75)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {embeddedPhoto ? (
              <img
                src={embeddedPhoto}
                alt={title}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    fontSize: "76px",
                    fontWeight: 800,
                    color: "#FCD34D",
                    display: "flex",
                  }}
                >
                  {fallbackInitials}
                </div>
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: 700,
                    letterSpacing: "2px",
                    color: "#99F6E4",
                    display: "flex",
                  }}
                >
                  WE RISE VOICES
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Institutional Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.22)",
            paddingTop: "20px",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ fontSize: "22px", fontWeight: 800, color: "#FFFFFF", display: "flex" }}>
              WE RISE VOICES
            </div>
            <div style={{ fontSize: "17px", color: "#BAE6FD", display: "flex" }}>
              {metaLine}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "18px",
              fontWeight: 700,
              color: "#FCD34D",
            }}
          >
            <span>we-rise-voices.wrv-ng.workers.dev</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=60",
        "Netlify-CDN-Cache-Control": "no-store",
        "Netlify-Vary": "query",
      },
    }
  );

  return response;
}
