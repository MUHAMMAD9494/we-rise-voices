import { z } from "zod";
import { mutateDb } from "@/lib/db/store";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { fail, ok, parseJson } from "@/lib/api";

const eventPayload = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("qr_scan"),
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9-]{3,32}$/),
  }),
  z.object({
    type: z.literal("lga_view"),
    lga_id: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]{2,40}$/),
  }),
]);

/**
 * Privacy-friendly, aggregate-only engagement counter.
 * Stores ZERO personal information, ZERO IP addresses, and ZERO cookies.
 */
export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  const limit = rateLimit(`analytics:${ip}`, 40, 5 * 60 * 1000);
  if (!limit.ok) {
    return ok({ recorded: false }, 200);
  }

  const parsed = await parseJson(req, eventPayload);
  if ("error" in parsed) return fail(parsed.error, 422);
  const d = parsed.data;

  await mutateDb((db) => {
    if (d.type === "qr_scan") {
      // Only record valid known credential codes so arbitrary junk never bloats DB
      const isValidCode =
        d.code === "WRV-ED-0001" ||
        db.advocates.some((a) => a.code.toUpperCase() === d.code);
      if (!isValidCode) return;
      db.analytics.qr_scans_total = (db.analytics.qr_scans_total || 0) + 1;
      db.analytics.qr_scans_by_code[d.code] = (db.analytics.qr_scans_by_code[d.code] || 0) + 1;
      db.analytics.updated_at = new Date().toISOString();
    } else if (d.type === "lga_view") {
      const isValidLga = db.lgas.some((l) => l.id === d.lga_id);
      if (!isValidLga) return;
      db.analytics.lga_views[d.lga_id] = (db.analytics.lga_views[d.lga_id] || 0) + 1;
      db.analytics.updated_at = new Date().toISOString();
    }
  });

  return ok({ recorded: true }, 200);
}
