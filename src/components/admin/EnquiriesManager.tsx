"use client";

import React, { useState } from "react";
import { Mail, Save, Trash2 } from "lucide-react";
import type { Enquiry, EnquiryStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface Props {
  enquiries: Enquiry[];
  canWrite: boolean;
  onRefresh: () => Promise<void>;
}

const STATUS_BADGE: Record<EnquiryStatus, string> = {
  new: "bg-sun-100 text-amber-900",
  in_review: "bg-cobalt-100 text-cobalt-800",
  responded: "bg-teal-100 text-teal-800",
  archived: "bg-slate-100 text-slate-600",
};

export function EnquiriesManager({ enquiries, canWrite, onRefresh }: Props) {
  const [filter, setFilter] = useState<"all" | EnquiryStatus>("all");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<Record<string, EnquiryStatus>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const visible = enquiries.filter((e) => filter === "all" || e.status === filter);

  const update = async (e: Enquiry) => {
    setSavingId(e.id);
    try {
      await fetch(`/api/admin/enquiries/${e.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: statuses[e.id] ?? e.status,
          internal_notes: notes[e.id] ?? e.internal_notes,
        }),
      });
      await onRefresh();
    } finally {
      setSavingId(null);
    }
  };

  const remove = async (e: Enquiry) => {
    if (!window.confirm(`Delete enquiry from ${e.full_name}?`)) return;
    const res = await fetch(`/api/admin/enquiries/${e.id}`, { method: "DELETE" });
    if (res.ok) await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Support, Partnership & Contact Enquiries
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Every form submission from Support Our Work and Contact Us is logged here for team follow-up.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "new", "in_review", "responded", "archived"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize cursor-pointer ${
                filter === st
                  ? "bg-cobalt-700 text-white"
                  : "bg-white border border-cobalt-900/12 text-cobalt-900"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cobalt-900/20 bg-white p-12 text-center text-sm text-cobalt-900/60">
          No enquiries in this view yet.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((enq) => (
            <div
              key={enq.id}
              className="rounded-2xl border border-cobalt-900/10 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${STATUS_BADGE[enq.status]}`}>
                      {enq.status.replace("_", " ")}
                    </span>
                    <span className="rounded-full bg-cobalt-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-cobalt-700">
                      {enq.type}
                    </span>
                    {enq.support_type && (
                      <span className="text-xs font-bold text-teal-700">{enq.support_type}</span>
                    )}
                    <span className="text-[11px] text-cobalt-900/50">{formatDate(enq.created_at)}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-extrabold text-cobalt-950">
                    {enq.full_name} {enq.organisation ? `· ${enq.organisation}` : ""}
                  </h3>
                  <a
                    href={`mailto:${enq.email}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cobalt-700 hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {enq.email}
                  </a>
                </div>

                {canWrite && (
                  <button
                    type="button"
                    onClick={() => remove(enq)}
                    className="rounded-lg border border-rose-200 p-1.5 text-coral-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {enq.subject && <p className="text-xs font-bold text-cobalt-900">Subject: {enq.subject}</p>}
              <p className="rounded-xl bg-canvas p-3.5 text-sm leading-relaxed text-cobalt-900/85 whitespace-pre-line">
                {enq.message}
              </p>

              {canWrite && (
                <div className="grid gap-3 sm:grid-cols-12 pt-2 border-t border-cobalt-900/8 items-end">
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold text-cobalt-800 mb-1">Status</label>
                    <select
                      value={statuses[enq.id] ?? enq.status}
                      onChange={(e) => setStatuses({ ...statuses, [enq.id]: e.target.value as EnquiryStatus })}
                      className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3 py-2 text-xs"
                    >
                      <option value="new">New</option>
                      <option value="in_review">In Review</option>
                      <option value="responded">Responded</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div className="sm:col-span-7">
                    <label className="block text-[11px] font-bold text-cobalt-800 mb-1">Internal Notes</label>
                    <input
                      value={notes[enq.id] ?? enq.internal_notes}
                      onChange={(e) => setNotes({ ...notes, [enq.id]: e.target.value })}
                      placeholder="Follow-up notes (never visible publicly)…"
                      className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      disabled={savingId === enq.id}
                      onClick={() => update(enq)}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-cobalt-700 px-3 py-2 text-xs font-bold text-white hover:bg-cobalt-600 cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{savingId === enq.id ? "…" : "Save"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
