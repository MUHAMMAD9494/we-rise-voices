import { z } from "zod";

const trimmed = (max: number) => z.string().trim().max(max);
const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Must be a full URL starting with http:// or https://");
/** Internal upload path (/media/uploads/...), site image (/images/...) or https URL. */
const imageRef = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || /^\/(media\/uploads|images|brand)\/[A-Za-z0-9._\/-]+$/.test(v) || /^https:\/\//i.test(v),
    "Invalid image reference"
  );
const dateish = z
  .string()
  .trim()
  .max(40)
  .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), "Invalid date")
  .transform((v) => (v === "" ? null : v));
const stringList = (max = 40, len = 200) => z.array(trimmed(len)).max(max).transform((a) => a.filter(Boolean));
const social = z.object({ platform: trimmed(40), url: optionalUrl });

export const advocateSchema = z.object({
  full_name: trimmed(120).min(2, "Full name is required"),
  slug: trimmed(90).optional(),
  position: trimmed(120).min(2, "Position is required"),
  leadership: z.enum(["lead", "coordinator", "advocate"]),
  state_id: trimmed(40).default("borno"),
  lga_id: trimmed(60).default(""),
  state: trimmed(60).default("Borno State"),
  short_bio: trimmed(320),
  biography: trimmed(5000),
  education_stage: z.enum(["secondary", "undergraduate", "graduate", "postgraduate", "vocational", "other"]),
  interests: stringList(20, 60),
  languages: stringList(15, 40),
  show_languages: z.boolean(),
  photo_url: imageRef.transform((v) => (v === "" ? null : v)),
  photo_public: z.boolean(),
  contributions: stringList(30, 300),
  socials: z.array(social).max(8).transform((a) => a.filter((s) => s.url)),
  socials_approved: z.boolean(),
  status: z.enum(["active", "inactive", "alumni"]),
  cohort: trimmed(80).optional().default(""),
  is_published: z.boolean(),
  is_restricted: z.boolean(),
  featured: z.boolean(),
  joined_on: dateish,
  consent: z.object({
    consent_obtained: z.boolean(),
    consent_date: dateish,
    is_minor: z.boolean(),
    guardian_consent: z.boolean(),
    notes: trimmed(2000),
  }),
});

export const mediaSchema = z.object({
  title: trimmed(200).min(2, "Title is required"),
  slug: trimmed(90).optional(),
  description: trimmed(3000),
  thumbnail_url: imageRef.transform((v) => (v === "" ? null : v)),
  video_url: optionalUrl,
  category: trimmed(80).min(1, "Choose a category"),
  language: trimmed(40),
  format: z.enum(["long", "short"]),
  published_at: z.string().trim().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid publication date"),
  programme_id: trimmed(60).nullable().transform((v) => v || null),
  lga_id: trimmed(40).nullable().transform((v) => v || null),
  advocate_ids: z.array(trimmed(60)).max(30),
  summary_ha: trimmed(600).optional().default(""),
  summary_kr: trimmed(600).optional().default(""),
  featured: z.boolean(),
  is_published: z.boolean(),
});

