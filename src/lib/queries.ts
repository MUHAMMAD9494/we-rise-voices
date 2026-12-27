import "server-only";
import { connection } from "next/server";
import { readDb } from "./db/store";
import type {
  Advocate,
  CommunityEvent,
  CoverageStatus,
  Database,
  ExecutiveDirectorProfile,
  GalleryAlbum,
  GeopoliticalZone,
  Lga,
  MediaItem,
  Partner,
  Programme,
  PublicAdvocate,
  ResourceItem,
  SiteSettings,
  Stat,
} from "./types";

/**
 * PUBLIC DATA ACCESS POLICY
 * Public pages may only read data through this module. It enforces:
 *  - advocates are visible only when published, not under safeguarding restriction,
 *    with recorded consent (and guardian consent for minors);
 *  - private fields (consent records, notes, internal data) never leave the server;
 *  - photos / languages / social links are shown only when approved;
 *  - unpublished media, programmes and partners are hidden;
 *  - partner logos only render with recorded permission.
 */

async function db(): Promise<Database> {
  await connection(); // always render with live data
  return readDb();
}

export function isAdvocatePublic(a: Advocate): boolean {
  return (
    a.is_published &&
    !a.is_restricted &&
    a.consent.consent_obtained &&
    (!a.consent.is_minor || a.consent.guardian_consent)
  );
}

export function publicationBlockers(a: Pick<Advocate, "consent" | "is_restricted">): string[] {
  const out: string[] = [];
  if (!a.consent.consent_obtained) out.push("Publication consent has not been recorded.");
  if (a.consent.is_minor && !a.consent.guardian_consent)
    out.push("Advocate is under 18 — parental/guardian consent is required.");
  if (a.is_restricted) out.push("Profile is under a safeguarding restriction.");
  return out;
}

function toPublic(a: Advocate, lgas: Lga[]): PublicAdvocate {
  const stateId = a.state_id || "borno";
  const matchedLga = stateId === "borno" ? lgas.find((l) => l.id === a.lga_id) : null;
  return {
    id: a.id,
    slug: a.slug,
    code: a.code,
    full_name: a.full_name,
    position: a.position,
    leadership: a.leadership,
    lga_id: a.lga_id,
    lga_name: matchedLga?.name ?? (a.lga_id || a.state),
    state_id: stateId,
    state: a.state,
    short_bio: a.short_bio,
    biography: a.biography,
    education_stage: a.education_stage,
    interests: a.interests,
    languages: a.show_languages ? a.languages : [],
    photo_url: a.photo_public ? a.photo_url : null,
    contributions: a.contributions,
    socials: a.socials_approved ? a.socials : [],
    status: a.status,
    cohort: a.cohort ?? "",
    featured: a.featured,
    joined_on: a.joined_on,
    is_sample: a.is_sample,
  };
}

const leadershipRank = { lead: 0, coordinator: 1, advocate: 2 } as const;

function sortAdvocates(list: PublicAdvocate[]) {
  return list.sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      leadershipRank[a.leadership] - leadershipRank[b.leadership] ||
      a.full_name.localeCompare(b.full_name)
  );
}

export async function getSettings(): Promise<SiteSettings> {
  return (await db()).settings;
}

export async function getExecutiveDirector(): Promise<ExecutiveDirectorProfile> {
  return (await db()).executive_director;
}

export async function getPublicAdvocates(): Promise<PublicAdvocate[]> {
  const d = await db();
  return sortAdvocates(d.advocates.filter(isAdvocatePublic).map((a) => toPublic(a, d.lgas)));
}

export async function getPublicActiveAdvocates(): Promise<PublicAdvocate[]> {
  const d = await db();
  return sortAdvocates(
    d.advocates
      .filter((a) => isAdvocatePublic(a) && a.status === "active")
      .map((a) => toPublic(a, d.lgas))
  );
}

