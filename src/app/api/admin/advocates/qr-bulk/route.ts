import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { requireApi } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { isAdvocatePublic } from "@/lib/queries";
import { buildZip, type ZipEntry } from "@/lib/zip";
import { fail } from "@/lib/api";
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

function csvEscape(v: string): string {
  return `"${String(v).replace(/"/g, '""')}"`;
}

/**
 * Generates a print-ready ZIP archive containing QR codes for the Executive Director
 * and all advocates (plus a manifest.csv for the ID card printer).
 */
export async function GET(req: Request) {
  const auth = await requireApi("advocates:read");
  if ("error" in auth) return fail(auth.error, auth.status);

  const url = new URL(req.url);
  const format = (url.searchParams.get("format") || "svg").toLowerCase() === "png" ? "png" : "svg";
  const includeAll = url.searchParams.get("include") === "all";
  const baseUrl = resolveBaseUrl(req);

  const db = await readDb();
  const lgaById = new Map(db.lgas.map((l) => [l.id, l.name]));
  const advocates = includeAll ? db.advocates : db.advocates.filter(isAdvocatePublic);

  const encoder = new TextEncoder();
  const entries: ZipEntry[] = [];
  const manifestRows: string[] = [
    ["Code", "Full Name", "Role / Position", "Location", "Status", "Filename", "QR Target URL"].join(","),
  ];

  // 1. Include Executive Director QR Code (WRV-ED-0001)
  const ed = db.executive_director;
  const edUrl = `${baseUrl}/about/executive-director?ref=qr&code=WRV-ED-0001`;
  const edFilename = `WRV-ED-0001-${slugify(ed.full_name || "executive-director") || "executive-director"}.${format}`;
  if (format === "svg") {
    const svg = await QRCode.toString(edUrl, {
      type: "svg",
      errorCorrectionLevel: "Q",
      margin: 2,
      width: 512,
      color: { dark: "#024A86", light: "#FFFFFF" },
    });
    entries.push({ name: edFilename, data: encoder.encode(svg) });
  } else {
    const png = await QRCode.toBuffer(edUrl, {
      type: "png",
      errorCorrectionLevel: "Q",
      margin: 2,
      width: 640,
      color: { dark: "#024A86", light: "#FFFFFF" },
    });
    entries.push({ name: edFilename, data: new Uint8Array(png) });
  }
  manifestRows.push(
    [
      csvEscape("WRV-ED-0001"),
      csvEscape(ed.full_name),
      csvEscape(ed.designation),
      csvEscape("WE RISE VOICES · Executive Leadership"),
      csvEscape("active"),
      csvEscape(edFilename),
      csvEscape(edUrl),
    ].join(",")
  );

  // 2. Include every selected Advocate QR Code
  for (const adv of advocates) {
    const targetUrl = `${baseUrl}/advocates/${adv.slug}?ref=qr&code=${encodeURIComponent(adv.code)}`;
    const filename = `${adv.code}-${adv.slug}.${format}`;
    if (format === "svg") {
      const svg = await QRCode.toString(targetUrl, {
        type: "svg",
        errorCorrectionLevel: "Q",
        margin: 2,
        width: 512,
        color: { dark: "#024A86", light: "#FFFFFF" },
      });
      entries.push({ name: filename, data: encoder.encode(svg) });
    } else {
      const png = await QRCode.toBuffer(targetUrl, {
        type: "png",
        errorCorrectionLevel: "Q",
        margin: 2,
        width: 640,
        color: { dark: "#024A86", light: "#FFFFFF" },
      });
      entries.push({ name: filename, data: new Uint8Array(png) });
    }
    const loc = `${lgaById.get(adv.lga_id) || adv.lga_id || adv.state}, ${adv.state}`;
    manifestRows.push(
      [
        csvEscape(adv.code),
        csvEscape(adv.full_name),
        csvEscape(adv.position),
        csvEscape(loc),
        csvEscape(adv.status),
        csvEscape(filename),
        csvEscape(targetUrl),
      ].join(",")
    );
  }

  entries.push({
    name: "manifest.csv",
    data: encoder.encode(manifestRows.join("\r\n") + "\r\n"),
  });

  const zipBytes = buildZip(entries);
  const stamp = new Date().toISOString().slice(0, 10);
  const zipName = `we-rise-voices-qr-codes-${format}-${stamp}.zip`;

  return new NextResponse(Buffer.from(zipBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${zipName}"`,
      "Cache-Control": "private, no-store",
      "Netlify-CDN-Cache-Control": "no-store",
    },
  });
}
