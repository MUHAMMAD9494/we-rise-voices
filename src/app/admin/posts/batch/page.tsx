import React from "react";
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { isAdvocatePublic } from "@/lib/queries";
import { PostsBatchShell } from "@/components/admin/PostsBatchShell";
import type { AdvocatePostData, PostFormat, PostStyle } from "@/components/admin/AdvocatePostSheet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Advocate Spotlight Posts — Social Media Gallery",
  robots: { index: false, follow: false },
};

function toTitleCase(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ""))
    .join(" ");
}

export default async function AdminPostsBatchPage({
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
  const lgaById = new Map(db.lgas.map((l) => [l.id, l.name]));
  const style: PostStyle = pick("style") === "classic" ? "classic" : "idcard";
  const format: PostFormat = pick("format") === "square" ? "square" : "portrait";
  const showQr = pick("qr") !== "0";
  const titleCase = pick("case") !== "raw";
  const rawGroup = pick("group").toLowerCase();
  const initialGroup =
    rawGroup === "active" || rawGroup === "alumni" || rawGroup === "all"
      ? rawGroup
      : "published";

  const verificationEmail =
    sp.email !== undefined
      ? pick("email")
      : db.settings.contact.general_email || "mbgtechnicalteam@gmail.com";

  const siteOrigin =
    process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
      ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")
      : "https://we-rise-voices.wrv-ng.workers.dev";

  const sourceList = initialGroup === "all" ? db.advocates : db.advocates.filter(isAdvocatePublic);
  const items: AdvocatePostData[] = sourceList.map((adv) => ({
    id: adv.id,
    slug: adv.slug,
    fullName: titleCase ? toTitleCase(adv.full_name) : adv.full_name,
    code: adv.code,
    position: adv.position,
    locationLabel: `${lgaById.get(adv.lga_id) || adv.lga_id || adv.state}, ${adv.state}`,
    status: adv.status,
    cohort: adv.cohort || "",
    photoUrl: adv.photo_url,
    qrImageUrl: `/api/advocates/${adv.slug}/qr?format=svg`,
    verificationEmail,
  }));

  return (
    <PostsBatchShell
      items={items}
      initialStyle={style}
      initialFormat={format}
      initialShowQr={showQr}
      initialGroup={initialGroup}
      siteOrigin={siteOrigin}
    />
  );
}
