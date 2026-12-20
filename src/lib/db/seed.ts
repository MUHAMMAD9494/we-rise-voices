import type {
  Advocate,
  Database,
  ExecutiveDirectorProfile,
  GeopoliticalZone,
  Lga,
  MediaItem,
  Partner,
  Programme,
  SiteSettings,
  Stat,
  StateRecord,
} from "../types";
import mapData from "@/data/borno-map.json";
import nigeriaMaps from "@/data/nigeria-maps.json";

/**
 * Initial datastore.
 * - Organisational statements (mission, vision, philosophy, values) come from the
 *   approved WE RISE VOICES brief.
 * - NO statistics, email addresses, partners or payment details are invented.
 * - Demonstration records are flagged `is_sample: true`, carry a visible "Sample"
 *   badge on the public site, and can be removed in one click from
 *   Admin → Content → Sample content.
 */

const now = () => new Date().toISOString();

export const DEFAULT_SETTINGS: SiteSettings = {
  hero: {
    eyebrow: "Youth-led advocacy · Borno State, Nigeria",
    headline: "From Local Voices to",
    headline_accent: "Global Impact.",
    description:
      "Empowering young people to amplify meaningful voices, advance human rights, promote responsible advocacy, and contribute to positive social change.",
    primary_cta_label: "Discover Our Work",
    secondary_cta_label: "Meet Our Advocates",
    background_image: "/images/hero-voices.jpg",
    background_video_url: "",
  },
  about: {
    intro:
      "WE RISE VOICES is a youth-led advocacy, storytelling and community engagement platform, rooted in Borno State and built to carry young people's perspectives from their communities to the rooms where decisions are made.",
    who_we_are:
      "A growing network of young advocates, storytellers and community mobilisers from across Borno State's Local Government Areas, supported by the creative and production expertise of MBG Dynamic Production Limited.",
    what_we_do:
      "We train young people in responsible advocacy and digital storytelling, produce community-centred videos and campaigns, convene constructive dialogue, and document the realities, ideas and aspirations of young people.",
    why_we_exist:
      "Too often, decisions that shape young lives are made without young people in the room. We exist so that informed, credible youth voices are heard — locally, nationally and globally — and so that communities are part of their own story.",
    approach:
      "Our advocacy is evidence-informed, non-partisan and solutions-focused. We listen first, verify facts, work with communities rather than about them, and engage institutions as partners in progress.",
    storytelling:
      "We tell stories with consent, dignity and accuracy. We protect the identities of vulnerable people, never sensationalise suffering, and give contributors control over how their stories are shared.",
  },
  mission:
    "To empower young people to become responsible voices for positive social change through advocacy, storytelling, education, digital engagement, and community participation.",
  vision:
    "A society where young people are informed, empowered, and actively contributing to a more inclusive, just, and accountable world.",
  philosophy: {
    title: "Amplify, Not Attack.",
    body:
      "WE RISE VOICES believes in constructive advocacy, responsible communication, factual storytelling, and creating space for meaningful conversations. We raise concerns without destroying bridges, challenge ideas without attacking people, and amplify solutions as loudly as we name problems.",
    principles: [
      { title: "Evidence-informed", description: "We verify before we amplify. Our advocacy is grounded in facts, lived experience and credible sources." },
      { title: "Non-partisan", description: "We serve communities, not political interests. Our platform is open to constructive voices from every background." },
      { title: "Constructive", description: "We critique ideas, not individuals, and always pair a concern with a pathway to a solution." },
      { title: "Dignified", description: "We protect the dignity, privacy and safety of every person whose story we carry." },
    ],
  },
  values: [
    { title: "Integrity", description: "We are honest in what we say, consistent in what we do, and accurate in every story we tell.", icon: "ShieldCheck" },
    { title: "Accountability", description: "We hold ourselves to the standards we advocate for, and report openly on our work.", icon: "Scale" },
    { title: "Inclusivity", description: "Every gender, ability, language and community deserves a seat and a voice.", icon: "Users" },
    { title: "Human Dignity", description: "Every person is more than their circumstances. We tell stories that honour that.", icon: "HeartHandshake" },
    { title: "Responsible Advocacy", description: "Amplify, not attack — constructive, factual and solutions-focused engagement.", icon: "Megaphone" },
    { title: "Youth Leadership", description: "Young people are not only the future; they are leading change today.", icon: "Sunrise" },
    { title: "Transparency", description: "Clear about who we are, who supports us and how decisions are made.", icon: "Eye" },
    { title: "Collaboration", description: "Lasting change is built together — with communities, institutions and partners.", icon: "Handshake" },
  ],
  map: {
    title: "Our Advocates Across Borno State",
    subtitle: "Discover the young voices representing their communities across Borno State.",
  },
  contact: {
    general_email: "",
    partnership_email: "",
    media_email: "",
    phone: "",
    location: "Maiduguri, Borno State, Nigeria",
    response_note: "We aim to respond to every enquiry within five working days.",
  },
  socials: [],
  support: {
    intro:
      "Support for WE RISE VOICES goes far beyond money. Institutions, professionals and organisations can strengthen young voices through expertise, equipment, mentorship, research, partnership and logistics.",
    collaboration_steps: [
      { title: "Start a conversation", description: "Share your organisation's interests and the kind of support you can offer through the form below." },
      { title: "Explore alignment", description: "Our team reviews every enquiry and arranges a discovery conversation to understand shared goals." },
      { title: "Agree a framework", description: "We co-design a clear scope, safeguarding commitments and responsibilities — documented transparently." },
      { title: "Create impact together", description: "We deliver jointly, report progress openly and credit every partner appropriately." },
    ],
    support_types: [
      "Institutional Partnerships",
      "Technical Support",
      "Capacity Building",
      "Training and Mentorship",
      "Media and Production Support",
      "Equipment Support",
      "Logistics and Operational Support",
      "Research and Documentation",
      "Educational Resources",
      "Programme Collaboration",
      "Financial Support",
    ],
    financial_enabled: false,
    financial_details: "",
    financial_verified_note: "",
  },
  parent_org: {
    name: "MBG Dynamic Production Limited",
    description:
      "WE RISE VOICES is a programme of MBG Dynamic Production Limited, a Nigerian media, creative production and digital storytelling company. MBG provides institutional governance, production expertise and operational support to the programme.",
    website: "",
  },
  seo: {
    site_title: "WE RISE VOICES",
    default_description:
      "WE RISE VOICES is a youth-led advocacy, storytelling and community engagement platform across Borno State, Nigeria — From Local Voices to Global Impact.",
    keywords: [
      "WE RISE VOICES",
      "youth advocacy Nigeria",
      "Borno State youth",
      "responsible advocacy",
      "storytelling",
      "human rights",
      "Maiduguri",
      "MBG Dynamic Production Limited",
    ],
  },
  media_categories: [
    "Advocacy Videos",
    "Educational Campaigns",
    "Community Stories",
    "Documentaries",
    "Interviews",
    "Campaign Highlights",
    "Press and Publications",
  ],
  media_languages: ["English", "Hausa", "Kanuri", "Fulfulde", "Shuwa Arabic", "Babur/Bura"],
  interest_options: [
    "Education",
    "Human Rights",
    "Gender Equality",
    "Peacebuilding",
    "Climate & Environment",
    "Health & Wellbeing",
    "Digital Literacy",
    "Civic Participation",
    "Child Protection",
    "Youth Employment",
    "Disability Inclusion",
    "Media Literacy",
  ],
  show_sample_badges: true,
  notifications: {
    enabled: false,
    recipient_email: "",
    notify_on_enquiries: true,
    notify_on_applications: true,
    notify_on_event_rsvps: false,
    webhook_url: "",
  },
};

