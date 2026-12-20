import { NextResponse } from "next/server";
import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { buildAdvocateCertificatePdf, buildAdvocateVerificationLetterPdf } from "@/lib/pdf";
import { fail } from "@/lib/api";
import { LEADERSHIP_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/utils";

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

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("advocates:read");
  if ("error" in auth) return fail(auth.error, auth.status);

  const { id } = await ctx.params;
  const url = new URL(req.url);
  const docType = (url.searchParams.get("type") || "certificate").toLowerCase() === "letter" ? "letter" : "certificate";

  const db = await readDb();
  const adv = db.advocates.find((a) => a.id === id);
  if (!adv) return fail("Advocate not found.", 404);

  const baseUrl = resolveBaseUrl(req);
  const lga = db.lgas.find((l) => l.id === adv.lga_id);
  const locationLabel = `${lga?.name || adv.lga_id || adv.state}, ${adv.state}`;
  const statusLabel =
    adv.status === "active" ? "Active" : adv.status === "alumni" ? "Alumni" : "Inactive";
  const issuedDate = formatDate(new Date().toISOString());

  const payload = {
    fullName: adv.full_name,
    code: adv.code,
    position: adv.position,
    leadershipLabel: LEADERSHIP_LABELS[adv.leadership],
    locationLabel,
    statusLabel,
    interests: adv.interests,
    joinedOn: adv.joined_on ? formatDate(adv.joined_on, { month: "long", year: "numeric" }) : null,
    executiveDirectorName: db.executive_director.full_name,
    executiveDirectorTitle: db.executive_director.designation,
    parentOrgName: db.settings.parent_org.name,
    contactEmail: db.settings.contact.general_email || "",
    contactLocation: db.settings.contact.location || "Borno State, Nigeria",
    verifyUrl: `${baseUrl}/advocates/${adv.slug}?ref=qr&code=${encodeURIComponent(adv.code)}`,
    portalUrl: `${baseUrl}/verify`,
    issuedDate,
  };

  const pdfBytes =
    docType === "letter"
      ? buildAdvocateVerificationLetterPdf(payload)
      : buildAdvocateCertificatePdf(payload);

  // Record institutional document generation in audit log
  await mutateDb((draft) => {
    audit(draft, auth.session, {
      action: "GENERATE_PDF",
      entity: "advocate",
      entity_id: adv.id,
      summary: `Generated official ${docType === "letter" ? "Verification Letter" : "Certificate"} PDF for ${adv.full_name} (${adv.code}).`,
    });
  }).catch(() => undefined);

  const filename =
    docType === "letter"
      ? `${adv.code}-${adv.slug}-verification-letter.pdf`
      : `${adv.code}-${adv.slug}-certificate.pdf`;

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "Netlify-CDN-Cache-Control": "no-store",
    },
  });
}
