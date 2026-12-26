"use client";

import { buildZip, type ZipEntry } from "./zip";
import type { PostFormat, PostStyle } from "@/components/admin/AdvocatePostSheet";

export interface BulkPostAdvocateItem {
  id: string;
  slug: string;
  code: string;
  fullName: string;
  position: string;
  locationLabel: string;
  status: "active" | "alumni" | "inactive";
  cohort?: string;
}

function slugSafe(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function captionFor(item: BulkPostAdvocateItem, profileUrl: string): string {
  if (item.status === "alumni") {
    return [
      `Honouring Our Alumni Network — ${item.fullName}`,
      ``,
      `Former ${item.position} representing ${item.locationLabel}${item.cohort ? ` (${item.cohort})` : ""}.`,
      `Credential ID: ${item.code}`,
      ``,
      `We celebrate the lasting impact of our WE RISE VOICES Alumni Fellows who continue advancing responsible youth leadership and community progress.`,
      ``,
      `Verify profile: ${profileUrl}`,
      `#WeRiseVoices #AlumniNetwork #FromLocalVoicesToGlobalImpact #AmplifyNotAttack #BornoYouth #MBGDynamic`,
    ].join("\n");
  }
  return [
    `Meet Our Advocate — ${item.fullName}`,
    ``,
    `Serving as ${item.position} representing ${item.locationLabel} with WE RISE VOICES.`,
    `Official Credential ID: ${item.code}`,
    ``,
    `Together, we amplify local voices, promote human dignity, and drive positive social change — "Amplify, Not Attack."`,
    ``,
    `View official verified profile: ${profileUrl}`,
    `#WeRiseVoices #MeetOurAdvocates #FromLocalVoicesToGlobalImpact #AmplifyNotAttack #BornoYouth #MBGDynamic`,
  ].join("\n");
}

/**
 * Fetches each advocate's 1080px spotlight PNG in parallel batches (concurrency 4)
 * and packs all PNGs + ready-to-post captions.txt into a single client-side ZIP.
 * Scales effortlessly to 14, 50, or 200+ advocates without ever hitting serverless timeouts.
 */
export async function downloadBulkPostsZip(opts: {
  items: BulkPostAdvocateItem[];
  groupLabel: string;
  style: PostStyle;
  format: PostFormat;
  showQr: boolean;
  titleCase: boolean;
  headline?: string;
  tagline?: string;
  verificationEmail?: string;
  siteOrigin: string;
  onProgress?: (completed: number, total: number) => void;
}): Promise<{ count: number; failed: string[] }> {
  const {
    items,
    groupLabel,
    style,
    format,
    showQr,
    titleCase,
    headline = "",
    tagline = "",
    verificationEmail = "",
    siteOrigin,
    onProgress,
  } = opts;

  const entries: ZipEntry[] = [];
  const failed: string[] = [];
  const captionBlocks: string[] = [
    `WE RISE VOICES — Official Advocate Spotlight Social Media Captions`,
    `Generated: ${new Date().toUTCString()}`,
    `Total Posts: ${items.length} (${style === "classic" ? "Classic Gold Edition" : "ID Card & Certificate Edition"} · ${format === "square" ? "1080×1080 Square" : "1080×1350 Portrait 4:5"})`,
    `====================================================================`,
    ``,
  ];

  let completed = 0;
  onProgress?.(0, items.length);

  const CONCURRENCY = 4;
  for (let start = 0; start < items.length; start += CONCURRENCY) {
    const slice = items.slice(start, start + CONCURRENCY);
    const results = await Promise.all(
      slice.map(async (item, offset) => {
        const idx = start + offset;
        const qs = new URLSearchParams();
        qs.set("advocateId", item.id);
        qs.set("style", style);
        qs.set("format", format);
        qs.set("qr", showQr ? "1" : "0");
        qs.set("case", titleCase ? "title" : "raw");
        if (headline.trim()) qs.set("headline", headline.trim());
        if (tagline.trim()) qs.set("tagline", tagline.trim());
        if (verificationEmail.trim()) qs.set("email", verificationEmail.trim());

        const res = await fetch(`/api/admin/advocates/post-card?${qs.toString()}`, {
          cache: "no-store",
        });
        completed += 1;
        onProgress?.(completed, items.length);

        if (!res.ok) {
          return { ok: false as const, item, idx };
        }
        const buf = new Uint8Array(await res.arrayBuffer());
        return { ok: true as const, item, idx, buf };
      })
    );

    for (const r of results) {
      if (!r.ok) {
        failed.push(`${r.item.code} (${r.item.fullName})`);
        continue;
      }
      const num = String(r.idx + 1).padStart(2, "0");
      const folder = r.item.status === "alumni" ? "alumni" : "active-advocates";
      const fileName = `${folder}/${num}-${r.item.code}-${slugSafe(r.item.slug || r.item.fullName)}.png`;
      entries.push({ name: fileName, data: r.buf });

      const profileUrl = `${siteOrigin}/advocates/${r.item.slug}?ref=qr&code=${encodeURIComponent(r.item.code)}`;
      captionBlocks.push(
        `[${num}] ${r.item.fullName} (${r.item.code}) — File: ${fileName}`,
        `--------------------------------------------------------------------`,
        captionFor(r.item, profileUrl),
        ``,
        ``
      );
    }
  }

  if (entries.length === 0) {
    throw new Error("No post images could be generated. Please refresh and try again.");
  }

  const encoder = new TextEncoder();
  entries.push({
    name: "captions.txt",
    data: encoder.encode(captionBlocks.join("\r\n")),
  });

  const zipBytes = buildZip(entries);
  const blob = new Blob([zipBytes as unknown as BlobPart], { type: "application/zip" });
  const blobUrl = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = `we-rise-voices-advocate-posts-${groupLabel}-${style}-${format}-${stamp}.zip`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);

  return { count: entries.length - 1, failed };
}
