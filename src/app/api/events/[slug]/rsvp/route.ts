import { mutateDb } from "@/lib/db/store";
import { publicEventRsvpSchema } from "@/lib/validators";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { fail, ok, parseJson } from "@/lib/api";
import { uid } from "@/lib/utils";
import { dispatchAdminNotification } from "@/lib/notifications";
import type { SiteSettings } from "@/lib/types";

export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const ip = clientIp(req.headers);
  const limit = rateLimit(`rsvp:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.ok) {
    return fail(`Too many RSVP attempts. Please try again in ${limit.retryAfter} seconds.`, 429);
  }

  const { slug } = await ctx.params;
  const parsed = await parseJson(req, publicEventRsvpSchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const d = parsed.data;

  let errState: { msg: string; status: number } | null = null;
  let settingsSnapshot: SiteSettings | null = null;
  let eventTitle = "";
  let totalRsvps = 0;

  await mutateDb((db) => {
    const ev = db.events.find((e) => e.slug === slug && e.is_published);
    if (!ev) {
      errState = { msg: "Event not found.", status: 404 };
      return;
    }
    if (!ev.registration_open || ev.status === "completed" || ev.status === "cancelled") {
      errState = { msg: "Registration is closed for this event.", status: 409 };
      return;
    }
    const already = ev.rsvps.some((r) => r.email.toLowerCase() === d.email.toLowerCase());
    if (already) {
      errState = { msg: "This email address is already registered for this event.", status: 409 };
      return;
    }
    ev.rsvps.unshift({
      id: uid("rsvp"),
      full_name: d.full_name,
      email: d.email,
      organisation: d.organisation,
      lga_or_city: d.lga_or_city,
      created_at: new Date().toISOString(),
    });
    eventTitle = ev.title;
    totalRsvps = ev.rsvps.length;
    settingsSnapshot = db.settings;
  });

  if (errState) return fail((errState as { msg: string; status: number }).msg, (errState as { msg: string; status: number }).status);

  if (settingsSnapshot) {
    await dispatchAdminNotification(settingsSnapshot, {
      kind: "event_rsvp",
      title: `New Event RSVP: ${eventTitle}`,
      lines: [
        `Attendee: ${d.full_name}${d.organisation ? ` (${d.organisation})` : ""}`,
        `Email: ${d.email}`,
        d.lga_or_city ? `Location: ${d.lga_or_city}` : "",
        `Total RSVPs for this event: ${totalRsvps}`,
      ].filter(Boolean),
    });
  }

  return ok({ registered: true, total_rsvps: totalRsvps }, 201);
}
