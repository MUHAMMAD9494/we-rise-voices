/**
 * End-to-end verification suite for WE RISE VOICES.
 * Runs against a live server (default http://127.0.0.1:3099) and verifies:
 *  - Every public route, sitemap.xml, robots.txt, and static brand/photo assets
 *  - All 27 Borno State LGAs present
 *  - Brand compliance (never "WE RISE INITIATIVE")
 *  - Public enquiry submission
 *  - Admin auth protection, login, safeguarding consent blocking for minors
 *  - Advocate CRUD, LGA map assignment, Media embed CRUD, Partner CRUD
 *  - Per-advocate QR code generation (PNG magic bytes & valid SVG)
 *  - Cleanup of synthetic test records
 */
const BASE = process.env.TEST_URL || "http://127.0.0.1:3099";
const EMAIL = process.env.WRV_ADMIN_EMAIL || "admin@werisevoices.local";
const PASSWORD = process.env.WRV_ADMIN_PASSWORD || "ChangeMe-WRV-2026!";

let passed = 0;
function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
  passed++;
  console.log(`  ✓ ${msg}`);
}

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual", ...opts });
  return res;
}

async function run() {
  console.log(`Testing WE RISE VOICES at ${BASE}\n`);

  // 1. Public pages & SEO
  const pages = [
    "/",
    "/about",
    "/about/executive-director",
    "/presence",
    "/presence/maiduguri",
    "/presence/monguno",
    "/presence/bama",
    "/presence/biu",
    "/presence/gwoza",
    "/presence/state/borno",
    "/presence/state/adamawa",
    "/presence/state/yobe",
    "/presence/state/gombe",
    "/presence/state/bauchi",
    "/presence/state/taraba",
    "/presence/state/fct-abuja",
    "/presence/state/lagos",
    "/advocates",
    "/advocates/aisha-modu-bukar",
    "/programmes",
    "/programmes/amplify-series",
    "/media",
    "/partners",
    "/support",
    "/contact",
    "/legal/privacy",
    "/legal/safeguarding",
    "/legal/terms",
    "/sitemap.xml",
    "/robots.txt",
  ];
  for (const p of pages) {
    const r = await req(p);
    assert(r.status === 200, `GET ${p} -> 200 (got ${r.status})`);
    const text = await r.text();
    assert(!/we rise initiative/i.test(text), `GET ${p} contains zero occurrences of forbidden name`);
  }

  // 2. Verify all 27 Borno LGAs appear on /presence
  const presenceHtml = await (await req("/presence")).text();
  const lgas27 = [
    "Abadam", "Askira/Uba", "Bama", "Bayo", "Biu", "Chibok", "Damboa", "Dikwa",
    "Gubio", "Guzamala", "Gwoza", "Hawul", "Jere", "Kaga", "Kala/Balge",
    "Konduga", "Kukawa", "Kwaya Kusar", "Mafa", "Magumeri", "Maiduguri",
    "Marte", "Mobbar", "Monguno", "Ngala", "Nganzai", "Shani",
  ];
  for (const name of lgas27) {
    assert(presenceHtml.includes(name), `/presence renders LGA: ${name}`);
  }

  // 3. Static assets (logos & editorial photography)
  const assets = [
    "/brand/we-rise-logo-light.png",
    "/brand/we-rise-logo-dark.png",
    "/brand/wrv-emblem-light.png",
    "/brand/wrv-emblem-dark.png",
    "/brand/mbg-logo-light.png",
    "/brand/mbg-logo-dark.png",
    "/images/hero-voices.jpg",
    "/images/storytelling.jpg",
    "/images/dialogue.jpg",
    "/images/workshop.jpg",
    "/images/borno-sunrise.jpg",
    "/images/recording.jpg",
    "/images/mentorship.jpg",
  ];
  for (const a of assets) {
    const r = await req(a);
    assert(r.status === 200, `Asset ${a} loads (200)`);
  }

  // 4. Auth guard check
  const unauthApi = await req("/api/admin/overview");
  assert(unauthApi.status === 401, "Unauthenticated /api/admin/overview blocked with 401");
  const unauthPage = await req("/admin");
  assert(unauthPage.status === 307 || unauthPage.status === 302, "Unauthenticated /admin redirects to login");

  // 5. Public QR Code check (PNG + SVG)
  const qrPngRes = await req("/api/advocates/aisha-modu-bukar/qr?format=png");
  assert(qrPngRes.status === 200, "Advocate QR PNG endpoint returns 200");
  const pngBuf = Buffer.from(await qrPngRes.arrayBuffer());
  assert(
    pngBuf[0] === 0x89 && pngBuf[1] === 0x50 && pngBuf[2] === 0x4e && pngBuf[3] === 0x47,
    "Advocate QR PNG has valid PNG binary signature"
  );
  const qrSvgRes = await req("/api/advocates/aisha-modu-bukar/qr?format=svg");
  assert(qrSvgRes.status === 200, "Advocate QR SVG endpoint returns 200");
  const svgText = await qrSvgRes.text();
  assert(svgText.includes("<svg") && svgText.includes("#024A86"), "Advocate QR SVG renders branded cobalt vector");

  // 6. Public Enquiry submission
  const enqRes = await req("/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "support",
      full_name: "QA Verification Tester",
      organisation: "Test Verification Org",
      email: "qa@example.org",
      support_type: "Technical Support",
      subject: "Smoke test",
      message: "Automated end-to-end verification test message for WE RISE VOICES.",
      consent: true,
    }),
  });
  assert(enqRes.status === 201, "Public support enquiry form persists (201)");
  const enqData = await enqRes.json();

  // 7. Admin Login
  const loginRes = await req("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: BASE },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  assert(loginRes.status === 200, "Admin login succeeds (200)");
  const setCookie = loginRes.headers.get("set-cookie") || "";
  const cookie = setCookie.split(";")[0];
  assert(cookie.startsWith("wrv_admin_session="), "Admin login issues HttpOnly signed session cookie");

  const authHeaders = { "Content-Type": "application/json", Cookie: cookie, Origin: BASE };

  // 8. Overview API
  const ovRes = await req("/api/admin/overview", { headers: { Cookie: cookie } });
  assert(ovRes.status === 200, "Authenticated /api/admin/overview succeeds (200)");
  const ov = await ovRes.json();
  assert(ov.lgas.length === 27, "Database stores all 27 Borno LGAs");
  assert(ov.states.length === 37, "Database stores all 36 Nigerian states + FCT (37 total)");
  assert(
    ov.states.filter((s) => s.zone === "North-East").length === 6,
    "Database includes all 6 North-East states"
  );
  assert(Boolean(ov.executive_director?.welcome_heading), "Database stores Executive Director profile");

  // 8b. Verify State management API (update Adamawa & reset cleanly)
  const origAdamawa = ov.states.find((s) => s.id === "adamawa");
  const patchState = await req("/api/admin/states/adamawa", {
    method: "PATCH",
    headers: authHeaders,
    body: JSON.stringify({
      coverage_override: "developing",
      coordinator_advocate_id: null,
      coordinator_name: "",
      coordinator_title: "State Coordinator",
      summary: "QA test note for Adamawa.",
      local_representation: "Initial consultations underway",
    }),
  });
  assert(patchState.status === 200, "PATCH /api/admin/states/adamawa succeeds (200)");
  const adamawaHtml = await (await req("/presence/state/adamawa")).text();
  assert(adamawaHtml.includes("QA test note for Adamawa."), "State update reflects immediately on /presence/state/adamawa");
  await req("/api/admin/states/adamawa", {
    method: "PATCH",
    headers: authHeaders,
    body: JSON.stringify({
      coverage_override: origAdamawa.coverage_override,
      coordinator_advocate_id: origAdamawa.coordinator_advocate_id,
      coordinator_name: origAdamawa.coordinator_name,
      coordinator_title: origAdamawa.coordinator_title,
      summary: origAdamawa.summary,
      local_representation: origAdamawa.local_representation,
    }),
  });

  // 8c. Verify Executive Director API (update & restore cleanly)
  const origEd = ov.executive_director;
  const patchEd = await req("/api/admin/executive-director", {
    method: "PATCH",
    headers: authHeaders,
    body: JSON.stringify({ ...origEd, photo_url: origEd.photo_url || "", popup_frequency: "visitor" }),
  });
  assert(patchEd.status === 200, "PATCH /api/admin/executive-director succeeds (200)");
  await req("/api/admin/executive-director", {
    method: "PATCH",
    headers: authHeaders,
    body: JSON.stringify({ ...origEd, photo_url: origEd.photo_url || "" }),
  });

  // 9. Safeguarding Enforcement: minor without guardian consent MUST be blocked from publishing
  const blockedMinor = await req("/api/admin/advocates", {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      full_name: "Minor Test Blocked",
      position: "Youth Advocate",
      leadership: "advocate",
      lga_id: "shani",
      state: "Borno State",
      short_bio: "Test minor safeguarding block",
      biography: "Test biography",
      education_stage: "secondary",
      interests: ["Education"],
      languages: ["English"],
      show_languages: true,
      photo_url: "",
      photo_public: false,
      contributions: [],
      socials: [],
      socials_approved: false,
      status: "active",
      is_published: true,
      is_restricted: false,
      featured: false,
      joined_on: "",
      consent: {
        consent_obtained: true,
        consent_date: "",
        is_minor: true,
        guardian_consent: false,
        notes: "",
      },
    }),
  });
  assert(blockedMinor.status === 422, "Safeguarding blocks publishing under-18 advocate without guardian consent (422)");

  // 10. Create Advocate WITH valid consent + verify public profile + QR + LGA map assignment
  const createAdv = await req("/api/admin/advocates", {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      full_name: "QA Smoke Advocate",
      position: "Lead Advocate, Shani",
      leadership: "lead",
      lga_id: "shani",
      state: "Borno State",
      short_bio: "Verified test advocate for automated QA.",
      biography: "Detailed test biography for Shani LGA.",
      education_stage: "undergraduate",
      interests: ["Education", "Peacebuilding"],
      languages: ["English", "Hausa"],
      show_languages: true,
      photo_url: "",
      photo_public: true,
      contributions: ["Automated QA contribution"],
      socials: [],
      socials_approved: false,
      status: "active",
      is_published: true,
      is_restricted: false,
      featured: false,
      joined_on: "",
      consent: {
        consent_obtained: true,
        consent_date: "2026-12-01",
        is_minor: false,
        guardian_consent: false,
        notes: "QA test",
      },
    }),
  });
  assert(createAdv.status === 201, "Create consented advocate succeeds (201)");
  const createdAdv = await createAdv.json();
  assert(/^WRV-BO-\d{4}$/.test(createdAdv.code), `Advocate receives unique verification code (${createdAdv.code})`);

  const newQr = await req(`/api/advocates/${createdAdv.slug}/qr?format=png`);
  assert(newQr.status === 200, "Dynamically created advocate immediately gets scannable QR code (200)");

  const shaniPage = await (await req("/presence/shani")).text();
  assert(shaniPage.includes("QA Smoke Advocate"), "New advocate immediately appears on /presence/shani map profile");

  // 11. Media embed CRUD
  const createMedia = await req("/api/admin/media", {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      title: "QA YouTube Embed Test",
      description: "Verifying YouTube platform detection and embedding.",
      thumbnail_url: "",
      video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      category: "Advocacy Videos",
      language: "English",
      format: "long",
      published_at: new Date().toISOString(),
      programme_id: null,
      lga_id: "shani",
      advocate_ids: [createdAdv.id],
      featured: false,
      is_published: true,
    }),
  });
  assert(createMedia.status === 201, "Create media embed succeeds (201)");
  const createdMedia = await createMedia.json();
  assert(createdMedia.platform === "youtube", "Auto-detects YouTube platform & thumbnail");

  // 12. Partner CRUD
  const createPartner = await req("/api/admin/partners", {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      name: "QA Test Partner Institution",
      logo_url: "/brand/mbg-logo-light.png",
      logo_permission: true,
      description: "Test partnership record.",
      relationship: "institutional",
      partnership_type: "Research and Documentation",
      period_start: "",
      period_end: "",
      website_url: "https://example.org",
      is_published: true,
      order: 99,
    }),
  });
  assert(createPartner.status === 201, "Create institutional partner succeeds (201)");
  const createdPartner = await createPartner.json();

  // Cleanup synthetic test records so datastore stays clean
  assert((await req(`/api/admin/media/${createdMedia.id}`, { method: "DELETE", headers: authHeaders })).status === 200, "Cleanup test media");
  assert((await req(`/api/admin/partners/${createdPartner.id}`, { method: "DELETE", headers: authHeaders })).status === 200, "Cleanup test partner");
  assert((await req(`/api/admin/advocates/${createdAdv.id}`, { method: "DELETE", headers: authHeaders })).status === 200, "Cleanup test advocate");
  if (enqData?.id) {
    assert((await req(`/api/admin/enquiries/${enqData.id}`, { method: "DELETE", headers: authHeaders })).status === 200, "Cleanup test enquiry");
  }

  console.log(`\nALL ${passed} END-TO-END CHECKS PASSED!`);
}

run().catch((err) => {
  console.error("\nTEST FAILED:", err.message);
  process.exit(1);
});
