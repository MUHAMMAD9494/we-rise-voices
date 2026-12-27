import type { LuraProgrammeContent, ProgrammeActivity } from "./types";

/**
 * Approved institutional content model for:
 * LURA – Listen, Understand, Refer and Assist
 * A Digital Child Safety, Online Child Sexual Exploitation and Abuse (OCSEA)
 * Prevention & Safe Statutory Signposting Programme for Borno State, Nigeria.
 *
 * Strictly adheres to safeguarding and accuracy principles:
 * - Zero unsupported local prevalence statistics
 * - Zero invented impact metrics or beneficiary counts
 * - Zero unverified emergency hotlines or public abuse-reporting forms
 * - Accurate prospective collaborator designations (no implied MOUs)
 * - Accurate MMC & Jere initial pilot geography
 * - Accurate Stage 1 & Stage 2 language roadmap (incl. Babur/Bura in Stage 2)
 */

export const LURA_UPDATE_CATEGORIES = [
  "LURA Announcements",
  "Digital Safety Awareness",
  "Educational Videos",
  "Programme Milestones",
  "Approved Publications",
  "Community Engagement Updates",
  "Institutional Consultation Updates",
] as const;

export const LURA_DEFAULT_OBJECTIVES: string[] = [
  "Increase children's understanding of digital safety.",
  "Strengthen awareness of online grooming and exploitation.",
  "Help children recognise unsafe online situations.",
  "Equip parents and caregivers with practical prevention knowledge.",
  "Improve teacher and school awareness of online child protection.",
  "Promote responsible institutional collaboration.",
  "Strengthen access to verified protection and referral pathways.",
  "Promote safer digital participation among children and adolescents.",
  "Develop accessible educational resources in relevant local languages.",
];

export const LURA_DEFAULT_ACTIVITIES: ProgrammeActivity[] = [
  {
    title: "Digital Safety Educational Videos",
    date: null,
    description:
      "Age-appropriate, culturally resonant prevention videos equipping children, adolescents, and families with practical online safety habits.",
  },
  {
    title: "Prevention Awareness Campaigns",
    date: null,
    description:
      "Structured public education campaigns addressing online grooming, intimate-image sextortion, cyberbullying, and digital impersonation.",
  },
  {
    title: "Parent and Caregiver Education",
    date: null,
    description:
      "Practical guidance helping parents and guardians recognise online warning signs, communicate openly with children, and seek verified support.",
  },
  {
    title: "Teacher and School Engagement",
    date: null,
    description:
      "Controlled awareness sessions and safeguarding briefings supporting educators and school administrators in promoting safer digital participation.",
  },
  {
    title: "Community Awareness Sessions",
    date: null,
    description:
      "Constructive dialogues with community leaders, families, and moderate religious and traditional leaders in proposed pilot locations.",
  },
  {
    title: "Digital Literacy and Online Child Protection Education",
    date: null,
    description:
      "Foundational digital citizenship modules tailored separately for ages 9–12, ages 13–17, and age 18 continuity transitions.",
  },
  {
    title: "Institutional Consultations",
    date: null,
    description:
      "Formal engagement with statutory child-protection authorities, regulatory institutions, and civil society stakeholders to align safeguarding standards.",
  },
  {
    title: "Capacity-Building and Training",
    date: null,
    description:
      "Structured safeguarding training, vetting, and prevention facilitation preparation for adult advocates and collaborating personnel.",
  },
  {
    title: "Safe Statutory Signposting",
    date: null,
    description:
      "Responsible signposting strictly to verified statutory and specialist child-protection service providers once verification and clearance conditions are met.",
  },
  {
    title: "Programme Research and Documentation",
    date: null,
    description:
      "Rapid Needs Assessment, learning documentation, and evidence-informed programme refinement grounded in safeguarding ethics.",
  },
];

