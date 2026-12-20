import { mutateDb } from "@/lib/db/store";
import { publicEnquirySchema } from "@/lib/validators";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { fail, ok, parseJson } from "@/lib/api";
import { uid } from "@/lib/utils";
import { dispatchAdminNotification } from "@/lib/notifications";
import type { Enquiry, SiteSettings } from "@/lib/types";

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  const limit = rateLimit(`enquiry:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.ok) {
    return fail(`Too many submissions. Please try again in ${limit.retryAfter} seconds.`, 429);
  }

  const parsed = await parseJson(req, publicEnquirySchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  const d = parsed.data;
  const ts = new Date().toISOString();
  const enquiry: Enquiry = {
    id: uid("enq"),
    type: d.type,
    full_name: d.full_name,
    organisation: d.organisation,
    email: d.email,
    support_type: d.support_type,
    subject: d.subject || (d.type === "support" ? d.support_type || "Support enquiry" : "Website enquiry"),
    message: d.message,
    status: "new",
    internal_notes: "",
    created_at: ts,
    updated_at: ts,
  };

  let settingsSnapshot: SiteSettings | null = null;
  await mutateDb((db) => {
    db.enquiries.unshift(enquiry);
    settingsSnapshot = db.settings;
  });

  if (settingsSnapshot) {
    await dispatchAdminNotification(settingsSnapshot, {
      kind: "enquiry",
      title: `New ${enquiry.type.toUpperCase()} Enquiry: ${enquiry.subject}`,
      lines: [
        `From: ${enquiry.full_name}${enquiry.organisation ? ` (${enquiry.organisation})` : ""}`,
        `Email: ${enquiry.email}`,
        enquiry.support_type ? `Support Type: ${enquiry.support_type}` : "",
        `Message: ${enquiry.message.slice(0, 600)}`,
      ].filter(Boolean),
    });
  }

  return ok({ id: enquiry.id, received: true }, 201);
}
