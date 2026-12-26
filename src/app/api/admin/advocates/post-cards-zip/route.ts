import { NextResponse } from "next/server";
import { requireApi } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { isAdvocatePublic } from "@/lib/queries";
import { buildZip, type ZipEntry } from "@/lib/zip";
import { fail } from "@/lib/api";
import { LEADERSHIP_LABELS } from "@/lib/types";
import {
  buildSocialCaption,
  fetchPhotoDataUri,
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
 * Generates a single downloadable ZIP containing ready-to-post high-resolution PNG
 * spotlight graphics for every selected advocate (plus ready-made social captions.txt).
 */
export async function GET(req: Request) {
  const auth = await requireApi("advocates:read");
  if ("error" in auth) return fail(auth.error, auth.status);

  const url = new URL(req.url);
  const sp = url.searchParams;
  const style: PostStyle = sp.get("style") === "classic" ? "classic" : "idcard";
  const format: PostFormat = sp.get("format") === "square" ? "square" : "portrait";
  const showQr = sp.get("qr") !== "0";
  const titleCase = sp.get("case") !== "raw";
  const group = (sp.get("group") || "published").toLowerCase(); // published | active | alumni | all
  const customHeadline = sp.get("headline") ?? "";
  const customTagline = sp.get("tagline") ?? "";

  const db = await readDb();
  const baseUrl = resolveBaseUrl(req);
  const lgaById = new Map(db.lgas.map((l) => [l.id, l.name]));
  const verificationEmail =
    sp.get("email")?.trim() ||
    db.settings.contact.general_email ||
    "mbgtechnicalteam@gmail.com";

  let list = db.advocates.filter(isAdvocatePublic);
  if (group === "all") list = db.advocates;
  else if (group === "active") list = list.filter((a) => a.status === "active");
  else if (group === "alumni") list = list.filter((a) => a.status === "alumni");

  if (list.length === 0) {
    return fail("No advocates match the selected group for bulk post export.", 404);
  }

  // Prefetch all advocate portrait photos concurrently to keep total ZIP generation super fast
  const preloadedPhotos = await Promise.all(
    list.map((adv) => fetchPhotoDataUri(adv.photo_url, baseUrl))
  );

  const entries: ZipEntry[] = [];
  const captionBlocks: string[] = [
    `WE RISE VOICES — Official Advocate Spotlight Social Media Captions`,
    `Generated: ${new Date().toUTCString()}`,
    `Total Posts: ${list.length} (${style === "classic" ? "Classic Gold Edition" : "ID Card & Certificate Edition"} · ${format === "square" ? "1080×1080 Square" : "1080×1350 Portrait 4:5"})`,
    `====================================================================`,
    ``,
  ];

  // Render PNGs in clean batches of 4 for speed without memory spikes
  const BATCH_SIZE = 4;
  for (let start = 0; start < list.length; start += BATCH_SIZE) {
    const slice = list.slice(start, start + BATCH_SIZE);
    const rendered = await Promise.all(
      slice.map(async (adv, offset) => {
        const idx = start + offset;
        const fullName = toDisplayName(adv.full_name, titleCase);
        const locationLabel = `${lgaById.get(adv.lga_id) || adv.lga_id || adv.state}, ${adv.state}`;
        const profileUrl = `${baseUrl}/advocates/${adv.slug}?ref=qr&code=${encodeURIComponent(adv.code)}`;
        const png = await renderAdvocatePostPng(
          {
            fullName,
            code: adv.code,
            position: adv.position,
            leadershipLabel: LEADERSHIP_LABELS[adv.leadership],
            locationLabel,
            status: adv.status,
            cohort: adv.cohort || "",
            photoUrl: adv.photo_url,
            profileUrl,
            portalLabel: baseUrl.replace(/^https?:\/\//, ""),
            verificationEmail,
            style,
            format,
            showQr,
            headline: customHeadline,
            tagline: customTagline,
          },
          baseUrl,
          preloadedPhotos[idx]
        );
        const num = String(idx + 1).padStart(2, "0");
        const folder = adv.status === "alumni" ? "alumni" : "active-advocates";
        const fileName = `${folder}/${num}-${adv.code}-${slugify(adv.slug || fullName)}.png`;
        const caption = buildSocialCaption({
          fullName,
          position: adv.position,
          locationLabel,
          code: adv.code,
          status: adv.status,
          cohort: adv.cohort || "",
          profileUrl,
        });
        return { fileName, png, caption, num, fullName, code: adv.code };
      })
    );

    for (const item of rendered) {
      entries.push({ name: item.fileName, data: item.png });
      captionBlocks.push(
        `[${item.num}] ${item.fullName} (${item.code}) — File: ${item.fileName}`,
        `--------------------------------------------------------------------`,
        item.caption,
        ``,
        ``
      );
    }
  }

  const encoder = new TextEncoder();
  entries.push({
    name: "captions.txt",
    data: encoder.encode(captionBlocks.join("\r\n")),
  });

  const zipBytes = buildZip(entries);
  const stamp = new Date().toISOString().slice(0, 10);
  const zipName = `we-rise-voices-advocate-posts-${group}-${style}-${format}-${stamp}.zip`;

  return new NextResponse(Buffer.from(zipBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${zipName}"`,
      "Cache-Control": "private, no-store",
      "Netlify-CDN-Cache-Control": "no-store",
      "Netlify-Vary": "query",
    },
  });
}
