import { NextResponse } from "next/server";
import { mutateDb } from "@/lib/db/store";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { fail } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const ip = clientIp(req.headers);
  const limit = rateLimit(`res-dl:${ip}`, 30, 5 * 60 * 1000);
  if (!limit.ok) {
    return fail(`Too many download requests. Try again in ${limit.retryAfter} seconds.`, 429);
  }

  const { id } = await ctx.params;
  let targetUrl: string | null = null;

  await mutateDb((db) => {
    const item = (db.resources ?? []).find((r) => (r.id === id || r.slug === id) && r.is_published);
    if (!item) return;
    item.download_count = (item.download_count || 0) + 1;
    db.analytics.resource_downloads_total = (db.analytics.resource_downloads_total || 0) + 1;
    db.analytics.updated_at = new Date().toISOString();
    targetUrl = item.file_url;
  });

  if (!targetUrl) return fail("Resource not found.", 404);

  const resolvedTarget: string = targetUrl;
  const reqUrl = new URL(req.url);
  const finalUrl = resolvedTarget.startsWith("http")
    ? resolvedTarget
    : `${reqUrl.protocol}//${req.headers.get("x-forwarded-host") || req.headers.get("host") || reqUrl.host}${resolvedTarget}`;

  return NextResponse.redirect(finalUrl, {
    status: 302,
    headers: {
      "Cache-Control": "private, no-store",
      "Netlify-CDN-Cache-Control": "no-store",
    },
  });
}