const luraProfileSchema = z
  .object({
    full_title: trimmed(200),
    official_subtitle: trimmed(400),
    headline: trimmed(240),
    introduction_paragraphs: z.array(trimmed(1500)).max(12),
    why_exists_intro: trimmed(1500),
    why_exists_points: z
      .array(z.object({ title: trimmed(160), description: trimmed(600) }))
      .max(15),
    why_exists_closing: trimmed(1500),
    pillars: z
      .array(
        z.object({
          letter: trimmed(4),
          title: trimmed(60),
          description: trimmed(600),
          safeguard_note: trimmed(400).optional(),
        })
      )
      .max(6),
    pillars_boundary_note: trimmed(800),
    primary_beneficiaries_summary: trimmed(300),
    age_segments: z
      .array(
        z.object({
          label: trimmed(120),
          age_range: trimmed(60),
          description: trimmed(600),
        })
      )
      .max(8),
    secondary_beneficiaries: stringList(20, 160),
    inclusion_note: trimmed(800),
    geography_pilot_title: trimmed(240),
    geography_pilot_summary: trimmed(1500),
    geography_online_disclaimer: trimmed(1000),
    languages_stage_1: stringList(15, 80),
    languages_stage_2: stringList(15, 80),
    languages_disclaimer: trimmed(1000),
    stage_1_title: trimmed(200),
    stage_1_period: trimmed(160),
    stage_1_summary: trimmed(1000),
    stage_1_items: stringList(25, 240),
    stage_2_title: trimmed(200),
    stage_2_period: trimmed(160),
    stage_2_summary: trimmed(1000),
    stage_2_items: stringList(25, 240),
    stage_2_condition_note: trimmed(1000),
    safeguarding_commitments: stringList(20, 300),
    safeguarding_red_lines: stringList(20, 300),
    safeguarding_boundary_note: trimmed(1200),
    institutional_heading: trimmed(200),
    parent_initiative_note: trimmed(1000),
    host_organisation_note: trimmed(1000),
    collaborators: z
      .array(
        z.object({
          name: trimmed(200),
          role: trimmed(500),
          status_tag: trimmed(80),
        })
      )
      .max(20),
    collaborators_disclaimer: trimmed(1000),
    meal_intro: trimmed(1000),
    meal_areas: z
      .array(z.object({ title: trimmed(120), description: trimmed(500) }))
      .max(20),
    meal_disclaimer: trimmed(1000),
    update_categories: stringList(20, 100),
    faqs: z
      .array(z.object({ question: trimmed(300), answer: trimmed(1500) }))
      .max(30),
    contact: z.object({
      programme_name: trimmed(100),
      programme_meaning: trimmed(200),
      parent_initiative: trimmed(120),
      interim_host: trimmed(160),
      cac_number: trimmed(60),
      location: trimmed(160),
      official_email: trimmed(160),
    }),
  })
  .optional();

export const programmeSchema = z.object({
  name: trimmed(160).min(2, "Programme name is required"),
  slug: trimmed(90).optional(),
  tagline: trimmed(200),
  category: trimmed(160).optional().default(""),
  status_label: trimmed(160).optional().default(""),
  geographical_focus: trimmed(240).optional().default(""),
  cta_label: trimmed(60).optional().default("Explore Programme"),
  description: trimmed(6000),
  objectives: stringList(20, 300),
  target_audience: trimmed(400),
  cover_image: imageRef.transform((v) => (v === "" ? null : v)),
  gallery: z.array(imageRef).max(24).transform((a) => a.filter(Boolean)),
  media_ids: z.array(trimmed(60)).max(40),
  activities: z
    .array(
      z.object({
        title: trimmed(200),
        date: z.union([dateish, z.null()]).transform((v) => v ?? null),
        description: trimmed(1000),
      })
    )
    .max(50)
    .transform((a) => a.filter((x) => x.title)),
  partner_ids: z.array(trimmed(60)).max(40),
  lga_ids: z.array(trimmed(40)).max(27),
  status: z.enum(["planned", "ongoing", "completed", "paused"]),
  accent: z.enum(["cobalt", "sun", "teal", "coral", "violet"]),
  published_at: z.string().trim().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid publication date"),
  is_published: z.boolean(),
  lura_profile: luraProfileSchema,
  revision_note: trimmed(240).optional().default(""),
});

export const partnerSchema = z.object({
  name: trimmed(160).min(2, "Organisation name is required"),
  logo_url: imageRef.transform((v) => (v === "" ? null : v)),
  logo_permission: z.boolean(),
  description: trimmed(1200),
  relationship: z.enum(["current", "previous", "institutional"]),
  partnership_type: trimmed(120),
  period_start: dateish,
  period_end: dateish,
  website_url: optionalUrl.transform((v) => (v === "" ? null : v)),
  is_published: z.boolean(),
  order: z.number().int().min(0).max(9999),
});

export const lgaSchema = z.object({
  coverage_override: z.enum(["auto", "active", "developing", "not_covered"]),
  lead_advocate_id: trimmed(60).nullable().transform((v) => v || null),
  summary: trimmed(1500),
});

export const stateSchema = z.object({
  coverage_override: z.enum(["auto", "active", "developing", "not_covered"]),
  coordinator_advocate_id: trimmed(60).nullable().transform((v) => v || null),
  coordinator_name: trimmed(120).default(""),
  coordinator_title: trimmed(120).default("State Coordinator"),
  summary: trimmed(1500).default(""),
  local_representation: trimmed(400).default(""),
});