export async function getPublicAlumni(): Promise<PublicAdvocate[]> {
  const d = await db();
  return sortAdvocates(
    d.advocates
      .filter((a) => isAdvocatePublic(a) && a.status === "alumni")
      .map((a) => toPublic(a, d.lgas))
  );
}

export async function getPublicAdvocate(slug: string): Promise<PublicAdvocate | null> {
  const d = await db();
  const a = d.advocates.find((x) => x.slug === slug);
  return a && isAdvocatePublic(a) ? toPublic(a, d.lgas) : null;
}

export interface LgaSummary {
  id: string;
  name: string;
  official_name: string;
  summary: string;
  status: CoverageStatus;
  count: number;
  alumni_count: number;
  lead: Pick<PublicAdvocate, "slug" | "full_name" | "position" | "photo_url" | "is_sample"> | null;
  advocates: Pick<PublicAdvocate, "slug" | "full_name" | "position" | "photo_url" | "leadership" | "is_sample">[];
}

export function computeLgaSummaries(d: Database): LgaSummary[] {
  const pubActive = d.advocates.filter(
    (a) => isAdvocatePublic(a) && a.status === "active" && (a.state_id || "borno") === "borno"
  );
  const pubAlumni = d.advocates.filter(
    (a) => isAdvocatePublic(a) && a.status === "alumni" && (a.state_id || "borno") === "borno"
  );
  return d.lgas.map((l) => {
    const list = sortAdvocates(pubActive.filter((a) => a.lga_id === l.id).map((a) => toPublic(a, d.lgas)));
    const alumniCount = pubAlumni.filter((a) => a.lga_id === l.id).length;
    const status: CoverageStatus =
      l.coverage_override !== "auto" ? l.coverage_override : list.length > 0 ? "active" : "not_covered";
    const leadAdv = list.find((a) => a.id === l.lead_advocate_id) ?? null;
    return {
      id: l.id,
      name: l.name,
      official_name: l.official_name,
      summary: l.summary,
      status,
      count: list.length,
      alumni_count: alumniCount,
      lead: leadAdv
        ? { slug: leadAdv.slug, full_name: leadAdv.full_name, position: leadAdv.position, photo_url: leadAdv.photo_url, is_sample: leadAdv.is_sample }
        : null,
      advocates: list
        .filter((a) => a.id !== l.lead_advocate_id)
        .map((a) => ({ slug: a.slug, full_name: a.full_name, position: a.position, photo_url: a.photo_url, leadership: a.leadership, is_sample: a.is_sample })),
    };
  });
}

export async function getLgaSummaries(): Promise<LgaSummary[]> {
  return computeLgaSummaries(await db());
}

export async function getLgaSummary(id: string): Promise<LgaSummary | null> {
  return (await getLgaSummaries()).find((l) => l.id === id) ?? null;
}

export interface StateSummary {
  id: string;
  name: string;
  official_name: string;
  abbr: string;
  zone: GeopoliticalZone;
  status: CoverageStatus;
  count: number;
  active_lgas: number;
  total_lgas: number;
  summary: string;
  local_representation: string;
  coordinator: {
    name: string;
    title: string;
    slug: string | null;
    photo_url: string | null;
  } | null;
  advocates: Pick<
    PublicAdvocate,
    "slug" | "full_name" | "position" | "photo_url" | "lga_name" | "leadership" | "is_sample"
  >[];
}