const STATS: Stat[] = [
  { id: "advocates", label: "Advocates", value: null, suffix: "", source: "auto_advocates", description: "Published, active youth advocates", visible: true, order: 1 },
  { id: "lgas", label: "LGAs Covered", value: null, suffix: "/27", source: "auto_lgas", description: "Local Government Areas with active advocates", visible: true, order: 2 },
  { id: "videos", label: "Videos Published", value: null, suffix: "", source: "auto_media", description: "Stories and campaigns in our media centre", visible: true, order: 3 },
  { id: "reach", label: "People Reached", value: null, suffix: "+", source: "manual", description: "Verified audience reach across platforms", visible: true, order: 4 },
  { id: "engagements", label: "Community Engagements", value: null, suffix: "", source: "manual", description: "Dialogues, sessions and outreach activities", visible: true, order: 5 },
  { id: "languages", label: "Languages Represented", value: null, suffix: "", source: "auto_languages", description: "Languages spoken across our advocate network", visible: true, order: 6 },
];

type SampleAdvocate = Pick<
  Advocate,
  "full_name" | "leadership" | "lga_id" | "education_stage" | "interests" | "languages" | "short_bio"
> & { minor?: boolean; featured?: boolean };

const SAMPLE_ADVOCATES: SampleAdvocate[] = [
  { full_name: "Aisha Modu Bukar", leadership: "lead", lga_id: "maiduguri", education_stage: "undergraduate", interests: ["Education", "Gender Equality", "Media Literacy"], languages: ["English", "Hausa", "Kanuri"], short_bio: "Mass communication student using short-form video to champion girls' education and responsible online conversation.", featured: true },
  { full_name: "Mohammed Lawan Goni", leadership: "advocate", lga_id: "maiduguri", education_stage: "graduate", interests: ["Youth Employment", "Digital Literacy"], languages: ["English", "Hausa", "Kanuri"], short_bio: "Computer science graduate training peers in digital skills and fact-checking before sharing.", featured: true },
  { full_name: "Fatima Kolo Grema", leadership: "lead", lga_id: "jere", education_stage: "undergraduate", interests: ["Health & Wellbeing", "Child Protection"], languages: ["English", "Hausa", "Kanuri"], short_bio: "Nursing student documenting community health stories and promoting safe, dignified storytelling.", featured: true },
  { full_name: "Hauwa Ibrahim Mshelia", leadership: "lead", lga_id: "biu", education_stage: "graduate", interests: ["Peacebuilding", "Civic Participation"], languages: ["English", "Hausa", "Babur/Bura"], short_bio: "Peace studies graduate facilitating youth dialogues that build bridges between communities.", featured: true },
  { full_name: "Yagana Mustapha Ali", leadership: "lead", lga_id: "monguno", education_stage: "undergraduate", interests: ["Education", "Human Rights"], languages: ["English", "Hausa", "Kanuri"], short_bio: "Education student telling stories of resilience and learning in the northern LGAs." },
  { full_name: "Abubakar Bulama Kachalla", leadership: "advocate", lga_id: "konduga", education_stage: "vocational", interests: ["Climate & Environment", "Youth Employment"], languages: ["English", "Hausa", "Kanuri"], short_bio: "Agricultural technician highlighting climate-smart farming and young people's livelihoods." },
  { full_name: "Joshua Dauda Bwala", leadership: "advocate", lga_id: "hawul", education_stage: "undergraduate", interests: ["Disability Inclusion", "Civic Participation"], languages: ["English", "Hausa", "Babur/Bura"], short_bio: "Political science student advocating for accessible public spaces and inclusive participation." },
  { full_name: "Zainab Abba Kolo", leadership: "advocate", lga_id: "bama", education_stage: "secondary", interests: ["Education", "Child Protection"], languages: ["Hausa", "Kanuri", "English"], short_bio: "Secondary school student and young storyteller passionate about every child's right to learn.", minor: true },
  { full_name: "Babagana Umar Ngamdu", leadership: "advocate", lga_id: "gwoza", education_stage: "undergraduate", interests: ["Peacebuilding", "Media Literacy"], languages: ["English", "Hausa", "Kanuri"], short_bio: "Journalism student producing community radio-style stories on recovery and return." },
];

