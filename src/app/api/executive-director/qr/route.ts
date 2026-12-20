import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { readDb } from "@/lib/db/store";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

const ED_VERIFICATION_CODE = "WRV-ED-0001";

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

export async function GET(req: Request) {
  const db = await readDb();
  const ed = db.executive_director;

  const url = new URL(req.url);
  const format = (url.searchParams.get("format") || "png").toLowerCase();
  const download = url.searchParams.get("download") === "1";

  const targetUrl = `${resolveBaseUrl(req)}/about/executive-director?ref=qr&code=${encodeURIComponent(ED_VERIFICATION_CODE)}`;
  const namePart = slugify(ed.full_name || "executive-director") || "executive-director";
  const filename = `we-rise-voices-ed-${namePart}`;

  if (format === "svg") {
    const svg = await QRCode.toString(targetUrl, {
      type: "svg",
      errorCorrectionLevel: "Q",
      margin: 2,
      width: 512,
      color: { dark: "#024A86", light: "#FFFFFF" },
    });
    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "private, no-store",
        "Netlify-CDN-Cache-Control": "no-store",
        ...(download ? { "Content-Disposition": `attachment; filename="${filename}.svg"` } : {}),
      },
    });
  }

  const png = await QRCode.toBuffer(targetUrl, {
    type: "png",
    errorCorrectionLevel: "Q",
    margin: 2,
    width: 640,
    color: { dark: "#024A86", light: "#FFFFFF" },
  });

  return new NextResponse(new Uint8Array(png), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "private, no-store",
      "Netlify-CDN-Cache-Control": "no-store",
      ...(download ? { "Content-Disposition": `attachment; filename="${filename}.png"` } : {}),
    },
  });
}