export function computeStateSummaries(d: Database): StateSummary[] {
  const pub = d.advocates.filter((a) => isAdvocatePublic(a) && a.status === "active");
  const bornoLgas = computeLgaSummaries(d);
  const activeBornoLgas = bornoLgas.filter((l) => l.status === "active").length;

  return d.states.map((st) => {
    const list = sortAdvocates(
      pub.filter((a) => (a.state_id || "borno") === st.id).map((a) => toPublic(a, d.lgas))
    );
    const activeCount = list.filter((a) => a.status === "active").length;
    const status: CoverageStatus =
      st.coverage_override !== "auto"
        ? st.coverage_override
        : activeCount > 0
        ? "active"
        : "not_covered";

    const linkedCoord = st.coordinator_advocate_id
      ? list.find((a) => a.id === st.coordinator_advocate_id) ?? null
      : null;

    const coordinator = linkedCoord
      ? {
          name: linkedCoord.full_name,
          title: st.coordinator_title || linkedCoord.position,
          slug: linkedCoord.slug,
          photo_url: linkedCoord.photo_url,
        }
      : st.coordinator_name.trim()
      ? {
          name: st.coordinator_name.trim(),
          title: st.coordinator_title || "State Coordinator",
          slug: null,
          photo_url: null,
        }
      : null;

    const localRep =
      st.local_representation ||
      (st.id === "borno"
        ? `${activeBornoLgas} of 27 Local Government Areas with active advocates`
        : list.length > 0
        ? `${list.length} published ${list.length === 1 ? "advocate" : "advocates"} across ${st.official_name}`
        : "");

    return {
      id: st.id,
      name: st.name,
      official_name: st.official_name,
      abbr: st.abbr,
      zone: st.zone,
      status,
      count: list.length,
      active_lgas: st.id === "borno" ? activeBornoLgas : 0,
      total_lgas: st.id === "borno" ? 27 : 0,
      summary: st.summary,
      local_representation: localRep,
      coordinator,
      advocates: list.map((a) => ({
        slug: a.slug,
        full_name: a.full_name,
        position: a.position,
        photo_url: a.photo_url,
        lga_name: a.lga_name,
        leadership: a.leadership,
        is_sample: a.is_sample,
      })),
    };
  });
}

export async function getStateSummaries(): Promise<StateSummary[]> {
  return computeStateSummaries(await db());
}

export async function getStateSummary(id: string): Promise<StateSummary | null> {
  return (await getStateSummaries()).find((s) => s.id === id) ?? null;
}

export interface ResolvedStat extends Omit<Stat, "value"> {
  value: number | null;
}

export function computeStats(d: Database): ResolvedStat[] {
  const pubAdv = d.advocates.filter(isAdvocatePublic);
  const summaries = computeLgaSummaries(d);
  return d.stats
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order)
    .map((s) => {
      let value: number | null = s.value;
      switch (s.source) {
        case "auto_advocates":
          value = pubAdv.filter((a) => a.status === "active").length;
          break;
        case "auto_lgas":
          value = summaries.filter((l) => l.status === "active").length;
          break;
        case "auto_media":
          value = d.media.filter((m) => m.is_published).length;
          break;
        case "auto_programmes":
          value = d.programmes.filter((p) => p.is_published).length;
          break;
        case "auto_languages":
          value = new Set(pubAdv.filter((a) => a.show_languages).flatMap((a) => a.languages.map((x) => x.trim().toLowerCase()))).size;
          break;
      }
      return { ...s, value };
    });
}

export async function getStats(): Promise<ResolvedStat[]> {
  return computeStats(await db());
}

const byDateDesc = (a: { published_at: string }, b: { published_at: string }) =>
  new Date(b.published_at).getTime() - new Date(a.published_at).getTime();

export async function getPublicMedia(): Promise<MediaItem[]> {
  const d = await db();
  return d.media.filter((m) => m.is_published).sort(byDateDesc);
}

export async function getPublicMediaItem(slug: string): Promise<MediaItem | null> {
  const d = await db();
  return d.media.find((m) => m.slug === slug && m.is_published) ?? null;
}

export async function getPublicProgrammes(): Promise<Programme[]> {
  const d = await db();
  return d.programmes.filter((p) => p.is_published).sort(byDateDesc);
}

export async function getPublicProgramme(slug: string): Promise<Programme | null> {
  const d = await db();
  return d.programmes.find((p) => p.slug === slug && p.is_published) ?? null;
}