function buildAdvocates(lgaName: (id: string) => string): Advocate[] {
  return SAMPLE_ADVOCATES.map((s, i) => {
    const slug = s.full_name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const ts = now();
    return {
      id: `adv_sample_${i + 1}`,
      slug,
      code: `WRV-BO-${String(i + 1).padStart(4, "0")}`,
      full_name: s.full_name,
      position: s.leadership === "lead" ? `Lead Advocate, ${lgaName(s.lga_id)}` : "Youth Advocate",
      leadership: s.leadership,
      lga_id: s.lga_id,
      state: "Borno State",
      short_bio: s.short_bio,
      biography: `${s.short_bio} [Sample biography — replace with the advocate's approved biography.] As a WE RISE VOICES advocate in ${lgaName(s.lga_id)}, ${s.full_name.split(" ")[0]} contributes to responsible, evidence-informed storytelling and constructive community dialogue, guided by the platform's philosophy: Amplify, Not Attack.`,
      education_stage: s.education_stage,
      interests: s.interests,
      languages: s.languages,
      show_languages: true,
      photo_url: null,
      photo_public: !s.minor,
      contributions: [
        "Participated in WE RISE VOICES responsible advocacy orientation (sample)",
        "Contributed to community storytelling content (sample)",
      ],
      socials: [],
      socials_approved: false,
      status: "active",
      is_published: true,
      is_restricted: false,
      featured: Boolean(s.featured),
      joined_on: null,
      consent: {
        consent_obtained: true,
        consent_date: null,
        is_minor: Boolean(s.minor),
        guardian_consent: Boolean(s.minor),
        notes: "Sample record — no real consent on file.",
      },
      is_sample: true,
      created_at: ts,
      updated_at: ts,
    };
  });
}

