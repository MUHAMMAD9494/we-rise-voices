import { NextResponse } from "next/server";
import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { fail } from "@/lib/api";
import { APPLICATION_STATUS_LABELS, EDUCATION_LABELS, EVENT_STATUS_LABELS, LEADERSHIP_LABELS } from "@/lib/types";

export const dynamic = "force-dynamic";

function csvCell(val: unknown): string {
  const s = val === null || val === undefined ? "" : String(val);
  // Mitigate spreadsheet formula injection
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers.map(csvCell).join(",")];
  for (const r of rows) {
    lines.push(r.map(csvCell).join(","));
  }
  // UTF-8 BOM so Microsoft Excel renders Hausa/Kanuri Unicode characters cleanly
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

export async function GET(req: Request) {
  const auth = await requireApi("reports:export");
  if ("error" in auth) return fail(auth.error, auth.status);

  const url = new URL(req.url);
  const dataset = (url.searchParams.get("dataset") || "advocates").toLowerCase();
  const db = await readDb();
  const lgaName = (id: string | null) =>
    (id && db.lgas.find((l) => l.id === id)?.name) || id || "";
  const stateName = (id?: string) =>
    (id && db.states.find((s) => s.id === id)?.official_name) || "Borno State";

  let csv = "";
  let fileLabel = dataset;

  switch (dataset) {
    case "advocates": {
      csv = toCsv(
        [
          "ID Code",
          "Full Name",
          "Position",
          "Leadership Level",
          "LGA",
          "State",
          "Education Stage",
          "Interests",
          "Languages",
          "Status",
          "Published",
          "Consent Obtained",
          "Minor (<18)",
          "Guardian Consent",
          "Joined On",
        ],
        db.advocates.map((a) => [
          a.code,
          a.full_name,
          a.position,
          LEADERSHIP_LABELS[a.leadership],
          lgaName(a.lga_id),
          a.state,
          EDUCATION_LABELS[a.education_stage],
          a.interests.join("; "),
          a.languages.join("; "),
          a.status,
          a.is_published ? "Yes" : "No",
          a.consent.consent_obtained ? "Yes" : "No",
          a.consent.is_minor ? "Yes" : "No",
          a.consent.guardian_consent ? "Yes" : "No",
          a.joined_on || "",
        ])
      );
      break;
    }
    case "applications": {
      csv = toCsv(
        [
          "Submitted At",
          "Status",
          "Full Name",
          "Email",
          "Phone",
          "State",
          "LGA",
          "Education",
          "Interests",
          "Languages",
          "Under 18",
          "Guardian Name",
          "Guardian Consent",
          "Motivation",
          "Admin Notes",
        ],
        (db.applications ?? []).map((app) => [
          app.created_at,
          APPLICATION_STATUS_LABELS[app.status],
          app.full_name,
          app.email,
          app.phone,
          stateName(app.state_id),
          lgaName(app.lga_id),
          EDUCATION_LABELS[app.education_stage],
          app.interests.join("; "),
          app.languages.join("; "),
          app.is_minor ? "Yes" : "No",
          app.guardian_name,
          app.guardian_consent_confirmed ? "Yes" : "No",
          app.motivation,
          app.admin_notes,
        ])
      );
      break;
    }
    case "enquiries": {
      csv = toCsv(
        [
          "Received At",
          "Type",
          "Status",
          "Full Name",
          "Organisation",
          "Email",
          "Support Type",
          "Subject",
          "Message",
          "Internal Notes",
        ],
        db.enquiries.map((e) => [
          e.created_at,
          e.type,
          e.status,
          e.full_name,
          e.organisation,
          e.email,
          e.support_type,
          e.subject,
          e.message,
          e.internal_notes,
        ])
      );
      break;
    }
    case "events": {
      csv = toCsv(
        [
          "Event Title",
          "Category",
          "Status",
          "Start Date",
          "End Date",
          "Location",
          "State",
          "LGA",
          "Published",
          "Online RSVPs",
          "Verified Attendance",
        ],
        (db.events ?? []).map((ev) => [
          ev.title,
          ev.category,
          EVENT_STATUS_LABELS[ev.status],
          ev.start_date,
          ev.end_date || "",
          ev.location_label,
          stateName(ev.state_id),
          lgaName(ev.lga_id),
          ev.is_published ? "Yes" : "No",
          ev.rsvps.length,
          ev.attendance_count ?? "",
        ])
      );
      break;
    }
    case "rsvps": {
      const rows: unknown[][] = [];
      for (const ev of db.events ?? []) {
        for (const r of ev.rsvps ?? []) {
          rows.push([
            ev.title,
            ev.start_date,
            ev.location_label,
            r.full_name,
            r.email,
            r.organisation,
            r.lga_or_city,
            r.created_at,
          ]);
        }
      }
      csv = toCsv(
        [
          "Event Title",
          "Event Date",
          "Event Location",
          "Attendee Full Name",
          "Email",
          "Organisation",
          "LGA / City",
          "Registered At",
        ],
        rows
      );
      fileLabel = "event-rsvps";
      break;
    }
    case "resources": {
      csv = toCsv(
        [
          "Title",
          "Category",
          "Language",
          "File Type",
          "Size",
          "Published Date",
          "Published",
          "Downloads",
          "File URL",
        ],
        (db.resources ?? []).map((r) => [
          r.title,
          r.category,
          r.language,
          r.file_type,
          r.file_size_label,
          r.published_at,
          r.is_published ? "Yes" : "No",
          r.download_count || 0,
          r.file_url,
        ])
      );
      break;
    }
    default:
      return fail("Unknown export dataset. Use advocates, applications, enquiries, events, rsvps, or resources.", 400);
  }

  await mutateDb((draft) => {
    audit(draft, auth.session, {
      action: "EXPORT_CSV",
      entity: "report",
      entity_id: dataset,
      summary: `Exported ${dataset} CSV report.`,
    });
  }).catch(() => undefined);

  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="we-rise-voices-${fileLabel}-${stamp}.csv"`,
      "Cache-Control": "private, no-store",
      "Netlify-CDN-Cache-Control": "no-store",
    },
  });
}
