import React from "react";
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { CertificatePrintShell } from "@/components/admin/CertificatePrintShell";
import type { CertificateData, CertificateStyle } from "@/components/admin/CertificateSheet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Official Advocate Certificate — Print / Save PDF",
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
  const cleaned = (raw || "").replace(/^\[+/, "").replace(/^Executive Director\s+/i, "").trim();
  return cleaned;
}

export default async function AdminCertificatePrintPage({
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

  const style: CertificateStyle = pick("style") === "classic" ? "classic" : "idcard";
  const showQr = pick("qr") === "1";
  const autoPrint = pick("autoprint") === "1";

  const recipientName = sp.name !== undefined ? pick("name") : adv?.full_name ?? "";
  const certificateId = sp.id !== undefined ? pick("id") : adv?.code ?? "";
  const issueDate = sp.date !== undefined ? pick("date") : adv ? todayDisplay() : "";
  const executiveDirector =
    sp.ed !== undefined ? pick("ed") : cleanEdName(db.executive_director?.full_name || "");
  const programmeCoordinator = sp.pc !== undefined ? pick("pc") : "";
  const verificationEmail =
    sp.email !== undefined
      ? pick("email")
      : db.settings.contact.general_email || "mbgtechnicalteam@gmail.com";

  const item: CertificateData = {
    recipientName,
    certificateId,
    issueDate,
    executiveDirector,
    programmeCoordinator,
    verificationEmail,
    qrImageUrl: adv ? `/api/advocates/${adv.slug}/qr?format=svg` : null,
  };

  return (
    <CertificatePrintShell
      items={[item]}
      initialStyle={style}
      initialShowQr={showQr}
      autoPrint={autoPrint}
    />
  );
}