function buildMedia(): MediaItem[] {
  const items: Array<Partial<MediaItem> & Pick<MediaItem, "title" | "description" | "category" | "thumbnail_url">> = [
    { title: "Amplify, Not Attack: Our Philosophy Explained", description: "A short introduction to how WE RISE VOICES approaches advocacy — constructive, factual and focused on solutions.", category: "Advocacy Videos", thumbnail_url: "/images/recording.jpg", featured: true, programme_id: "prg_sample_1" },
    { title: "Stories From the Courtyard", description: "Young storytellers sit with elders to document memories, wisdom and hopes for the next generation.", category: "Community Stories", thumbnail_url: "/images/storytelling.jpg", lga_id: "maiduguri", programme_id: "prg_sample_2" },
    { title: "Before You Share: A Youth Guide to Verifying Information", description: "An educational explainer on checking sources and avoiding the spread of misinformation.", category: "Educational Campaigns", thumbnail_url: "/images/workshop.jpg", format: "short" },
    { title: "Young Voices in Dialogue", description: "Highlights from a youth community dialogue on participation, peace and opportunity.", category: "Campaign Highlights", thumbnail_url: "/images/dialogue.jpg", lga_id: "biu" },
    { title: "Rising With the Sun: Borno's Next Generation", description: "A documentary portrait of young people shaping the future of their communities.", category: "Documentaries", thumbnail_url: "/images/borno-sunrise.jpg" },
    { title: "Mentorship Matters", description: "Advocates reflect on what they have learned from mentors and how they pass it on.", category: "Interviews", thumbnail_url: "/images/mentorship.jpg", programme_id: "prg_sample_3" },
  ];
  return items.map((m, i) => {
    const ts = now();
    return {
      id: `med_sample_${i + 1}`,
      slug: m.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      title: m.title,
      description: `${m.description} [Sample entry — add the published video link in Admin → Media.]`,
      thumbnail_url: m.thumbnail_url,
      video_url: "",
      platform: "youtube",
      category: m.category,
      language: "English",
      format: m.format ?? "long",
      published_at: ts,
      programme_id: m.programme_id ?? null,
      lga_id: m.lga_id ?? null,
      advocate_ids: [],
      featured: Boolean(m.featured),
      is_published: true,
      is_sample: true,
      created_at: ts,
      updated_at: ts,
    };
  });
}

