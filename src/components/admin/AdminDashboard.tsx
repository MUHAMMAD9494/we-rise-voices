"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Camera,
  ExternalLink,
  Film,
  Handshake,
  History,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Map,
  Menu,
  Settings,
  ShieldCheck,
  UserPlus,
  UserRound,
  Users,
  X,
} from "lucide-react";
import type {
  Advocate,
  AdvocateApplication,
  AnalyticsState,
  AuditLog,
  CommunityEvent,
  Enquiry,
  ExecutiveDirectorProfile,
  GalleryAlbum,
  Lga,
  MediaItem,
  Partner,
  Programme,
  PublicUser,
  ResourceItem,
  Session,
  SiteSettings,
  Stat,
  StateRecord,
} from "@/lib/types";
import { ROLE_LABELS } from "@/lib/types";
import type { LgaSummary, ResolvedStat, StateSummary } from "@/lib/queries";
import type { Permission } from "@/lib/rbac";
import { WeRiseVoicesLogo } from "@/components/BrandLogos";
import { AdvocatesManager } from "./AdvocatesManager";
import { MapManager } from "./MapManager";
import { MediaManager } from "./MediaManager";
import { ProgrammesManager } from "./ProgrammesManager";
import { PartnersManager } from "./PartnersManager";
import { EnquiriesManager } from "./EnquiriesManager";
import { ContentAndStatsManager } from "./ContentAndStatsManager";
import { UsersAndAuditManager } from "./UsersAndAuditManager";
import { ExecutiveDirectorManager } from "./ExecutiveDirectorManager";
import { ApplicationsManager } from "./ApplicationsManager";
import { EventsManager } from "./EventsManager";
import { ResourcesManager } from "./ResourcesManager";
import { GalleriesManager } from "./GalleriesManager";
import { ReportsAndAnalyticsManager } from "./ReportsAndAnalyticsManager";
import { CertificatesStudioManager, type StudioDocMode } from "./CertificatesStudioManager";
import { SiteImagesManager } from "./SiteImagesManager";
import { SITE_IMAGE_SLOTS, isAiDefaultImage, resolveSiteImages } from "@/lib/site-images";
import { formatDate } from "@/lib/utils";

type TabId =
  | "overview"
  | "advocates"
  | "certificates"
  | "applications"
  | "map"
  | "director"
  | "media"
  | "galleries"
  | "programmes"
  | "events"
  | "resources"
  | "partners"
  | "enquiries"
  | "reports"
  | "images"
  | "content"
  | "security";

interface OverviewData {
  session: Session;
  permissions: Permission[];
  summary: {
    total_advocates: number;
    active_advocates: number;
    alumni_advocates?: number;
    published_advocates: number;
    represented_lgas: number;
    developing_lgas: number;
    published_videos: number;
    total_videos: number;
    total_programmes: number;
    published_programmes: number;
    current_partners: number;
    previous_partners: number;
    institutional_partners: number;
    support_enquiries: number;
    new_enquiries: number;
    total_enquiries: number;
    pending_applications: number;
    total_applications: number;
    total_events: number;
    upcoming_events: number;
    total_resources?: number;
    total_galleries?: number;
    qr_scans_total?: number;
    resource_downloads_total?: number;
    sample_records: number;
  };
  settings: SiteSettings;
  executive_director: ExecutiveDirectorProfile;
  stats: Stat[];
  resolved_stats: ResolvedStat[];
  states: StateRecord[];
  state_summaries: StateSummary[];
  lgas: Lga[];
  lga_summaries: LgaSummary[];
  advocates: Advocate[];
  media: MediaItem[];
  programmes: Programme[];
  partners: Partner[];
  enquiries: Enquiry[];
  applications: AdvocateApplication[];
  events: CommunityEvent[];
  resources?: ResourceItem[];
  galleries?: GalleryAlbum[];
  analytics?: AnalyticsState;
  users: PublicUser[];
  audit_logs: AuditLog[];
}

