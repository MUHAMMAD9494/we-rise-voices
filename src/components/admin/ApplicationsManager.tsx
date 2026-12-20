"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone, ShieldAlert, Trash2, UserCheck, UserPlus } from "lucide-react";
import type { AdvocateApplication, ApplicationStatus, Lga, StateRecord } from "@/lib/types";
import { APPLICATION_STATUS_LABELS, EDUCATION_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface Props {
  applications: AdvocateApplication[];
  lgas: Lga[];
  states: StateRecord[];
  canWrite: boolean;
  canConvert: boolean;
  onRefresh: () => Promise<void>;
}

export function ApplicationsManager({
  applications,
  lgas,
  states,
  canWrite,
  canConvert,
  onRefresh,
}: Props) {
  const [filter, setFilter] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const lgaById = useMemo(() => new Map(lgas.map((l) => [l.id, l.name])), [lgas]);
  const stateById = useMemo(() => new Map(states.map((s) => [s.id, s.official_name])), [states]);

  const filtered = useMemo(
    () => applications.filter((a) => !filter || a.status === filter),
    [applications, filter]
  );

  const updateStatus = async (app: AdvocateApplication, status: ApplicationStatus, notes?: string) => {
    setBusyId(app.id);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, admin_notes: notes ?? app.admin_notes }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setErr(j.error || "Could not update application.");
        return;
      }
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const convertToAdvocate = async (app: AdvocateApplication) => {
    if (
      !window.confirm(
        `Convert “${app.full_name}” into a draft Advocate profile? They will receive an official WRV code and start unpublished until you verify final consent and upload their photo.`
      )
    ) {
      return;
    }
    setBusyId(app.id);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/applications/${app.id}/convert`, { method: "POST" });
      const j = (await res.json().catch(() => ({}))) as { error?: string; advocate?: { code: string } };
      if (!res.ok) {
        setErr(j.error || "Could not convert application.");
        return;
      }
      await onRefresh();
      setMsg(
        `Created draft Advocate ${j.advocate?.code || ""} for ${app.full_name}! Open Advocates & QR to upload their photo, confirm consent, and publish.`
      );
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (app: AdvocateApplication) => {
    if (!window.confirm(`Permanently delete application from “${app.full_name}”?`)) return;
    setBusyId(app.id);
    try {
      const res = await fetch(`/api/admin/applications/${app.id}`, { method: "DELETE" });
      if (res.ok) await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Advocate Applications Queue
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Review youth applications submitted via /join and convert approved candidates into Draft Advocates in 1 click.
          </p>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-cobalt-900/15 bg-white px-3.5 py-2 text-xs font-bold text-cobalt-900"
        >
          <option value="">All Statuses ({applications.length})</option>
          {Object.entries(APPLICATION_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>

      {msg && (
        <div className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-bold text-teal-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="rounded-2xl border border-coral-400/40 bg-rose-50 px-4 py-3 text-xs font-bold text-coral-600">
          {err}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-cobalt-900/10 bg-white p-10 text-center space-y-2">
          <UserPlus className="mx-auto h-8 w-8 text-cobalt-400" />
          <p className="font-display text-base font-extrabold text-cobalt-950">No applications in this queue yet</p>
          <p className="text-xs text-cobalt-900/60">
            Share <span className="font-mono font-bold">/join</span> so young people across Borno State and Nigeria can apply online.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const loc = `${
              app.state_id === "borno" ? lgaById.get(app.lga_id) || app.lga_id : app.lga_id || "Unspecified"
            }, ${stateById.get(app.state_id) || "Borno State"}`;
            return (
              <div
                key={app.id}
                className="rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-extrabold text-cobalt-950">
                        {app.full_name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          app.status === "pending"
                            ? "bg-sun-100 text-amber-900"
                            : app.status === "converted" || app.status === "approved"
                            ? "bg-teal-100 text-teal-800"
                            : app.status === "declined"
                            ? "bg-rose-100 text-coral-700"
                            : "bg-cobalt-100 text-cobalt-800"
                        }`}
                      >
                        {APPLICATION_STATUS_LABELS[app.status]}
                      </span>
                      {app.is_minor && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                          <ShieldAlert className="h-3 w-3" />
                          Under 18 · Guardian: {app.guardian_name || "Listed"}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-cobalt-900/70">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-sun-500" /> {loc}
                      </span>
                      <span>{EDUCATION_LABELS[app.education_stage]}</span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-cobalt-500" /> {app.email}
                      </span>
                      {app.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-teal-600" /> {app.phone}
                        </span>
                      )}
                      <span className="text-[11px] text-cobalt-900/50">
                        Applied {formatDate(app.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {canWrite && (
                      <select
                        disabled={busyId === app.id}
                        value={app.status}
                        onChange={(e) => void updateStatus(app, e.target.value as ApplicationStatus)}
                        className="rounded-xl border border-cobalt-900/15 bg-canvas px-3 py-1.5 text-xs font-bold text-cobalt-900"
                      >
                        {Object.entries(APPLICATION_STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    )}

                    {canConvert && !app.converted_advocate_id && (
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => void convertToAdvocate(app)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700 disabled:opacity-50 cursor-pointer"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>Approve &amp; Create Advocate</span>
                      </button>
                    )}

                    {canWrite && (
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => void remove(app)}
                        aria-label="Delete application"
                        className="rounded-xl border border-rose-200 p-1.5 text-coral-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2 text-xs">
                  <div className="rounded-xl bg-canvas p-3.5">
                    <p className="font-bold text-cobalt-900 mb-1">Motivation</p>
                    <p className="whitespace-pre-line text-cobalt-900/75 leading-relaxed">{app.motivation}</p>
                  </div>
                  <div className="rounded-xl bg-canvas p-3.5 space-y-2">
                    {app.experience && (
                      <div>
                        <p className="font-bold text-cobalt-900 mb-0.5">Experience</p>
                        <p className="whitespace-pre-line text-cobalt-900/75">{app.experience}</p>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {app.interests.map((t) => (
                        <span key={t} className="rounded-full bg-cobalt-100 px-2.5 py-0.5 text-[10px] font-bold text-cobalt-800">
                          {t}
                        </span>
                      ))}
                      {app.languages.map((l) => (
                        <span key={l} className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[10px] font-bold text-teal-800">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