export async function getProgrammeBySlugForAdmin(slug: string): Promise<Programme | null> {
  const d = await db();
  return d.programmes.find((p) => p.slug === slug) ?? null;
}

export type PublicPartner = Omit<Partner, "logo_url"> & { logo_url: string | null };

export async function getPublicPartners(): Promise<PublicPartner[]> {
  const d = await db();
  return d.partners
    .filter((p) => p.is_published)
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map((p) => ({ ...p, logo_url: p.logo_permission ? p.logo_url : null }));
}

export async function getLgaNames(): Promise<Record<string, string>> {
  const d = await db();
  return Object.fromEntries(d.lgas.map((l) => [l.id, l.name]));
}

export type PublicEvent = Omit<CommunityEvent, "rsvps"> & {
  rsvp_count: number;
  lga_name: string | null;
  state_name: string;
};

function toPublicEvent(ev: CommunityEvent, d: Database): PublicEvent {
  const { rsvps, ...rest } = ev;
  const st = d.states.find((s) => s.id === (ev.state_id || "borno"));
  const lga = ev.lga_id ? d.lgas.find((l) => l.id === ev.lga_id) : null;
  return {
    ...rest,
    rsvp_count: Array.isArray(rsvps) ? rsvps.length : 0,
    lga_name: lga?.name ?? null,
    state_name: st?.official_name ?? "Borno State",
  };
}

export async function getPublicEvents(): Promise<PublicEvent[]> {
  const d = await db();
  return (d.events ?? [])
    .filter((e) => e.is_published)
    .sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime())
    .map((e) => toPublicEvent(e, d));
}

export async function getPublicEvent(slug: string): Promise<PublicEvent | null> {
  const d = await db();
  const ev = (d.events ?? []).find((e) => e.slug === slug && e.is_published);
  return ev ? toPublicEvent(ev, d) : null;
}

export async function getPublicResources(): Promise<ResourceItem[]> {
  const d = await db();
  return (d.resources ?? [])
    .filter((r) => r.is_published)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
}

export interface PublicGalleryAlbum extends GalleryAlbum {
  lga_name: string | null;
  programme_name: string | null;
  tagged_advocates: { id: string; slug: string; full_name: string; position: string; photo_url: string | null }[];
}

function hydrateGallery(g: GalleryAlbum, d: Database): PublicGalleryAlbum {
  const lga = g.lga_id ? d.lgas.find((l) => l.id === g.lga_id) : null;
  const prog = g.programme_id ? d.programmes.find((p) => p.id === g.programme_id && p.is_published) : null;
  const tagged = (g.advocate_ids ?? [])
    .map((id) => d.advocates.find((a) => a.id === id))
    .filter((a): a is Advocate => !!a && isAdvocatePublic(a))
    .map((a) => ({
      id: a.id,
      slug: a.slug,
      full_name: a.full_name,
      position: a.position,
      photo_url: a.photo_public ? a.photo_url : null,
    }));
  return {
    ...g,
    lga_name: lga?.name ?? null,
    programme_name: prog?.name ?? null,
    tagged_advocates: tagged,
  };
}

export async function getPublicGalleries(): Promise<PublicGalleryAlbum[]> {
  const d = await db();
  return (d.galleries ?? [])
    .filter((g) => g.is_published && g.photos.length > 0)
    .sort((a, b) => new Date(b.event_date).getTime() - new Date(a.event_date).getTime())
    .map((g) => hydrateGallery(g, d));
}

export async function getAdvocatePortfolio(advocateId: string): Promise<{
  media: MediaItem[];
  events: PublicEvent[];
  galleries: PublicGalleryAlbum[];
}> {
  const d = await db();
  const media = d.media
    .filter((m) => m.is_published && (m.advocate_ids ?? []).includes(advocateId))
    .sort(byDateDesc);
  const events = (d.events ?? [])
    .filter((e) => e.is_published && (e.advocate_ids ?? []).includes(advocateId))
    .sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime())
    .map((e) => toPublicEvent(e, d));
  const galleries = (d.galleries ?? [])
    .filter((g) => g.is_published && g.photos.length > 0 && (g.advocate_ids ?? []).includes(advocateId))
    .sort((a, b) => new Date(b.event_date).getTime() - new Date(a.event_date).getTime())
    .map((g) => hydrateGallery(g, d));
  return { media, events, galleries };
}