export const DEFAULT_LURA_CONTENT: LuraProgrammeContent = {
  full_title: "LURA – Listen, Understand, Refer and Assist",
  official_subtitle:
    "A Digital Child Safety, Online Child Sexual Exploitation and Abuse (OCSEA) Prevention & Safe Statutory Signposting Programme for Borno State, Nigeria.",
  headline: "Protecting Children Through Digital Safety, Awareness and Prevention.",
  introduction_paragraphs: [
    "LURA is a child-centred digital safety and child-protection programme developed to strengthen awareness, prevention education and responsible institutional collaboration around risks children and adolescents encounter in digital environments.",
    "The programme focuses on preventing online grooming, online sexual exploitation, intimate-image sextortion, cyberbullying, digital impersonation and other forms of online harm.",
    "Through educational media, community awareness, caregiver engagement, institutional collaboration and safe statutory signposting, LURA aims to contribute to safer digital environments for children and adolescents in Borno State.",
    "LURA follows a prevention-first approach, prioritising awareness, education and institutional readiness before introducing controlled protection and referral activities.",
  ],
  why_exists_intro:
    "As mobile phones, social networks, messaging platforms and online games become increasingly part of everyday life for young people, protecting children in digital spaces has become an urgent shared responsibility for families, schools, institutions and communities.",
  why_exists_points: [
    {
      title: "Unsafe Digital Interactions",
      description:
        "Children and adolescents can encounter unverified strangers, coercive contacts and age-inappropriate spaces while learning, socialising or communicating online.",
    },
    {
      title: "Online Grooming & Manipulation",
      description:
        "Perpetrators deliberately build trust, secrecy or emotional dependence online to manipulate children and adolescents toward exploitation.",
    },
    {
      title: "Intimate-Image Sextortion",
      description:
        "Young people face risks of coercion, blackmail or non-consensual sharing involving real or manipulated intimate images.",
    },
    {
      title: "Cyberbullying & Digital Harassment",
      description:
        "Persistent online humiliation, threats and peer harassment can harm children's wellbeing, safety and educational participation.",
    },
    {
      title: "Digital Impersonation & Exploitation",
      description:
        "Fake accounts, stolen identities and deceptive online offers expose young users to fraud, reputational harm and online exploitation.",
    },
    {
      title: "Awareness Gaps & Trusted Adult Support",
      description:
        "Limited digital safety awareness among both children and caregivers makes it harder to recognise early warning signs or connect safely with appropriate protection services.",
    },
  ],
  why_exists_closing:
    "Protecting children online cannot rest on young people alone. LURA was developed to respond through prevention education, responsible public awareness, stronger caregiver and educator engagement, and coordinated collaboration between families, schools, statutory institutions and communities.",
  pillars: [
    {
      letter: "L",
      title: "LISTEN",
      description:
        "Encourage safe, respectful and non-judgmental listening to children's concerns, questions and digital safety needs.",
      safeguard_note:
        "Listening must never involve pressuring children to disclose private experiences publicly.",
    },
    {
      letter: "U",
      title: "UNDERSTAND",
      description:
        "Improve understanding of online risks, child protection, digital exploitation and practical prevention steps among children, caregivers, educators and community actors.",
    },
    {
      letter: "R",
      title: "REFER",
      description:
        "Promote safe, controlled signposting to appropriately verified statutory and specialist child-protection service providers.",
    },
    {
      letter: "A",
      title: "ASSIST",
      description:
        "Support prevention education, responsible institutional collaboration and informed access to appropriate protection pathways.",
    },
  ],
  pillars_boundary_note:
    "Important Scope Clarification: LURA is a prevention-first digital safety and signposting programme. LURA is not an investigative agency, an emergency hotline, or an independent case-management organisation.",
  primary_beneficiaries_summary: "Children and adolescents aged 9–17.",
  age_segments: [
    {
      label: "Foundational Digital Safety",
      age_range: "Ages 9–12",
      description:
        "Foundational, age-appropriate digital safety education introducing safe online habits, privacy boundaries and when to speak with a trusted adult.",
    },
    {
      label: "Adolescent Prevention & Digital Citizenship",
      age_range: "Ages 13–17",
      description:
        "More advanced adolescent-focused digital safety, online grooming and exploitation prevention, resisting coercion and sextortion, and responsible online participation.",
    },
    {
      label: "Transition & Continuity",
      age_range: "Age 18",
      description:
        "Transition and continuity-focused activities supporting older youth moving into adult digital responsibility and constructive peer awareness.",
    },
  ],
  secondary_beneficiaries: [
    "Parents and caregivers",
    "Teachers and school administrators",
    "Moderate religious and traditional leaders",
    "Relevant community leaders",
    "Vetted adult advocates",
    "Child-protection organisations",
  ],
  inclusion_note:
    "LURA promotes inclusive participation for girls and boys, children in urban and urban-IDP settings, and children with disabilities. The programme never publishes identifiable personal information about children.",
  geography_pilot_title:
    "Maiduguri Metropolitan Council (MMC) and Jere LGA, Borno State, Nigeria",
  geography_pilot_summary:
    "Maiduguri Metropolitan Council (MMC) and Jere Local Government Area in Borno State constitute the proposed initial field implementation locations for LURA. Focusing initially on these two adjacent urban and peri-urban LGAs enables rigorous safeguarding oversight, direct institutional consultation and thorough verification of statutory referral pathways.",
  geography_online_disclaimer:
    "Scope Accuracy Notice: Digital safety educational content published online may be accessible to audiences outside MMC and Jere, but online accessibility does not mean LURA has active field operations in other LGAs or across Borno, Adamawa and Yobe States. Expansion beyond the initial pilot areas will only be represented once formally verified.",
  languages_stage_1: ["Hausa", "Kanuri", "Shuwa Arab", "English"],
  languages_stage_2: ["Fulfulde", "Babur/Bura", "Gwoza"],
  languages_disclaimer:
    "Language Production Notice: This roadmap distinguishes Stage 1 (Year 1 priority languages) from Stage 2 (planned expansion languages, including Babur/Bura). Educational materials will only be announced as available once actually produced, reviewed and formally approved.",
  stage_1_title: "Stage 1: Prevention-First and Institutional Readiness",
  stage_1_period: "Proposed Period: January–March 2027 (90-Day Foundation Phase)",
  stage_1_summary:
    "LURA begins with a disciplined 90-day prevention and readiness phase establishing safeguarding governance, verified institutional pathways and culturally appropriate prevention content before any field protection or signposting activities commence.",
  stage_1_items: [
    "Development of prevention-focused educational content",
    "Digital safety awareness campaigns",
    "Parent and caregiver education",
    "Rapid Needs Assessment",
    "Institutional consultations",
    "Referral service verification",
    "Partner due diligence",
    "Safeguarding framework review",
    "Capacity-building and training requests",
    "Preparation for controlled implementation",
  ],
  stage_2_title:
    "Stage 2: Protection, Institutional Collaboration and Controlled Signposting",
  stage_2_period: "Proposed Period: Months 4–12 of Programme Roadmap (Conditional)",
  stage_2_summary:
    "Transition into Stage 2 occurs strictly subject to the verified completion of Stage 1 readiness gates, ensuring controlled, safe and accountable community delivery.",
  stage_2_items: [
    "Controlled school engagements",
    "Caregiver dialogues",
    "Community awareness sessions",
    "Verified referral directory development",
    "Institutional collaboration",
    "Trained and vetted adult advocates",
    "Monitoring, Evaluation, Accountability and Learning (MEAL)",
  ],
  stage_2_condition_note:
    "Readiness Gate Requirement: Stage 2 remains strictly conditional on successful completion of all required safeguarding, legal, referral-verification, training and institutional-clearance processes. Planned activities are not represented as completed.",
  safeguarding_commitments: [
    "Child safeguarding embedded across design, content and delivery",
    "Strict privacy and personal data protection",
    "Responsible, non-sensational digital storytelling",
    "Active prevention of secondary victimisation",
    "Disability inclusion across accessible materials and sessions",
    "Age-appropriate communication for children and adolescents",
    "Confidentiality in institutional coordination",
    "Safe, verified statutory referral and signposting practices",
    "Responsible, protocol-led handling of child-protection concerns",
  ],
  safeguarding_red_lines: [
    "No identifiable child survivor stories in programme publicity.",
    "No children under 18 who are survivors of abuse used in programme publicity.",
    "No collection or handling of child sexual abuse material.",
    "No independent investigations of abuse allegations.",
    "No public disclosure collection through comments or social media messages.",
    "No unverified referral telephone numbers.",
    "No misleading representation of LURA as an emergency response service.",
  ],
  safeguarding_boundary_note:
    "LURA is primarily prevention-focused and promotes appropriate institutional signposting. This website does not operate a public child abuse-reporting form, does not collect child disclosures online and does not publish unverified emergency numbers. Safeguarding policies and documents are published only after passing formal institutional review and approval.",
  institutional_heading: "Proposed Institutional Collaboration and Engagement",
  parent_initiative_note:
    "WE RISE VOICES is the parent CSR initiative under which LURA is situated, providing youth-led public awareness alignment, responsible storytelling values and grassroots community ethos.",
  host_organisation_note:
    "MBG Dynamic Production Limited (CAC Registration: RC 7955759) serves as the interim institutional host responsible for programme administration, educational media production and platform communications under its Corporate Social Responsibility (CSR) framework.",
  collaborators: [
    {
      name: "SCRAF",
      role: "Proposed legal and governance advisory collaboration.",
      status_tag: "Proposed Collaboration",
    },
    {
      name: "Care Reach Children Initiative",
      role: "Proposed community entry, field coordination and youth mobilisation collaboration.",
      status_tag: "Proposed Collaboration",
    },
    {
      name: "Jikar Magaji Foundation",
      role: "Prospective institutional supporter.",
      status_tag: "Prospective Supporter",
    },
    {
      name: "NAPTIP, NBC, Government Institutions & Child-Protection Stakeholders",
      role: "Institutional consultation and technical engagement, subject to the actual status of each engagement.",
      status_tag: "Institutional Consultation",
    },
  ],
  collaborators_disclaimer:
    "Transparency & Attribution Notice: Organisations listed above reflect proposed or prospective collaborations and institutional consultations only. Listing an organisation does not imply confirmed partnership status, endorsement, signed Memoranda of Understanding (MOUs) or financial commitments. Partner logos are never published without explicit written permission.",
  meal_intro:
    "LURA is designed around a structured Monitoring, Evaluation, Accountability and Learning (MEAL) framework to track programme quality, safeguarding adherence and real-world learning honestly.",
  meal_areas: [
    {
      title: "Programme Reach",
      description:
        "Documenting verified educational outreach across pilot communities and digital awareness channels without inflating figures.",
    },
    {
      title: "Educational Content Performance",
      description:
        "Assessing clarity, cultural appropriateness, language accessibility and engagement of prevention media.",
    },
    {
      title: "Awareness Activities",
      description:
        "Tracking planned and delivered caregiver dialogues, educator sessions and community prevention briefings.",
    },
    {
      title: "Institutional Engagement",
      description:
        "Recording formal consultations, due diligence milestones and governance alignment with statutory and civil-society actors.",
    },
    {
      title: "Training & Capacity Development",
      description:
        "Monitoring safeguarding orientation, vetting completion and facilitation readiness of participating adult personnel.",
    },
    {
      title: "Safeguarding Compliance",
      description:
        "Auditing strict adherence to child-protection red lines, consent rules, privacy standards and non-disclosure protocols.",
    },
    {
      title: "Referral Verification",
      description:
        "Confirming that any statutory or specialist signposting resource is actively verified, accurate and officially approved before use.",
    },
    {
      title: "Programme Learning & Improvement",
      description:
        "Capturing community feedback and Rapid Needs Assessment findings to refine Stage 1 and Stage 2 implementation safely.",
    },
  ],
  meal_disclaimer:
    "Reporting Integrity: Because LURA is currently in its programme design and institutional readiness phase, no beneficiary totals, impact statistics or completed implementation figures are published here. Verified data will be reported only after authorised monitoring cycles.",
  update_categories: [...LURA_UPDATE_CATEGORIES],
  faqs: [
    {
      question: "What is LURA?",
      answer:
        "LURA is a child-centred Digital Child Safety, Online Child Sexual Exploitation and Abuse (OCSEA) Prevention and Safe Statutory Signposting programme developed under WE RISE VOICES and hosted on an interim basis by MBG Dynamic Production Limited for Borno State, Nigeria.",
    },
    {
      question: "What does LURA stand for?",
      answer:
        "LURA stands for Listen, Understand, Refer and Assist — four structured principles guiding prevention education, respectful non-intrusive listening, verified statutory signposting and responsible institutional collaboration.",
    },
    {
      question: "Why was LURA established?",
      answer:
        "LURA was established to respond to rising online risks facing children and adolescents — including online grooming, online sexual exploitation, intimate-image sextortion, cyberbullying and digital impersonation — through prevention-first awareness, caregiver and educator education, and stronger institutional coordination.",
    },
    {
      question: "Who does LURA serve?",
      answer:
        "LURA's primary beneficiaries are children and adolescents aged 9–17 (segmented into ages 9–12, ages 13–17 and age 18 continuity transitions), with secondary engagement for parents and caregivers, teachers and school administrators, moderate religious and traditional leaders, community leaders, vetted adult advocates and child-protection organisations. Inclusion spans girls and boys, urban and urban-IDP settings, and children with disabilities.",
    },
    {
      question: "Where is the programme starting?",
      answer:
        "LURA's proposed initial pilot locations are Maiduguri Metropolitan Council (MMC) and Jere Local Government Area in Borno State, Nigeria. While online educational content may be viewed elsewhere, field operations are proposed specifically for MMC and Jere first.",
    },
    {
      question: "What issues does the programme address?",
      answer:
        "LURA focuses on digital safety awareness and prevention of online grooming and manipulation, online child sexual exploitation and abuse (OCSEA), intimate-image sextortion, cyberbullying and digital harassment, digital impersonation, and improving caregiver and educator readiness to connect children safely with verified protection services.",
    },
    {
      question: "Does LURA investigate abuse cases?",
      answer:
        "No. LURA is not an investigative agency, law-enforcement body, emergency hotline or independent case-management organisation. It does not conduct independent investigations of abuse allegations or handle child sexual abuse material. Its role is prevention education and safe signposting to verified statutory and specialist authorities once readiness protocols are established.",
    },
    {
      question: "Can people report abuse through the website?",
      answer:
        "No. For child safety, privacy and safeguarding reasons, this website does not host a public abuse-reporting or child disclosure form, and LURA does not collect disclosures through website forms, public comments or social media direct messages. Please do not share sensitive personal details or abuse disclosures through general website contact forms.",
    },
    {
      question: "What languages does LURA support?",
      answer:
        "LURA follows a two-stage language roadmap. Stage 1 (Year 1) prioritises Hausa, Kanuri, Shuwa Arab and English. Stage 2 (Planned Expansion) covers Fulfulde, Babur/Bura and Gwoza. Materials are released only after production, review and formal approval.",
    },
    {
      question: "How can parents and teachers benefit?",
      answer:
        "Parents, caregivers, teachers and school administrators will gain access to practical, age-appropriate digital safety guidance, prevention awareness materials in local languages, and controlled workshops or dialogues that build confidence in guiding children safely online and recognising when verified statutory support is needed.",
    },
    {
      question: "How can organisations collaborate with LURA?",
      answer:
        "Statutory agencies, child-protection organisations, schools, research bodies and institutional supporters can collaborate through technical consultations, safeguarding framework review, referral-pathway verification, capacity-building and training, educational resource co-development or programme support.",
    },
    {
      question: "Is LURA currently accepting institutional partners?",
      answer:
        "Yes — during its design and institutional readiness phase, LURA welcomes formal institutional consultations, technical engagement and partnership discussions, subject to mutual due diligence, safeguarding alignment and formal agreement.",
    },
    {
      question: "How can institutions contact the programme?",
      answer:
        "Institutions, prospective collaborators and stakeholders can reach the LURA team via the official institutional email mbgdynamicteam@gmail.com or through the existing WE RISE VOICES Contact and Support enquiry channels.",
    },
  ],
  contact: {
    programme_name: "LURA",
    programme_meaning: "Listen, Understand, Refer and Assist",
    parent_initiative: "WE RISE VOICES",
    interim_host: "MBG Dynamic Production Limited",
    cac_number: "RC 7955759",
    location: "Maiduguri, Borno State, Nigeria",
    official_email: "mbgdynamicteam@gmail.com",
  },
};

