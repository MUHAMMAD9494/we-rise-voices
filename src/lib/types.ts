// ============================================================================
// WE RISE VOICES — Domain model
// Every public-facing piece of content is stored in the datastore and managed
// from the administration dashboard. Nothing below is hardcoded on pages.
// ============================================================================

export type Role = "super_admin" | "content_editor" | "advocate_manager" | "viewer";

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Administrator",
  content_editor: "Content & Media Editor",
  advocate_manager: "Advocate & Map Manager",
  viewer: "Viewer (read-only)",
};

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  password_hash: string;
  is_active: boolean;
  created_at: string;
  last_login_at: string | null;
}

export type PublicUser = Omit<User, "password_hash">;

export type CoverageStatus = "active" | "developing" | "not_covered";
export type CoverageOverride = "auto" | CoverageStatus;

export const COVERAGE_LABELS: Record<CoverageStatus, string> = {
  active: "Active",
  developing: "Developing",
  not_covered: "Not Yet Covered",
};

export type GeopoliticalZone =
  | "North-East"
  | "North-West"
  | "North-Central"
  | "South-West"
  | "South-East"
  | "South-South";

export interface StateRecord {
  id: string; // slug e.g. "borno", "adamawa", "fct-abuja"
  name: string;
  official_name: string;
  abbr: string;
  zone: GeopoliticalZone;
  coverage_override: CoverageOverride;
  coordinator_advocate_id: string | null;
  coordinator_name: string;
  coordinator_title: string;
  summary: string;
  local_representation: string;
  updated_at: string;
}

export interface ExecutiveDirectorProfile {
  full_name: string;
  designation: string;
  photo_url: string | null;
  welcome_heading: string;
  welcome_message: string;
  biography: string;
  leadership_philosophy: string;
  vision_for_wrv: string;
  professional_background: string;
  experience_and_achievements: string[];
  quote: string;
  popup_enabled: boolean;
  popup_frequency: "session" | "visitor";
  popup_delay_ms: number;
  is_placeholder: boolean;
  updated_at: string;
}

export interface Lga {
  id: string; // slug, e.g. "maiduguri"
  name: string;
  official_name: string;
  state: string;
  coverage_override: CoverageOverride;
  lead_advocate_id: string | null;
  summary: string;
  is_sample_override: boolean;
  updated_at: string;
}

export type EducationStage =
  | "secondary"
  | "undergraduate"
  | "graduate"
  | "postgraduate"
  | "vocational"
  | "other";

export const EDUCATION_LABELS: Record<EducationStage, string> = {
  secondary: "Secondary School Student",
  undergraduate: "Undergraduate",
  graduate: "Graduate",
  postgraduate: "Postgraduate",
  vocational: "Vocational / Technical Training",
  other: "Other",
};

export type LeadershipLevel = "lead" | "coordinator" | "advocate";
export const LEADERSHIP_LABELS: Record<LeadershipLevel, string> = {
  lead: "Lead Advocate",
  coordinator: "Coordinator",
  advocate: "Advocate",
};

export type AdvocateStatus = "active" | "inactive" | "alumni";

export interface SocialLink {
  platform: string;
  url: string;
}

export interface AdvocateConsent {
  consent_obtained: boolean;
  consent_date: string | null;
  is_minor: boolean;
  guardian_consent: boolean;
  notes: string; // private, never published
}