export interface CredentialVerification {
  found: boolean;
  verified: boolean;
  status: "active" | "alumni" | "inactive" | "revoked" | "not_found";
  kind: "executive_director" | "advocate" | null;
  code: string;
  full_name: string | null;
  position: string | null;
  location: string | null;
  photo_url: string | null;
  profile_url: string | null;
  checked_at: string;
  message: string;
}

/**
 * Public credential verification lookup used by /verify and GET /api/verify.
 * Never reveals personal details for unpublished, restricted, or unconsented records.
 */
export async function verifyCredential(rawQuery: string): Promise<CredentialVerification> {
  const d = await db();
  const q = rawQuery.trim();
  const upper = q.toUpperCase();
  const checked_at = new Date().toISOString();

  if (!q) {
    return {
      found: false,
      verified: false,
      status: "not_found",
      kind: null,
      code: "",
      full_name: null,
      position: null,
      location: null,
      photo_url: null,
      profile_url: null,
      checked_at,
      message: "Enter an official WE RISE VOICES ID code (for example, WRV-BO-0015 or WRV-ED-0001).",
    };
  }

  // Executive Director official verification code
  if (upper === "WRV-ED-0001" || upper === "WRV-ED-001" || upper === "EXECUTIVE DIRECTOR") {
    const ed = d.executive_director;
    return {
      found: true,
      verified: true,
      status: "active",
      kind: "executive_director",
      code: "WRV-ED-0001",
      full_name: ed.full_name,
      position: ed.designation,
      location: "WE RISE VOICES · Executive Leadership",
      photo_url: ed.photo_url,
      profile_url: "/about/executive-director?ref=qr&code=WRV-ED-0001",
      checked_at,
      message: "Officially verified Executive Director of WE RISE VOICES.",
    };
  }

  const adv = d.advocates.find(
    (a) =>
      a.code.toUpperCase() === upper ||
      a.slug.toLowerCase() === q.toLowerCase()
  );

  if (!adv) {
    return {
      found: false,
      verified: false,
      status: "not_found",
      kind: null,
      code: upper,
      full_name: null,
      position: null,
      location: null,
      photo_url: null,
      profile_url: null,
      checked_at,
      message: `No active credential was found matching "${upper}". Please double-check the ID code on the card or contact WE RISE VOICES.`,
    };
  }

  // Safeguarding & revocation protection: never leak details of restricted/unpublished profiles
  if (!isAdvocatePublic(adv)) {
    return {
      found: true,
      verified: false,
      status: "revoked",
      kind: "advocate",
      code: adv.code,
      full_name: null,
      position: null,
      location: null,
      photo_url: null,
      profile_url: null,
      checked_at,
      message: `Credential ${adv.code} is currently withheld, inactive, or not publicly active. Contact WE RISE VOICES for official confirmation.`,
    };
  }

  const pub = toPublic(adv, d.lgas);
  const isActive = pub.status === "active";
  return {
    found: true,
    verified: isActive,
    status: pub.status,
    kind: "advocate",
    code: pub.code,
    full_name: pub.full_name,
    position: pub.position,
    location: `${pub.lga_name}, ${pub.state}`,
    photo_url: pub.photo_url,
    profile_url: `/advocates/${pub.slug}?ref=qr&code=${encodeURIComponent(pub.code)}`,
    checked_at,
    message: isActive
      ? `Officially verified active WE RISE VOICES advocate representing ${pub.lga_name}, ${pub.state}.`
      : `This credential belongs to a ${pub.status} WE RISE VOICES advocate (${pub.code}).`,
  };
}
