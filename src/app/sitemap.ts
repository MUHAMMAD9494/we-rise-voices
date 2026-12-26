import type { MetadataRoute } from "next";
import { readDb } from "@/lib/db/store";
import { isAdvocatePublic } from "@/lib/queries";
import { siteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = await readDb();
  const now = new Date();

  const staticRoutes = [
    "",
    "/about",
    "/about/executive-director",
    "/presence",
    "/advocates",
    "/alumni",
    "/join",
    "/verify",
    "/programmes",
    "/events",
    "/media",
    "/resources",
    "/partners",
    "/support",
    "/contact",
    "/legal/privacy",
    "/legal/safeguarding",
    "/legal/terms",
  ].map((p) => ({
    url: siteUrl(p || "/"),
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1.0 : 0.8,
  }));

  const stateRoutes = db.states.map((s) => ({
    url: siteUrl(`/presence/state/${s.id}`),
    lastModified: new Date(s.updated_at),
    changeFrequency: "weekly" as const,
    priority: s.id === "borno" ? 0.8 : 0.6,
  }));

  const lgaRoutes = db.lgas.map((l) => ({
    url: siteUrl(`/presence/${l.id}`),
    lastModified: new Date(l.updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const advocateRoutes = db.advocates.filter(isAdvocatePublic).map((a) => ({
    url: siteUrl(`/advocates/${a.slug}`),
    lastModified: new Date(a.updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const programmeRoutes = db.programmes
    .filter((p) => p.is_published)
    .map((p) => ({
      url: siteUrl(`/programmes/${p.slug}`),
      lastModified: new Date(p.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  const eventRoutes = (db.events ?? [])
    .filter((e) => e.is_published)
    .map((e) => ({
      url: siteUrl(`/events/${e.slug}`),
      lastModified: new Date(e.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  return [...staticRoutes, ...stateRoutes, ...lgaRoutes, ...advocateRoutes, ...programmeRoutes, ...eventRoutes];
}