export function AdminDashboard() {
  const router = useRouter();
  const [data, setData] = useState<OverviewData | null>(null);
  const [tab, setTab] = useState<TabId>("overview");
  const [certAdvocateId, setCertAdvocateId] = useState<string | null>(null);
  const [certMode, setCertMode] = useState<StudioDocMode>("certificate");
  const [mobileNav, setMobileNav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        setError("Could not load dashboard data.");
        return;
      }
      const json = (await res.json()) as OverviewData;
      setData(json);
    } catch {
      setError("Network error while loading dashboard.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <div className="flex flex-col items-center gap-3 text-cobalt-800">
          <Loader2 className="h-8 w-8 animate-spin text-cobalt-600" />
          <p className="text-xs font-bold uppercase tracking-widest">Loading WE RISE VOICES Dashboard…</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas p-6">
        <div className="rounded-3xl bg-white p-8 shadow-lg text-center space-y-4">
          <p className="font-display text-lg font-bold text-coral-600">{error || "Unable to load dashboard."}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void load();
            }}
            className="rounded-full bg-cobalt-700 px-5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const has = (p: Permission) => data.permissions.includes(p);
  const resolvedImages = resolveSiteImages(data.settings);
  const aiPhotosRemaining = SITE_IMAGE_SLOTS.filter((s) =>
    isAiDefaultImage(resolvedImages[s.key])
  ).length;

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "advocates", label: "Advocates & Alumni", icon: Users, badge: data.summary.total_advocates },
    { id: "certificates", label: "Certificates, Letters & Posts", icon: Award },
    { id: "applications", label: "Applications", icon: UserPlus, badge: data.summary.pending_applications || undefined },
    { id: "map", label: "Geographical Map", icon: Map, badge: data.summary.represented_lgas },
    { id: "director", label: "Executive Director", icon: UserRound },
    { id: "media", label: "Media & Videos", icon: Film, badge: data.summary.published_videos },
    { id: "galleries", label: "Photo Galleries", icon: Camera, badge: data.summary.total_galleries || undefined },
    { id: "programmes", label: "Programmes", icon: Layers, badge: data.summary.total_programmes },
    { id: "events", label: "Events Calendar", icon: Calendar, badge: data.summary.upcoming_events || undefined },
    { id: "resources", label: "Resources & Press Kit", icon: BookOpen, badge: data.summary.total_resources || undefined },
    { id: "partners", label: "Partners", icon: Handshake, badge: data.summary.current_partners },
    { id: "enquiries", label: "Enquiries Inbox", icon: Inbox, badge: data.summary.new_enquiries || undefined },
    { id: "reports", label: "Reports & Backup", icon: BarChart3 },
    { id: "images", label: "Site Photos", icon: ImageIcon, badge: aiPhotosRemaining || undefined },
    { id: "content", label: "Content & Stats", icon: Settings },
    { id: "security", label: "Users & Audit Logs", icon: ShieldCheck },
  ];

  const kpis = [
    {
      label: "Total Advocates",
      value: data.summary.total_advocates,
      sub: `${data.summary.active_advocates} active · ${data.summary.alumni_advocates ?? 0} alumni · ${data.summary.published_advocates} published`,
    },
    { label: "Represented LGAs", value: `${data.summary.represented_lgas}/27`, sub: `${data.summary.developing_lgas} developing` },
    { label: "Published Videos", value: data.summary.published_videos, sub: `${data.summary.total_videos} total media items` },
    { label: "Programmes", value: data.summary.total_programmes, sub: `${data.summary.published_programmes} published` },
    { label: "Current Partners", value: data.summary.current_partners, sub: `${data.summary.previous_partners} previous · ${data.summary.institutional_partners} institutional` },
    { label: "Support Enquiries", value: data.summary.support_enquiries, sub: `${data.summary.new_enquiries} unread across inbox` },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-cobalt-950 text-white">
      <div className="p-5 border-b border-white/10">
        <WeRiseVoicesLogo variant="dark" size="sm" />
        <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-sun-400">
          Administration Dashboard
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setMobileNav(false);
              }}
              className={`w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "bg-sun-400 text-cobalt-950 shadow"
                  : "text-cobalt-100/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    active ? "bg-cobalt-950/15 text-cobalt-950" : "bg-white/10 text-sun-300"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3 text-xs">
        <div className="rounded-xl bg-white/[0.06] p-3">
          <p className="font-bold text-white truncate">{data.session.fullName}</p>
          <p className="text-[11px] text-sun-300">{ROLE_LABELS[data.session.role]}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/"
            target="_blank"
            className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 py-2 text-[11px] font-bold text-cobalt-100 hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>View Site</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-coral-500/20 border border-coral-400/35 py-2 text-[11px] font-bold text-rose-100 hover:bg-coral-500/35 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">{SidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileNav && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 h-full shadow-2xl">{SidebarContent}</div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNav(false)}
            className="flex-1 bg-cobalt-950/60 backdrop-blur-xs"
          />
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-cobalt-900/10 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNav(true)}
            className="rounded-xl bg-cobalt-50 p-2 text-cobalt-800 cursor-pointer"
          >
            {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="font-display text-sm font-extrabold text-cobalt-950">
            WE RISE VOICES Admin
          </span>
          <Link href="/" className="text-xs font-bold text-cobalt-700">
            Site ↗
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {tab === "overview" && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-extrabold text-cobalt-950">
                    Welcome back, {data.session.fullName}
                  </h1>
                  <p className="text-xs text-cobalt-900/65">
                    Real-time governance console for WE RISE VOICES · MBG Dynamic Production Limited
                  </p>
                </div>
                {data.summary.sample_records > 0 && (
                  <button
                    type="button"
                    onClick={() => setTab("content")}
                    className="rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
                  >
                    {data.summary.sample_records} sample placeholder records active — manage →
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {kpis.map((k) => (
                  <div
                    key={k.label}
                    className="rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-cobalt-700">
                      {k.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-cobalt-950">
                      {k.value}
                    </p>
                    <p className="mt-1 text-xs text-cobalt-900/60">{k.sub}</p>
                  </div>
                ))}
              </div>

              {/* Quick Actions & Recent Activity */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5 rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-3">
                  <h2 className="font-display text-lg font-extrabold text-cobalt-950">Quick Actions</h2>
                  <div className="grid gap-2">
                    {[
                      { label: "Manage Advocates, Alumni & Bulk QR Export", target: "advocates" as TabId },
                      { label: "Replace Website AI Photos with Real Photography", target: "images" as TabId },
                      { label: "Generate & Batch Print Official Certificates", target: "certificates" as TabId, mode: "certificate" as StudioDocMode },
                      { label: "Download All Advocate Spotlight Social Posts (PNG ZIP)", target: "certificates" as TabId, mode: "post" as StudioDocMode },
                      { label: "Review Advocate Applications (/join)", target: "applications" as TabId },
                      { label: "Manage Borno (27 LGAs), North-East & National Maps", target: "map" as TabId },
                      { label: "Edit Executive Director Welcome, Bio & ED QR", target: "director" as TabId },
                      { label: "Publish Community Event / Town Hall", target: "events" as TabId },
                      { label: "Upload Resources, Reports & Field Galleries", target: "resources" as TabId },
                      { label: "Download Donor CSV Reports & Full Backup", target: "reports" as TabId },
                      { label: "Review Support & Contact Enquiries", target: "enquiries" as TabId },
                    ].map((act) => (
                      <button
                        key={act.label}
                        type="button"
                        onClick={() => {
                          if ("mode" in act && act.mode) setCertMode(act.mode);
                          setTab(act.target);
                        }}
                        className="w-full text-left rounded-xl border border-cobalt-900/10 bg-canvas px-4 py-3 text-xs font-bold text-cobalt-900 hover:bg-cobalt-50 hover:border-cobalt-600/30 transition-colors cursor-pointer"
                      >
                        {act.label} →
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-extrabold text-cobalt-950 flex items-center gap-2">
                      <History className="h-4 w-4 text-teal-600" />
                      <span>Recent Administrative Activity</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab("security")}
                      className="text-xs font-bold text-cobalt-700 hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="divide-y divide-cobalt-900/8 text-xs">
                    {data.audit_logs.slice(0, 7).map((log) => (
                      <div key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-cobalt-950">{log.summary}</p>
                          <p className="text-[11px] text-cobalt-900/55">{log.user_email}</p>
                        </div>
                        <span className="shrink-0 text-[10px] text-cobalt-900/50">
                          {formatDate(log.at, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "advocates" && (
            <AdvocatesManager
              advocates={data.advocates}
              lgas={data.lgas}
              states={data.states}
              interestOptions={data.settings.interest_options}
              languageOptions={data.settings.media_languages}
              canWrite={has("advocates:write")}
              canDelete={has("advocates:delete")}
              onRefresh={load}
              onOpenCertificate={(advId) => {
                setCertAdvocateId(advId);
                setCertMode("certificate");
                setTab("certificates");
              }}
              onOpenLetter={(advId) => {
                setCertAdvocateId(advId);
                setCertMode("letter");
                setTab("certificates");
              }}
              onOpenPost={(advId) => {
                setCertAdvocateId(advId);
                setCertMode("post");
                setTab("certificates");
              }}
            />
          )}

          {tab === "certificates" && (
            <CertificatesStudioManager
              advocates={data.advocates}
              lgas={data.lgas}
              executiveDirector={data.executive_director}
              settings={data.settings}
              initialAdvocateId={certAdvocateId}
              initialMode={certMode}
            />
          )}

          {tab === "applications" && (
            <ApplicationsManager
              applications={data.applications ?? []}
              lgas={data.lgas}
              states={data.states}
              canWrite={has("applications:write")}
              canConvert={has("advocates:write")}
              onRefresh={load}
            />
          )}

          {tab === "map" && (
            <MapManager
              lgas={data.lgas}
              summaries={data.lga_summaries}
              states={data.states}
              stateSummaries={data.state_summaries}
              advocates={data.advocates}
              canWrite={has("map:write")}
              onRefresh={load}
            />
          )}

          {tab === "director" && (
            <ExecutiveDirectorManager
              director={data.executive_director}
              canWrite={has("content:write")}
              onRefresh={load}
            />
          )}

          {tab === "media" && (
            <MediaManager
              media={data.media}
              categories={data.settings.media_categories}
              languages={data.settings.media_languages}
              programmes={data.programmes}
              lgas={data.lgas}
              advocates={data.advocates}
              canWrite={has("media:write")}
              onRefresh={load}
            />
          )}

          {tab === "galleries" && (
            <GalleriesManager
              galleries={data.galleries ?? []}
              lgas={data.lgas}
              programmes={data.programmes}
              advocates={data.advocates}
              canWrite={has("galleries:write")}
              onRefresh={load}
            />
          )}

          {tab === "programmes" && (
            <ProgrammesManager
              programmes={data.programmes}
              partners={data.partners}
              lgas={data.lgas}
              canWrite={has("programmes:write")}
              onRefresh={load}
            />
          )}

          {tab === "events" && (
            <EventsManager
              events={data.events ?? []}
              lgas={data.lgas}
              states={data.states}
              advocates={data.advocates}
              canWrite={has("events:write")}
              onRefresh={load}
            />
          )}

          {tab === "resources" && (
            <ResourcesManager
              resources={data.resources ?? []}
              canWrite={has("resources:write")}
              onRefresh={load}
            />
          )}

          {tab === "reports" && (
            <ReportsAndAnalyticsManager
              analytics={
                data.analytics ?? {
                  qr_scans_total: 0,
                  qr_scans_by_code: {},
                  lga_views: {},
                  resource_downloads_total: 0,
                  updated_at: new Date().toISOString(),
                }
              }
              advocates={data.advocates}
              lgas={data.lgas}
              totals={{
                advocates: data.advocates.length,
                applications: (data.applications ?? []).length,
                enquiries: data.enquiries.length,
                events: (data.events ?? []).length,
                rsvps: (data.events ?? []).reduce((sum, ev) => sum + (ev.rsvps?.length || 0), 0),
                resources: (data.resources ?? []).length,
              }}
              canExport={has("reports:export")}
              canBackup={has("system:manage")}
            />
          )}

          {tab === "partners" && (
            <PartnersManager
              partners={data.partners}
              canWrite={has("partners:write")}
              onRefresh={load}
            />
          )}

          {tab === "enquiries" && (
            <EnquiriesManager
              enquiries={data.enquiries}
              canWrite={has("enquiries:write")}
              onRefresh={load}
            />
          )}

          {tab === "images" && (
            <SiteImagesManager
              settings={data.settings}
              canWrite={has("content:write")}
              onRefresh={load}
            />
          )}

          {tab === "content" && (
            <ContentAndStatsManager
              settings={data.settings}
              stats={data.stats}
              resolvedStats={data.resolved_stats}
              sampleCount={data.summary.sample_records}
              canWriteContent={has("content:write")}
              canWriteStats={has("stats:write")}
              canManageSystem={has("system:manage")}
              onRefresh={load}
            />
          )}

          {tab === "security" && (
            <UsersAndAuditManager
              users={data.users}
              auditLogs={data.audit_logs}
              currentUserId={data.session.userId}
              canManageUsers={has("users:manage")}
              onRefresh={load}
            />
          )}
        </main>
      </div>
    </div>
  );
}
