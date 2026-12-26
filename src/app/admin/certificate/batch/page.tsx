import React from "react";
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { isAdvocatePublic } from "@/lib/queries";
import { CertificatePrintShell } from "@/components/admin/CertificatePrintShell";
import type { CertificateData, CertificateStyle } from "@/components/admin/CertificateSheet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Batch Advocate Certificates — Print All Published Advocates",
  robots: { index: false, follow: false },
};

function todayDisplay(): string {
  return new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function toTitleCase(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ""))
    .join(" ");
}

function cleanEdName(raw: string): string {
  return (raw || "").replace(/^\[+/, "").replace(/^Executive Director\s+/i, "").trim();
}

export default async function AdminCertificateBatchPage({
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
  const style: CertificateStyle = pick("style") === "classic" ? "classic" : "idcard";
  const showQr = pick("qr") === "1";
  const autoPrint = pick("autoprint") === "1";
  const includeAll = pick("include") === "all";
  const group = pick("group").toLowerCase(); // active | alumni | all
  const titleCase = pick("case") !== "raw";

  const issueDate = sp.date !== undefined ? pick("date") : todayDisplay();
  const executiveDirector =
    sp.ed !== undefined ? pick("ed") : cleanEdName(db.executive_director?.full_name || "");
  const programmeCoordinator = sp.pc !== undefined ? pick("pc") : "";
  const verificationEmail =
    sp.email !== undefined
      ? pick("email")
      : db.settings.contact.general_email || "mbgtechnicalteam@gmail.com";

  let selected = includeAll ? db.advocates : db.advocates.filter(isAdvocatePublic);
  if (group === "active") selected = selected.filter((a) => a.status === "active");
  else if (group === "alumni") selected = selected.filter((a) => a.status === "alumni");
  const items: CertificateData[] = selected.map((adv) => ({
    recipientName: titleCase ? toTitleCase(adv.full_name) : adv.full_name,
    certificateId: adv.code,
    issueDate,
    executiveDirector,
    programmeCoordinator,
    verificationEmail,
    qrImageUrl: `/api/advocates/${adv.slug}/qr?format=svg`,
  }));

  return (
    <CertificatePrintShell
      items={
        items.length > 0
          ? items
          : [
              {
                recipientName: "",
                certificateId: "",
                issueDate,
                executiveDirector,
                programmeCoordinator,
                verificationEmail,
                qrImageUrl: null,
              },
            ]
      }
      initialStyle={style}
      initialShowQr={showQr}
      autoPrint={autoPrint}
      isBatch
    />
  );
}