export interface Advocate {
  id: string;
  slug: string;
  code: string; // e.g. WRV-BO-0001 — used on QR verification cards
  full_name: string;
  position: string;
  leadership: LeadershipLevel;
  lga_id: string;
  state_id?: string; // slug matching StateRecord.id (defaults to "borno")
  state: string;
  short_bio: string;
  biography: string;
  education_stage: EducationStage;
  interests: string[];
  languages: string[];
  show_languages: boolean;
  photo_url: string | null;
  photo_public: boolean;
  contributions: string[];
  socials: SocialLink[];
  socials_approved: boolean;
  status: AdvocateStatus;
  cohort?: string; // e.g. "Cohort 1 · 2025–2026" or graduation/service year for alumni
  is_published: boolean;
  is_restricted: boolean; // safeguarding hold — overrides publication
  featured: boolean;
  joined_on: string | null;
  consent: AdvocateConsent;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

/** Only these fields may ever leave the server for public visitors. */
export interface PublicAdvocate {
  id: string;
  slug: string;
  code: string;
  full_name: string;
  position: string;
  leadership: LeadershipLevel;
  lga_id: string;
  lga_name: string;
  state_id: string;
  state: string;
  short_bio: string;
  biography: string;
  education_stage: EducationStage;
  interests: string[];
  languages: string[];
  photo_url: string | null;
  contributions: string[];
  socials: SocialLink[];
  status: AdvocateStatus;
  cohort?: string;
  featured: boolean;
  joined_on: string | null;
  is_sample: boolean;
}

export type VideoPlatform = "youtube" | "facebook" | "instagram" | "tiktok" | "other";

export interface MediaItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  thumbnail_url: string | null;
  video_url: string;
  platform: VideoPlatform;
  category: string;
  language: string;
  format: "long" | "short";
  published_at: string;
  programme_id: string | null;
  lga_id: string | null;
  advocate_ids: string[];
  summary_ha?: string;
  summary_kr?: string;
  featured: boolean;
  is_published: boolean;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export type ProgrammeStatus = "planned" | "ongoing" | "completed" | "paused";
export const PROGRAMME_STATUS_LABELS: Record<ProgrammeStatus, string> = {
  planned: "Planned",
  ongoing: "Ongoing",
  completed: "Completed",
  paused: "Paused",
};

export interface ProgrammeActivity {
  title: string;
  date: string | null;
  description: string;
}

export interface ProgrammeRevision {
  at: string;
  by: string;
  note: string;
}

export interface LuraPillar {
  letter: string;
  title: string;
  description: string;
  safeguard_note?: string;
}

export interface LuraBeneficiarySegment {
  label: string;
  age_range: string;
  description: string;
}

export interface LuraCollaboratorEntry {
  name: string;
  role: string;
  status_tag: string;
}

export interface LuraFaqItem {
  question: string;
  answer: string;
}

export interface LuraProgrammeContent {
  full_title: string;
  official_subtitle: string;
  headline: string;
  introduction_paragraphs: string[];
  why_exists_intro: string;
  why_exists_points: { title: string; description: string }[];
  why_exists_closing: string;
  pillars: LuraPillar[];
  pillars_boundary_note: string;
  primary_beneficiaries_summary: string;
  age_segments: LuraBeneficiarySegment[];
  secondary_beneficiaries: string[];
  inclusion_note: string;
  geography_pilot_title: string;
  geography_pilot_summary: string;
  geography_online_disclaimer: string;
  languages_stage_1: string[];
  languages_stage_2: string[];
  languages_disclaimer: string;
  stage_1_title: string;
  stage_1_period: string;
  stage_1_summary: string;
  stage_1_items: string[];
  stage_2_title: string;
  stage_2_period: string;
  stage_2_summary: string;
  stage_2_items: string[];
  stage_2_condition_note: string;
  safeguarding_commitments: string[];
  safeguarding_red_lines: string[];
  safeguarding_boundary_note: string;
  institutional_heading: string;
  parent_initiative_note: string;
  host_organisation_note: string;
  collaborators: LuraCollaboratorEntry[];
  collaborators_disclaimer: string;
  meal_intro: string;
  meal_areas: { title: string; description: string }[];
  meal_disclaimer: string;
  update_categories: string[];
  faqs: LuraFaqItem[];
  contact: {
    programme_name: string;
    programme_meaning: string;
    parent_initiative: string;
    interim_host: string;
    cac_number: string;
    location: string;
    official_email: string;
  };
}

export interface Programme {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category?: string;
  status_label?: string;
  geographical_focus?: string;
  cta_label?: string;
  description: string;
  objectives: string[];
  target_audience: string;
  cover_image: string | null;
  gallery: string[];
  media_ids: string[];
  activities: ProgrammeActivity[];
  partner_ids: string[];
  lga_ids: string[];
  status: ProgrammeStatus;
  accent: "cobalt" | "sun" | "teal" | "coral" | "violet";
  published_at: string;
  is_published: boolean;
  is_sample: boolean;
  lura_profile?: LuraProgrammeContent;
  revisions?: ProgrammeRevision[];
  created_at: string;
  updated_at: string;
}

export type PartnerRelationship = "current" | "previous" | "institutional";
export const PARTNER_RELATIONSHIP_LABELS: Record<PartnerRelationship, string> = {
  current: "Current Partner",
  previous: "Previous Partner",
  institutional: "Institutional Collaboration",
};

export interface Partner {
  id: string;
  name: string;
  logo_url: string | null;
  logo_permission: boolean; // logos are only displayed with written permission
  description: string;
  relationship: PartnerRelationship;
  partnership_type: string;
  period_start: string | null;
  period_end: string | null;
  website_url: string | null;
  is_published: boolean;
  is_sample: boolean;
  order: number;
  created_at: string;
  updated_at: string;
}

export type EnquiryType = "support" | "general" | "partnership" | "media";
export type EnquiryStatus = "new" | "in_review" | "responded" | "archived";

export interface Enquiry {
  id: string;
  type: EnquiryType;
  full_name: string;
  organisation: string;
  email: string;
  support_type: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export type ApplicationStatus = "pending" | "reviewing" | "approved" | "declined" | "converted";

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: "Pending Review",
  reviewing: "In Review",
  approved: "Approved",
  declined: "Declined",
  converted: "Converted to Advocate",
};

export interface AdvocateApplication {
  id: string;
  full_name: string;
  email: string;
  phone: string; // private — never exposed on public advocate profiles
  state_id: string;
  lga_id: string;
  education_stage: EducationStage;
  interests: string[];
  languages: string[];
  motivation: string;
  experience: string;
  is_minor: boolean;
  guardian_name: string;
  guardian_consent_confirmed: boolean;
  consent_agreed: boolean;
  status: ApplicationStatus;
  admin_notes: string;
  converted_advocate_id: string | null;
  created_at: string;
  updated_at: string;
}

export type EventStatus = "upcoming" | "ongoing" | "completed" | "cancelled";

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  upcoming: "Upcoming",
  ongoing: "Happening Now",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const EVENT_CATEGORIES = [
  "Youth Dialogue",
  "Advocacy Training",
  "Town Hall",
  "Media & Storytelling Workshop",
  "Community Outreach",
  "Institutional Consultation",
] as const;

export interface EventRsvp {
  id: string;
  full_name: string;
  email: string;
  organisation: string;
  lga_or_city: string;
  created_at: string;
}

export interface CommunityEvent {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  start_date: string; // ISO date/datetime
  end_date: string | null;
  location_label: string;
  state_id: string;
  lga_id: string | null;
  cover_image: string | null;
  registration_open: boolean;
  registration_url: string | null;
  attendance_count: number | null; // verified post-event turnout
  status: EventStatus;
  is_published: boolean;
  advocate_ids?: string[];
  summary_ha?: string;
  summary_kr?: string;
  rsvps: EventRsvp[]; // private roster visible in Admin only
  created_at: string;
  updated_at: string;
}

export type ResourceCategory =
  | "Press Kit"
  | "Annual Report"
  | "Policy Brief"
  | "Safeguarding & Governance"
  | "Toolkit"
  | "Research"
  | "Other";

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  "Press Kit",
  "Annual Report",
  "Policy Brief",
  "Safeguarding & Governance",
  "Toolkit",
  "Research",
  "Other",
];

