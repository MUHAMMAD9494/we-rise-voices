import React from "react";
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { LetterPrintShell } from "@/components/admin/LetterPrintShell";
import type { LetterData } from "@/components/admin/LetterSheet";
import { LEADERSHIP_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Official Verification Letter — Print / Save PDF",
  robots: { index: false, follow: false },
};

function todayDisplay(): string {
  return new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function cleanEdName(raw: string): string {
  return (raw || "").replace(/^\[+/, "").replace(/^Executive Director\s+/i, "").trim();
}

export default async function AdminLetterPrintPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("advocates:read");
  const sp = await searchParams;
  const pick = (k: string): string => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] ?? "" : v ?? "";
  };

  const db = await readDb();
  const advocateId = pick("advocateId").trim();
  const adv = advocateId ? db.advocates.find((a) => a.id === advocateId) : null;

  const showQr = sp.qr !== undefined ? pick("qr") !== "0" : true;
  const autoPrint = pick("autoprint") === "1";

  const lga = adv ? db.lgas.find((l) => l.id === adv.lga_id) : null;
  const defaultLocation = adv
    ? `${lga?.name || adv.lga_id || adv.state}, ${adv.state}`
    : "Borno State, Nigeria";

  const recipientName = sp.name !== undefined ? pick("name") : adv?.full_name ?? "";
  const certificateId = sp.id !== undefined ? pick("id") : adv?.code ?? "";
  const issueDate = sp.date !== undefined ? pick("date") : todayDisplay();
  const year = new Date().getFullYear();
  const refNumber =
    sp.ref !== undefined
      ? pick("ref")
      : `WRV/VER/${year}/${certificateId || "0001"}`;

  const siteBase =
    process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
      ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")
      : "https://we-rise-voices.wrv-ng.workers.dev";

  const item: LetterData = {
    recipientName,
    certificateId,
    position: sp.position !== undefined ? pick("position") : adv?.position ?? "Youth Advocate",
    leadershipLabel: adv ? LEADERSHIP_LABELS[adv.leadership] : "Advocate",
    locationLabel: sp.location !== undefined ? pick("location") : defaultLocation,
    statusLabel: adv
      ? adv.status === "active"
        ? "Active"
        : adv.status === "alumni"
        ? "Alumni"
        : "Inactive"
      : "Active",
    interests: adv?.interests ?? [],
    joinedOn: adv?.joined_on
      ? formatDate(adv.joined_on, { month: "long", year: "numeric" })
      : "Verified Official Register",
    issueDate,
    refNumber,
    salutation: sp.salutation !== undefined ? pick("salutation") : "TO WHOM IT MAY CONCERN,",
    customNote: sp.note !== undefined ? pick("note") : "",
    executiveDirector:
      sp.ed !== undefined ? pick("ed") : cleanEdName(db.executive_director?.full_name || ""),
    programmeCoordinator: sp.pc !== undefined ? pick("pc") : "",
    verificationEmail:
      sp.email !== undefined
        ? pick("email")
        : db.settings.contact.general_email || "mbgtechnicalteam@gmail.com",
    portalUrl: `${siteBase}/verify`,
    qrImageUrl: adv ? `/api/advocates/${adv.slug}/qr?format=svg` : null,
  };

  return <LetterPrintShell item={item} initialShowQr={showQr} autoPrint={autoPrint} />;
}