export const executiveDirectorSchema = z.object({
  full_name: trimmed(140).min(2, "Full name is required"),
  designation: trimmed(140).min(2, "Official designation is required"),
  photo_url: imageRef.transform((v) => (v === "" ? null : v)),
  welcome_heading: trimmed(160).min(2, "Welcome heading is required"),
  welcome_message: trimmed(4000).min(10, "Welcome message is required"),
  biography: trimmed(8000),
  leadership_philosophy: trimmed(3000),
  vision_for_wrv: trimmed(3000),
  professional_background: trimmed(4000),
  experience_and_achievements: stringList(25, 400),
  quote: trimmed(320),
  popup_enabled: z.boolean(),
  popup_frequency: z.enum(["session", "visitor"]),
  popup_delay_ms: z.number().int().min(0).max(10000).default(900),
  is_placeholder: z.boolean().default(false),
});

export const statSchema = z.object({
  id: trimmed(40),
  label: trimmed(60).min(1),
  value: z.number().int().min(0).max(1_000_000_000).nullable(),
  suffix: trimmed(8),
  source: z.enum(["manual", "auto_advocates", "auto_lgas", "auto_media", "auto_programmes", "auto_languages"]),
  description: trimmed(160),
  visible: z.boolean(),
  order: z.number().int().min(0).max(99),
});
export const statsSchema = z.array(statSchema).max(12);

export const enquiryUpdateSchema = z.object({
  status: z.enum(["new", "in_review", "responded", "archived"]),
  internal_notes: trimmed(3000),
});

export const publicEnquirySchema = z.object({
  type: z.enum(["support", "general", "partnership", "media"]),
  full_name: trimmed(120).min(2, "Please enter your full name"),
  organisation: trimmed(160).default(""),
  email: z.string().trim().email("Please enter a valid email address").max(200),
  support_type: trimmed(80).default(""),
  subject: trimmed(200).default(""),
  message: trimmed(4000).min(10, "Please write a short message (at least 10 characters)"),
  website: z.string().max(0).optional(), // honeypot — must stay empty
  consent: z.literal(true, { errorMap: () => ({ message: "Please confirm we may use your details to respond." }) }),
});

export const publicApplicationSchema = z
  .object({
    full_name: trimmed(120).min(2, "Please enter your full name"),
    email: z.string().trim().email("Please enter a valid email address").max(200),
    phone: trimmed(40).default(""),
    state_id: trimmed(40).default("borno"),
    lga_id: trimmed(60).default("maiduguri"),
    education_stage: z.enum(["secondary", "undergraduate", "graduate", "postgraduate", "vocational", "other"]),
    interests: stringList(15, 60).refine((a) => a.length > 0, "Please select at least one advocacy interest"),
    languages: stringList(12, 40),
    motivation: trimmed(3000).min(20, "Please tell us why you want to join WE RISE VOICES (at least 20 characters)"),
    experience: trimmed(3000).default(""),
    is_minor: z.boolean().default(false),
    guardian_name: trimmed(120).default(""),
    guardian_consent_confirmed: z.boolean().default(false),
    consent_agreed: z.literal(true, {
      errorMap: () => ({ message: "Please confirm your commitment to responsible advocacy and consent." }),
    }),
    website: z.string().max(0).optional(), // honeypot
  })
  .refine((d) => !d.is_minor || (d.guardian_consent_confirmed && d.guardian_name.trim().length >= 2), {
    message: "Applicants under 18 must provide a parent or legal guardian's name and confirmation.",
    path: ["guardian_name"],
  });

export const applicationUpdateSchema = z.object({
  status: z.enum(["pending", "reviewing", "approved", "declined", "converted"]),
  admin_notes: trimmed(3000).default(""),
});

