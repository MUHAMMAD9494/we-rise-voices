import { NextResponse } from "next/server";
import { requireApi } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { fail } from "@/lib/api";
import { LEADERSHIP_LABELS } from "@/lib/types";
import {
  renderAdvocatePostPng,
  toDisplayName,
  type PostFormat,
  type PostStyle,
} from "@/lib/post-card-image";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

function resolveBaseUrl(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured && !configured.includes("localhost")) {
    return configured.replace(/\/$/, "");
  }
  const url = new URL(req.url);
  const proto = req.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || url.host;
  return `${proto}://${host}`;
}

/**
 * Generates a high-resolution PNG social-media spotlight post for any advocate
 * styled in the exact WE RISE VOICES ID Card & Certificate template.
 */
export async function GET(req: Request) {
  const auth = await requireApi("advocates:read");
  if ("error" in auth) return fail(auth.error, auth.status);

  const url = new URL(req.url);
  const sp = url.searchParams;
  const advocateId = (sp.get("advocateId") || "").trim();
  const style: PostStyle = sp.get("style") === "classic" ? "classic" : "idcard";
  const format: PostFormat = sp.get("format") === "square" ? "square" : "portrait";
  const showQr = sp.get("qr") !== "0";
  const titleCase = sp.get("case") !== "raw";
  const download = sp.get("download") === "1";

  const db = await readDb();
  const adv = advocateId ? db.advocates.find((a) => a.id === advocateId) : db.advocates[0];
  if (!adv) return fail("Advocate not found.", 404);

  const baseUrl = resolveBaseUrl(req);
  const lga = db.lgas.find((l) => l.id === adv.lga_id);
  const locationLabel = `${lga?.name || adv.lga_id || adv.state}, ${adv.state}`;

  const rawName = sp.get("name")?.trim() || adv.full_name;
  const fullName = toDisplayName(rawName, titleCase);
  const code = sp.get("id")?.trim() || adv.code;
  const position = sp.get("position")?.trim() || adv.position;
  const headline = sp.get("headline") ?? "";
  const tagline = sp.get("tagline") ?? "";
  const verificationEmail =
    sp.get("email")?.trim() ||
    db.settings.contact.general_email ||
    "mbgtechnicalteam@gmail.com";

  const pngBytes = await renderAdvocatePostPng(
    {
      fullName,
      code,
      position,
      leadershipLabel: LEADERSHIP_LABELS[adv.leadership],
      locationLabel,
      status: adv.status,
      cohort: adv.cohort || "",
      photoUrl: adv.photo_url,
      profileUrl: `${baseUrl}/advocates/${adv.slug}?ref=qr&code=${encodeURIComponent(adv.code)}`,
      portalLabel: baseUrl.replace(/^https?:\/\//, ""),
      verificationEmail,
      style,
      format,
      showQr,
      headline,
      tagline,
    },
    baseUrl
  );

  const filename = `${code}-${slugify(adv.slug || fullName)}-${adv.status === "alumni" ? "alumni-" : ""}post-${format}.png`;
  const headers: Record<string, string> = {
    "Content-Type": "image/png",
    "Cache-Control": "private, no-store",
    "Netlify-CDN-Cache-Control": "no-store",
    "Netlify-Vary": "query",
  };
  if (download) {
    headers["Content-Disposition"] = `attachment; filename="${filename}"`;
  }

  return new NextResponse(Buffer.from(pngBytes), { status: 200, headers });
}
