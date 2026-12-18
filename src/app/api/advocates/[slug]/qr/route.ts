import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { readDb } from "@/lib/db/store";
import { isAdvocatePublic } from "@/lib/queries";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";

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

export async function GET(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const db = await readDb();
  const advocate = db.advocates.find((a) => a.slug === slug || a.id === slug);

  if (!advocate) {
    return NextResponse.json({ error: "Advocate not found." }, { status: 404 });
  }

  // Public visitors may only generate QR codes for publicly published advocates.
  // Signed-in administrators with advocate read access may also preview/generate QR codes.
  if (!isAdvocatePublic(advocate)) {
    const session = await getSession();
    if (!session || !can(session.role, "advocates:read")) {
      return NextResponse.json({ error: "Advocate profile is not public." }, { status: 404 });
    }
  }

  const url = new URL(req.url);
  const format = (url.searchParams.get("format") || "png").toLowerCase();
  const download = url.searchParams.get("download") === "1";
  const targetUrl = `${resolveBaseUrl(req)}/advocates/${advocate.slug}?ref=qr&code=${encodeURIComponent(advocate.code)}`;

  const filename = `we-rise-voices-${advocate.code.toLowerCase()}-${advocate.slug}`;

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