export const eventSchema = z.object({
  title: trimmed(180).min(2, "Event title is required"),
  slug: trimmed(90).optional(),
  summary: trimmed(360).min(5, "Short summary is required"),
  description: trimmed(6000).default(""),
  category: trimmed(80).min(2, "Category is required"),
  start_date: z.string().trim().refine((v) => !Number.isNaN(Date.parse(v)), "Valid start date is required"),
  end_date: dateish,
  location_label: trimmed(180).min(2, "Location is required"),
  state_id: trimmed(40).default("borno"),
  lga_id: trimmed(40).nullable().transform((v) => v || null),
  cover_image: imageRef.transform((v) => (v === "" ? null : v)),
  registration_open: z.boolean().default(true),
  registration_url: optionalUrl.transform((v) => (v === "" ? null : v)),
  attendance_count: z.number().int().min(0).max(1_000_000).nullable().default(null),
  status: z.enum(["upcoming", "ongoing", "completed", "cancelled"]).default("upcoming"),
  is_published: z.boolean().default(true),
  advocate_ids: z.array(trimmed(60)).max(40).optional().default([]),
  summary_ha: trimmed(600).optional().default(""),
  summary_kr: trimmed(600).optional().default(""),
});

const resourceFileRef = z
  .string()
  .trim()
  .max(600)
  .refine(
    (v) => /^\/(media\/uploads|images|brand)\/[A-Za-z0-9._\/-]+$/.test(v) || /^https?:\/\//i.test(v),
    "Provide a valid uploaded file path or https:// URL"
  );

