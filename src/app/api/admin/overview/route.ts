import { requireApi } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { can, permissionsFor } from "@/lib/rbac";
import { computeLgaSummaries, computeStateSummaries, computeStats, isAdvocatePublic } from "@/lib/queries";
import { fail, ok } from "@/lib/api";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);

  const db = await readDb();
  const { session } = auth;
  const allowConsent = can(session.role, "advocates:consent");
  const allowUsers = can(session.role, "users:manage");
  const allowAudit = can(session.role, "audit:read");

  const lgaSummaries = computeLgaSummaries(db);
  const stateSummaries = computeStateSummaries(db);
  const resolvedStats = computeStats(db);

  const advocates = db.advocates.map((a) =>
    allowConsent
      ? a
      : {
          ...a,
          consent: {
            consent_obtained: a.consent.consent_obtained,
            consent_date: a.consent.consent_date,
            is_minor: a.consent.is_minor,
            guardian_consent: a.consent.guardian_consent,
            notes: "[Restricted to Advocate Managers and Super Admins]",
          },
        }
  );

  const summary = {
    total_advocates: db.advocates.length,
    active_advocates: db.advocates.filter((a) => a.status === "active").length,
    alumni_advocates: db.advocates.filter((a) => a.status === "alumni").length,
    published_advocates: db.advocates.filter(isAdvocatePublic).length,
    represented_lgas: lgaSummaries.filter((l) => l.status === "active").length,
    developing_lgas: lgaSummaries.filter((l) => l.status === "developing").length,
    published_videos: db.media.filter((m) => m.is_published).length,
    total_videos: db.media.length,
    total_programmes: db.programmes.length,
    published_programmes: db.programmes.filter((p) => p.is_published).length,
    current_partners: db.partners.filter((p) => p.relationship === "current").length,
    previous_partners: db.partners.filter((p) => p.relationship === "previous").length,
    institutional_partners: db.partners.filter((p) => p.relationship === "institutional").length,
    support_enquiries: db.enquiries.filter((e) => e.type === "support").length,
    new_enquiries: db.enquiries.filter((e) => e.status === "new").length,
    total_enquiries: db.enquiries.length,
    pending_applications: (db.applications ?? []).filter((a) => a.status === "pending" || a.status === "reviewing").length,
    total_applications: (db.applications ?? []).length,
    total_events: (db.events ?? []).length,
    upcoming_events: (db.events ?? []).filter((e) => e.is_published && (e.status === "upcoming" || e.status === "ongoing")).length,
    total_resources: (db.resources ?? []).length,
    total_galleries: (db.galleries ?? []).length,
    qr_scans_total: db.analytics?.qr_scans_total ?? 0,
    resource_downloads_total: db.analytics?.resource_downloads_total ?? 0,
    sample_records:
      db.advocates.filter((a) => a.is_sample).length +
      db.media.filter((m) => m.is_sample).length +
      db.programmes.filter((p) => p.is_sample).length +
      db.partners.filter((p) => p.is_sample).length,
  };

  return ok({
    session,
    permissions: permissionsFor(session.role),
    summary,
    settings: db.settings,
    executive_director: db.executive_director,
    stats: db.stats,
    resolved_stats: resolvedStats,
    states: db.states,
    state_summaries: stateSummaries,
    lgas: db.lgas,
    lga_summaries: lgaSummaries,
    advocates,
    media: db.media,
    programmes: db.programmes,
    partners: db.partners,
    enquiries: db.enquiries,
    applications: can(session.role, "applications:read") ? db.applications ?? [] : [],
    events: db.events ?? [],
    resources: db.resources ?? [],
    galleries: db.galleries ?? [],
    analytics: db.analytics ?? {
      qr_scans_total: 0,
      qr_scans_by_code: {},
      lga_views: {},
      resource_downloads_total: 0,
      updated_at: new Date().toISOString(),
    },
    users: allowUsers
      ? db.users.map(({ password_hash: _ph, ...u }) => u)
      : [],
    audit_logs: allowAudit ? db.audit_logs.slice(0, 150) : db.audit_logs.slice(0, 15),
  });
}
