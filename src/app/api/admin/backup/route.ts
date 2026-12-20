import { NextResponse } from "next/server";
import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { fail } from "@/lib/api";

export const dynamic = "force-dynamic";

/**
 * Downloads a complete structured JSON backup of WE RISE VOICES datastore.
 * Strictly strips password_hash values from user accounts before returning.
 */
export async function GET() {
  const auth = await requireApi("system:manage");
  if ("error" in auth) return fail(auth.error, auth.status);

  const db = await readDb();
  const safeSnapshot = {
    exported_at: new Date().toISOString(),
    exported_by: auth.session.email,
    platform: "WE RISE VOICES",
    parent_organisation: db.settings.parent_org.name,
    data: {
      ...db,
      users: db.users.map(({ password_hash: _ph, ...u }) => u),
    },
  };

  await mutateDb((draft) => {
    audit(draft, auth.session, {
      action: "BACKUP_EXPORT",
      entity: "system",
      entity_id: "full-backup",
      summary: "Downloaded full JSON database backup snapshot.",
    });
  }).catch(() => undefined);

  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(safeSnapshot, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="we-rise-voices-backup-${stamp}.json"`,
      "Cache-Control": "private, no-store",
      "Netlify-CDN-Cache-Control": "no-store",
    },
  });
}