export type ResourceFileType = "PDF" | "DOCX" | "ZIP" | "IMAGE" | "LINK";

export interface ResourceItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  summary_ha?: string;
  summary_kr?: string;
  category: ResourceCategory;
  language: string;
  file_url: string;
  file_type: ResourceFileType;
  file_size_label: string;
  published_at: string;
  download_count: number;
  featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  credit: string;
}

export interface GalleryAlbum {
  id: string;
  slug: string;
  title: string;
  summary: string;
  event_date: string;
  lga_id: string | null;
  programme_id: string | null;
  advocate_ids: string[];
  photos: GalleryPhoto[];
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface WhatsAppChannelSettings {
  enabled: boolean;
  channel_url: string;
  title: string;
  description: string;
}

export interface SiteImages {
  hero_background: string;
  hero_spotlight: string;
  home_storytelling: string;
  home_workshop: string;
  home_dialogue: string;
  about_banner: string;
  support_banner: string;
  default_media_thumbnail: string;
  default_programme_cover: string;
}

export interface AnalyticsState {
  qr_scans_total: number;
  qr_scans_by_code: Record<string, number>;
  lga_views: Record<string, number>;
  resource_downloads_total: number;
  updated_at: string;
}

export interface NotificationSettings {
  enabled: boolean;
  recipient_email: string;
  notify_on_enquiries: boolean;
  notify_on_applications: boolean;
  notify_on_event_rsvps: boolean;
  webhook_url: string;
}

export type StatSource =
  | "manual"
  | "auto_advocates"
  | "auto_lgas"
  | "auto_media"
  | "auto_programmes"
  | "auto_languages";

export const STAT_SOURCE_LABELS: Record<StatSource, string> = {
  manual: "Manual (verified figure entered by admin)",
  auto_advocates: "Automatic — published active advocates",
  auto_lgas: "Automatic — LGAs with active coverage",
  auto_media: "Automatic — published media items",
  auto_programmes: "Automatic — published programmes",
  auto_languages: "Automatic — languages spoken by published advocates",
};

export interface Stat {
  id: string;
  label: string;
  value: number | null; // null = awaiting verified figure
  suffix: string;
  source: StatSource;
  description: string;
  visible: boolean;
  order: number;
}

export interface CoreValue {
  title: string;
  description: string;
  icon: string;
}

export interface SiteSettings {
  hero: {
    eyebrow: string;
    headline: string;
    headline_accent: string;
    description: string;
    primary_cta_label: string;
    secondary_cta_label: string;
    background_image: string;
    background_video_url: string;
  };
  about: {
    intro: string;
    who_we_are: string;
    what_we_do: string;
    why_we_exist: string;
    approach: string;
    storytelling: string;
  };
  mission: string;
  vision: string;
  philosophy: {
    title: string;
    body: string;
    principles: { title: string; description: string }[];
  };
  values: CoreValue[];
  map: { title: string; subtitle: string };
  contact: {
    general_email: string;
    partnership_email: string;
    media_email: string;
    phone: string;
    location: string;
    response_note: string;
  };
  socials: SocialLink[];
  support: {
    intro: string;
    collaboration_steps: { title: string; description: string }[];
    support_types: string[];
    financial_enabled: boolean;
    financial_details: string;
    financial_verified_note: string;
  };
  parent_org: {
    name: string;
    description: string;
    website: string;
  };
  seo: {
    site_title: string;
    default_description: string;
    keywords: string[];
  };
  media_categories: string[];
  media_languages: string[];
  interest_options: string[];
  show_sample_badges: boolean;
  notifications?: NotificationSettings;
  whatsapp?: WhatsAppChannelSettings;
  images?: SiteImages;
}

export interface AuditLog {
  id: string;
  at: string;
  user_id: string | null;
  user_email: string;
  action: string;
  entity: string;
  entity_id: string | null;
  summary: string;
}

export interface Database {
  version: number;
  settings: SiteSettings;
  executive_director: ExecutiveDirectorProfile;
  stats: Stat[];
  states: StateRecord[];
  lgas: Lga[];
  advocates: Advocate[];
  media: MediaItem[];
  programmes: Programme[];
  partners: Partner[];
  enquiries: Enquiry[];
  applications: AdvocateApplication[];
  events: CommunityEvent[];
  resources: ResourceItem[];
  galleries: GalleryAlbum[];
  analytics: AnalyticsState;
  users: User[];
  audit_logs: AuditLog[];
  counters: { advocate_code: number };
}

export interface Session {
  userId: string;
  email: string;
  fullName: string;
  role: Role;
}
