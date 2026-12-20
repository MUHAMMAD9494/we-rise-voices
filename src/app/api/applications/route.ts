import { mutateDb } from "@/lib/db/store";
import { publicApplicationSchema } from "@/lib/validators";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { fail, ok, parseJson } from "@/lib/api";
import { uid } from "@/lib/utils";
import { dispatchAdminNotification } from "@/lib/notifications";
import type { AdvocateApplication, SiteSettings } from "@/lib/types";

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  const limit = rateLimit(`application:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    return fail(`Too many applications submitted. Please try again in ${limit.retryAfter} seconds.`, 429);
  }

  const parsed = await parseJson(req, publicApplicationSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  const d = parsed.data;
  const ts = new Date().toISOString();
  const application: AdvocateApplication = {
    id: uid("app"),
    full_name: d.full_name,
    email: d.email,
    phone: d.phone,
    state_id: d.state_id || "borno",
    lga_id: d.lga_id,
    education_stage: d.education_stage,
    interests: d.interests,
    languages: d.languages,
    motivation: d.motivation,
    experience: d.experience,
    is_minor: d.is_minor,
    guardian_name: d.is_minor ? d.guardian_name : "",
    guardian_consent_confirmed: d.is_minor ? d.guardian_consent_confirmed : false,
    consent_agreed: true,
    status: "pending",
    admin_notes: "",
    converted_advocate_id: null,
    created_at: ts,
    updated_at: ts,
  };

  let settingsSnapshot: SiteSettings | null = null;
  let locationLabel = d.lga_id || d.state_id;

  await mutateDb((db) => {
    db.applications.unshift(application);
    settingsSnapshot = db.settings;
    const st = db.states.find((s) => s.id === application.state_id);
    const lga = application.state_id === "borno" ? db.lgas.find((l) => l.id === application.lga_id) : null;
    locationLabel = `${lga?.name || application.lga_id || "Unspecified"}, ${st?.official_name || "Borno State"}`;
  });

  if (settingsSnapshot) {
    await dispatchAdminNotification(settingsSnapshot, {
      kind: "application",
      title: `New Advocate Application: ${application.full_name}`,
      lines: [
        `Applicant: ${application.full_name}${application.is_minor ? " (Under 18 — guardian details recorded)" : ""}`,
        `Location: ${locationLabel}`,
        `Interests: ${application.interests.join(", ")}`,
        `Motivation: ${application.motivation.slice(0, 500)}`,
      ],
    });
  }

  return ok({ id: application.id, received: true }, 201);
}
