import { verifyCredential } from "@/lib/queries";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { fail, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ip = clientIp(req.headers);
  const limit = rateLimit(`verify:${ip}`, 40, 5 * 60 * 1000);
  if (!limit.ok) {
    return fail(`Too many verification lookups. Try again in ${limit.retryAfter} seconds.`, 429);
  }

  const url = new URL(req.url);
  const code = url.searchParams.get("code") || "";
  const result = await verifyCredential(code);
  return ok(result);
}