function buildProgrammes(): Programme[] {
  const base: Array<Pick<Programme, "name" | "tagline" | "description" | "objectives" | "target_audience" | "cover_image" | "status" | "accent">> = [
    {
      name: "Amplify Series",
      tagline: "Responsible digital advocacy, one story at a time.",
      description: "A digital campaign series in which trained advocates produce short, evidence-informed videos on issues affecting young people — always pairing a concern with a constructive solution.",
      objectives: ["Train advocates in ethical digital storytelling", "Publish constructive, fact-checked advocacy content", "Model respectful online engagement"],
      target_audience: "Young people aged 15–30 across Borno State and online audiences",
      cover_image: "/images/recording.jpg",
      status: "planned",
      accent: "cobalt",
    },
    {
      name: "Community Voices Storytelling Lab",
      tagline: "Communities telling their own stories, with dignity.",
      description: "A hands-on lab where young people learn interviewing, filming and consent-centred storytelling, then document community stories alongside elders and local leaders.",
      objectives: ["Build practical media production skills", "Embed consent and safeguarding in storytelling", "Create an archive of community narratives"],
      target_audience: "Youth storytellers, community leaders and elders",
      cover_image: "/images/storytelling.jpg",
      status: "planned",
      accent: "sun",
    },
    {
      name: "Youth Advocacy Fellowship",
      tagline: "Mentorship for the next generation of civic leaders.",
      description: "A structured mentorship pathway connecting emerging advocates with experienced professionals in law, media, development and public service.",
      objectives: ["Pair advocates with professional mentors", "Strengthen research and policy literacy", "Develop leadership and public speaking"],
      target_audience: "Emerging advocates, students and young graduates",
      cover_image: "/images/mentorship.jpg",
      status: "planned",
      accent: "teal",
    },
  ];
  return base.map((p, i) => {
    const ts = now();
    return {
      id: `prg_sample_${i + 1}`,
      slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      ...p,
      description: `${p.description} [Sample programme — replace with approved programme details.]`,
      gallery: [],
      media_ids: [],
      activities: [
        { title: "Programme design & stakeholder consultation (sample)", date: null, description: "Placeholder activity — replace with verified activities." },
      ],
      partner_ids: [],
      lga_ids: [],
      published_at: ts,
      is_published: true,
      is_sample: true,
      created_at: ts,
      updated_at: ts,
    };
  });
}

function buildPartners(): Partner[] {
  const base: Array<Pick<Partner, "name" | "description" | "relationship" | "partnership_type">> = [
    { name: "Sample Partner — Civil Society Network", description: "Placeholder entry showing how a current partner is presented. Replace with a verified partner and approved description.", relationship: "current", partnership_type: "Programme Collaboration" },
    { name: "Sample Partner — Media Foundation", description: "Placeholder entry showing how a current technical partner is presented.", relationship: "current", partnership_type: "Media and Production Support" },
    { name: "Sample Partner — Youth Development Agency", description: "Placeholder entry showing how a previous partner is presented.", relationship: "previous", partnership_type: "Capacity Building" },
    { name: "Sample Institution — University Department", description: "Placeholder entry showing an institutional collaboration (consultation or technical engagement).", relationship: "institutional", partnership_type: "Research and Documentation" },
  ];
  return base.map((p, i) => {
    const ts = now();
    return {
      id: `prt_sample_${i + 1}`,
      ...p,
      logo_url: null,
      logo_permission: false,
      period_start: null,
      period_end: null,
      website_url: null,
      is_published: true,
      is_sample: true,
      order: i + 1,
      created_at: ts,
      updated_at: ts,
    };
  });
}

export function buildInitialStates(): StateRecord[] {
  const ts = now();
  return nigeriaMaps.national.states.map((s) => ({
    id: s.slug,
    name: s.name,
    official_name: s.officialName,
    abbr: s.abbr,
    zone: s.zone as GeopoliticalZone,
    coverage_override: "auto",
    coordinator_advocate_id: null,
    coordinator_name: "",
    coordinator_title: "State Coordinator",
    summary:
      s.slug === "borno"
        ? "Borno State is the founding operational home of WE RISE VOICES, spanning all 27 Local Government Areas with youth-led advocacy, storytelling, and constructive community engagement."
        : "",
    local_representation:
      s.slug === "borno" ? "27 Local Government Areas mapped and actively tracked" : "",
    updated_at: ts,
  }));
}