export const resourceSchema = z.object({
  title: trimmed(180).min(2, "Resource title is required"),
  slug: trimmed(90).optional(),
  summary: trimmed(1000).min(5, "Short description is required"),
  summary_ha: trimmed(1000).optional().default(""),
  summary_kr: trimmed(1000).optional().default(""),
  category: z.enum([
    "Press Kit",
    "Annual Report",
    "Policy Brief",
    "Safeguarding & Governance",
    "Toolkit",
    "Research",
    "Other",
  ]),
  language: trimmed(40).default("English"),
  file_url: resourceFileRef,
  file_type: z.enum(["PDF", "DOCX", "ZIP", "IMAGE", "LINK"]).default("PDF"),
  file_size_label: trimmed(40).default(""),
  published_at: z.string().trim().refine((v) => !Number.isNaN(Date.parse(v)), "Valid date is required"),
  featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

export const galleryPhotoSchema = z.object({
  id: trimmed(60).optional(),
  url: imageRef.refine((v) => v.length > 0, "Photo URL is required"),
  caption: trimmed(300).default(""),
  credit: trimmed(120).default(""),
});

export const gallerySchema = z.object({
  title: trimmed(180).min(2, "Album title is required"),
  slug: trimmed(90).optional(),
  summary: trimmed(1200).default(""),
  event_date: z.string().trim().refine((v) => !Number.isNaN(Date.parse(v)), "Valid date is required"),
  lga_id: trimmed(40).nullable().transform((v) => v || null),
  programme_id: trimmed(60).nullable().transform((v) => v || null),
  advocate_ids: z.array(trimmed(60)).max(40).default([]),
  photos: z.array(galleryPhotoSchema).min(1, "Add at least one photo to the gallery").max(30),
  is_published: z.boolean().default(true),
});

export const publicEventRsvpSchema = z.object({
  full_name: trimmed(120).min(2, "Please enter your full name"),
  email: z.string().trim().email("Please enter a valid email address").max(200),
  organisation: trimmed(160).default(""),
  lga_or_city: trimmed(120).default(""),
  website: z.string().max(0).optional(),
});

const emailOrEmpty = z.string().trim().max(200).refine((v) => v === "" || z.string().email().safeParse(v).success, "Invalid email");

export const settingsSchema = z.object({
  hero: z.object({
    eyebrow: trimmed(120),
    headline: trimmed(120).min(2),
    headline_accent: trimmed(120),
    description: trimmed(500),
    primary_cta_label: trimmed(40),
    secondary_cta_label: trimmed(40),
    background_image: imageRef,
    background_video_url: optionalUrl,
  }),
  about: z.object({
    intro: trimmed(1200),
    who_we_are: trimmed(1500),
    what_we_do: trimmed(1500),
    why_we_exist: trimmed(1500),
    approach: trimmed(1500),
    storytelling: trimmed(1500),
  }),
  mission: trimmed(800).min(10),
  vision: trimmed(800).min(10),
  philosophy: z.object({
    title: trimmed(80),
    body: trimmed(2000),
    principles: z.array(z.object({ title: trimmed(60), description: trimmed(400) })).max(8),
  }),
  values: z.array(z.object({ title: trimmed(60), description: trimmed(400), icon: trimmed(40) })).max(12),
  map: z.object({ title: trimmed(120), subtitle: trimmed(300) }),
  contact: z.object({
    general_email: emailOrEmpty,
    partnership_email: emailOrEmpty,
    media_email: emailOrEmpty,
    phone: trimmed(40),
    location: trimmed(160),
    response_note: trimmed(300),
  }),
  socials: z.array(social).max(10).transform((a) => a.filter((s) => s.url)),
  support: z.object({
    intro: trimmed(1500),
    collaboration_steps: z.array(z.object({ title: trimmed(80), description: trimmed(400) })).max(8),
    support_types: stringList(20, 80),
    financial_enabled: z.boolean(),
    financial_details: trimmed(1500),
    financial_verified_note: trimmed(300),
  }),
  parent_org: z.object({ name: trimmed(160), description: trimmed(1500), website: optionalUrl }),
  seo: z.object({ site_title: trimmed(80), default_description: trimmed(300), keywords: stringList(30, 60) }),
  media_categories: stringList(20, 60).refine((a) => a.length > 0, "At least one category is required"),
  media_languages: stringList(20, 40),
  interest_options: stringList(40, 60),
  show_sample_badges: z.boolean(),
  notifications: z
    .object({
      enabled: z.boolean().default(false),
      recipient_email: emailOrEmpty.default(""),
      notify_on_enquiries: z.boolean().default(true),
      notify_on_applications: z.boolean().default(true),
      notify_on_event_rsvps: z.boolean().default(false),
      webhook_url: optionalUrl.default(""),
    })
    .optional(),
  whatsapp: z
    .object({
      enabled: z.boolean().default(false),
      channel_url: optionalUrl.default(""),
      title: trimmed(120).default("Follow WE RISE VOICES on WhatsApp"),
      description: trimmed(400).default(""),
    })
    .optional(),
  images: z
    .object({
      hero_background: imageRef.default("/images/hero-voices.jpg"),
      hero_spotlight: imageRef.default("/images/recording.jpg"),
      home_storytelling: imageRef.default("/images/storytelling.jpg"),
      home_workshop: imageRef.default("/images/workshop.jpg"),
      home_dialogue: imageRef.default("/images/dialogue.jpg"),
      about_banner: imageRef.default("/images/dialogue.jpg"),
      support_banner: imageRef.default("/images/mentorship.jpg"),
      default_media_thumbnail: imageRef.default("/images/studio.jpg"),
      default_programme_cover: imageRef.default("/images/borno-sunrise.jpg"),
    })
    .optional(),
});

export const siteImagesUpdateSchema = z.object({
  images: z.object({
    hero_background: imageRef.default("/images/hero-voices.jpg"),
    hero_spotlight: imageRef.default("/images/recording.jpg"),
    home_storytelling: imageRef.default("/images/storytelling.jpg"),
    home_workshop: imageRef.default("/images/workshop.jpg"),
    home_dialogue: imageRef.default("/images/dialogue.jpg"),
    about_banner: imageRef.default("/images/dialogue.jpg"),
    support_banner: imageRef.default("/images/mentorship.jpg"),
    default_media_thumbnail: imageRef.default("/images/studio.jpg"),
    default_programme_cover: imageRef.default("/images/borno-sunrise.jpg"),
  }),
  sync_legacy_ai_refs: z.boolean().default(true),
});

export const userCreateSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  full_name: trimmed(120).min(2),
  role: z.enum(["super_admin", "content_editor", "advocate_manager", "viewer"]),
  password: z.string().min(10).max(200),
});

export const userUpdateSchema = z.object({
  full_name: trimmed(120).min(2),
  role: z.enum(["super_admin", "content_editor", "advocate_manager", "viewer"]),
  is_active: z.boolean(),
  password: z.string().max(200).optional(),
});

export function zodMessage(err: z.ZodError): string {
  const first = err.issues[0];
  if (!first) return "Invalid input.";
  const where = first.path.length ? `${first.path.join(".")}: ` : "";
  return `${where}${first.message}`;
}