export function resolveLuraContent(
  partial?: Partial<LuraProgrammeContent> | null
): LuraProgrammeContent {
  if (!partial) return DEFAULT_LURA_CONTENT;
  return {
    ...DEFAULT_LURA_CONTENT,
    ...partial,
    contact: {
      ...DEFAULT_LURA_CONTENT.contact,
      ...(partial.contact ?? {}),
    },
  };
}

export function buildDefaultLuraProgrammePayload() {
  return {
    slug: "lura",
    name: "LURA",
    tagline: "Listen. Understand. Refer. Assist.",
    category: "Child Protection / Digital Safety / Prevention and Awareness",
    status_label: "Programme design and institutional readiness phase",
    geographical_focus: "Maiduguri Metropolitan Council and Jere LGA, Borno State",
    cta_label: "Explore Programme",
    description:
      "A child-centred initiative promoting digital safety awareness, prevention of online exploitation and responsible access to appropriate child-protection services.",
    objectives: LURA_DEFAULT_OBJECTIVES,
    target_audience:
      "Children and adolescents aged 9–17 (with age-18 transition), parents/caregivers, teachers, community leaders and child-protection institutions",
    cover_image: "/images/lura-cover.jpg",
    gallery: [],
    media_ids: [],
    activities: LURA_DEFAULT_ACTIVITIES,
    partner_ids: [],
    lga_ids: ["maiduguri", "jere"],
    status: "planned" as const,
    accent: "teal" as const,
    published_at: new Date().toISOString(),
    is_published: true,
    lura_profile: DEFAULT_LURA_CONTENT,
    revision_note: "Initial LURA programme publication (Design & Institutional Readiness Phase).",
  };
}