export function buildInitialExecutiveDirector(): ExecutiveDirectorProfile {
  return {
    full_name: "[Executive Director — Full Name Pending Approval]",
    designation: "Executive Director, WE RISE VOICES",
    photo_url: null,
    welcome_heading: "A Personal Welcome from Our Executive Director",
    welcome_message: `Welcome to WE RISE VOICES.

It is a pleasure to welcome you to our digital home, a platform built on the belief that every voice matters and that young people have an important role to play in shaping a more inclusive, informed, and just society.

Through responsible advocacy, storytelling, education, and community engagement, we are working to create opportunities for young people to contribute meaningfully to positive social change.

As you explore our platform, I invite you to discover our work, meet our advocates, and become part of a growing network committed to amplifying voices that deserve to be heard.

Thank you for visiting WE RISE VOICES.

Together, let us move from local voices to global impact.`,
    biography:
      "[Approved Executive Director biography placeholder — update from Admin Dashboard → Executive Director. Do not publish unverified biographical details. This section will present the Executive Director's personal background, institutional stewardship of WE RISE VOICES under MBG Dynamic Production Limited, and dedication to empowering young voices across Borno State and Nigeria.]",
    leadership_philosophy:
      "[Leadership philosophy placeholder — update in Admin → Executive Director. Rooted in the WE RISE VOICES principle of 'Amplify, Not Attack.', our leadership approach prioritises listening, youth agency, institutional accountability, and dignified collaboration.]",
    vision_for_wrv:
      "[Vision statement placeholder — update in Admin → Executive Director. Building a credible, locally rooted youth advocacy ecosystem starting in Borno State's 27 LGAs and scaling responsibly across North-East Nigeria, the nation, and international dialogues.]",
    professional_background:
      "[Approved professional background placeholder — update in Admin → Executive Director once verified profile details are supplied.]",
    experience_and_achievements: [
      "[Verified experience / milestone placeholder 1 — replace in Admin → Executive Director]",
      "[Verified experience / milestone placeholder 2 — replace in Admin → Executive Director]",
      "[Verified experience / milestone placeholder 3 — replace in Admin → Executive Director]",
    ],
    quote: "Together, let us move from local voices to global impact.",
    popup_enabled: true,
    popup_frequency: "session",
    popup_delay_ms: 900,
    is_placeholder: true,
    updated_at: now(),
  };
}

export function buildSeed(admin: { email: string; passwordHash: string }): Database {
  const ts = now();
  const lgas: Lga[] = mapData.lgas.map((l) => ({
    id: l.slug,
    name: l.name,
    official_name: l.officialName,
    state: "Borno State",
    coverage_override: ["damboa", "mafa", "kaga"].includes(l.slug) ? "developing" : "auto",
    lead_advocate_id: null,
    summary: "",
    is_sample_override: ["damboa", "mafa", "kaga"].includes(l.slug),
    updated_at: ts,
  }));
  const lgaName = (id: string) => lgas.find((l) => l.id === id)?.name ?? id;
  const advocates = buildAdvocates(lgaName);
  for (const a of advocates) {
    if (a.leadership === "lead") {
      const l = lgas.find((x) => x.id === a.lga_id);
      if (l) l.lead_advocate_id = a.id;
    }
  }
  return {
    version: 2,
    settings: structuredClone(DEFAULT_SETTINGS),
    executive_director: buildInitialExecutiveDirector(),
    stats: structuredClone(STATS),
    states: buildInitialStates(),
    lgas,
    advocates,
    media: buildMedia(),
    programmes: buildProgrammes(),
    partners: buildPartners(),
    enquiries: [],
    applications: [],
    events: [],
    resources: [],
    galleries: [],
    analytics: {
      qr_scans_total: 0,
      qr_scans_by_code: {},
      lga_views: {},
      resource_downloads_total: 0,
      updated_at: ts,
    },
    users: [
      {
        id: "usr_super_admin",
        email: admin.email,
        full_name: "Super Administrator",
        role: "super_admin",
        password_hash: admin.passwordHash,
        is_active: true,
        created_at: ts,
        last_login_at: null,
      },
    ],
    audit_logs: [
      {
        id: "log_init",
        at: ts,
        user_id: null,
        user_email: "system",
        action: "INITIALISE",
        entity: "system",
        entity_id: null,
        summary: "Datastore initialised with WE RISE VOICES base content and clearly flagged sample records.",
      },
    ],
    counters: { advocate_code: advocates.length },
  };
}
