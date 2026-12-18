"use client";

import React, { useMemo, useState } from "react";
import { Check, Globe2, Layers, MapPin, Save, Search, UserCheck, Users } from "lucide-react";
import type { Advocate, CoverageOverride, Lga, StateRecord } from "@/lib/types";
import { COVERAGE_LABELS } from "@/lib/types";
import type { LgaSummary, StateSummary } from "@/lib/queries";

interface Props {
  lgas: Lga[];
  summaries: LgaSummary[];
  states: StateRecord[];
  stateSummaries: StateSummary[];
  advocates: Advocate[];
  canWrite: boolean;
  onRefresh: () => Promise<void>;
}

type ScopeTab = "borno" | "northeast" | "national";

export function MapManager({
  lgas,
  summaries,
  states,
  stateSummaries,
  advocates,
  canWrite,
  onRefresh,
}: Props) {
  const [scope, setScope] = useState<ScopeTab>("borno");

  // Level 1: Borno 27 LGAs state
  const summaryById = useMemo(() => new Map(summaries.map((s) => [s.id, s])), [summaries]);
  const [selectedLgaId, setSelectedLgaId] = useState(lgas[0]?.id ?? "maiduguri");
  const currentLga = lgas.find((l) => l.id === selectedLgaId) ?? lgas[0];

  const [lgaCoverage, setLgaCoverage] = useState<CoverageOverride>(
    currentLga?.coverage_override ?? "auto"
  );
  const [leadId, setLeadId] = useState<string>(currentLga?.lead_advocate_id ?? "");
  const [lgaSummary, setLgaSummary] = useState<string>(currentLga?.summary ?? "");
  const [assignExtraId, setAssignExtraId] = useState<string>("");

  // Level 2 & 3: North-East (6) & All Nigeria (36 + FCT) state
  const stateSummaryById = useMemo(
    () => new Map(stateSummaries.map((s) => [s.id, s])),
    [stateSummaries]
  );
  const [stateSearch, setStateSearch] = useState("");
  const [selectedStateId, setSelectedStateId] = useState(states[0]?.id ?? "borno");
  const currentState = states.find((s) => s.id === selectedStateId) ?? states[0];

  const [stateCoverage, setStateCoverage] = useState<CoverageOverride>(
    currentState?.coverage_override ?? "auto"
  );
  const [coordAdvId, setCoordAdvId] = useState<string>(
    currentState?.coordinator_advocate_id ?? ""
  );
  const [coordName, setCoordName] = useState<string>(currentState?.coordinator_name ?? "");
  const [coordTitle, setCoordTitle] = useState<string>(
    currentState?.coordinator_title ?? "State Coordinator"
  );
  const [stateSummaryText, setStateSummaryText] = useState<string>(currentState?.summary ?? "");
  const [localRep, setLocalRep] = useState<string>(currentState?.local_representation ?? "");

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectLga = (lga: Lga) => {
    setSelectedLgaId(lga.id);
    setLgaCoverage(lga.coverage_override);
    setLeadId(lga.lead_advocate_id ?? "");
    setLgaSummary(lga.summary);
    setAssignExtraId("");
    setFeedback(null);
  };

  const selectState = (st: StateRecord) => {
    setSelectedStateId(st.id);
    setStateCoverage(st.coverage_override);
    setCoordAdvId(st.coordinator_advocate_id ?? "");
    setCoordName(st.coordinator_name);
    setCoordTitle(st.coordinator_title || "State Coordinator");
    setStateSummaryText(st.summary);
    setLocalRep(st.local_representation);
    setFeedback(null);
  };

  const visibleStates = useMemo(() => {
    const base = scope === "northeast" ? states.filter((s) => s.zone === "North-East") : states;
    const q = stateSearch.trim().toLowerCase();
    return base
      .filter((s) => !q || `${s.name} ${s.official_name} ${s.zone}`.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [states, scope, stateSearch]);

  const lgaAdvocates = advocates.filter(
    (a) => (a.state_id || "borno") === "borno" && a.lga_id === selectedLgaId
  );
  const otherBornoAdvocates = advocates.filter(
    (a) => (a.state_id || "borno") === "borno" && a.lga_id !== selectedLgaId
  );

  const saveLga = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLga) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/lgas/${currentLga.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coverage_override: lgaCoverage,
          lead_advocate_id: leadId || null,
          summary: lgaSummary,
          assign_advocate_ids: assignExtraId ? [assignExtraId] : undefined,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(`Error: ${json.error || "Update failed"}`);
        return;
      }
      setAssignExtraId("");
      await onRefresh();
      setFeedback(`Saved changes for ${currentLga.official_name}. Public map updated immediately.`);
    } finally {
      setSaving(false);
    }
  };

  const saveState = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentState) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/states/${currentState.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coverage_override: stateCoverage,
          coordinator_advocate_id: coordAdvId || null,
          coordinator_name: coordName,
          coordinator_title: coordTitle || "State Coordinator",
          summary: stateSummaryText,
          local_representation: localRep,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(`Error: ${json.error || "Update failed"}`);
        return;
      }
      await onRefresh();
      setFeedback(`Saved geographical settings for ${currentState.official_name}.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Geographical Network Management (3-Level Map)
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Manage all 27 Borno LGAs, all 6 North-East states, and all 36 Nigerian states + FCT Abuja.
          </p>
        </div>

        {/* 3-Level Sub-Tabs */}
        <div className="inline-flex rounded-2xl border border-cobalt-900/12 bg-white p-1 shadow-sm">
          {(
            [
              { id: "borno", label: "Borno (27 LGAs)", icon: MapPin },
              { id: "northeast", label: "North-East (6)", icon: Layers },
              { id: "national", label: "All Nigeria (37)", icon: Globe2 },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const on = scope === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setScope(t.id);
                  setFeedback(null);
                  if (t.id === "northeast" && currentState?.zone !== "North-East") {
                    const b = states.find((s) => s.id === "borno");
                    if (b) selectState(b);
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                  on ? "bg-cobalt-700 text-white shadow" : "text-cobalt-800 hover:bg-cobalt-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          LEVEL 1: BORNO STATE (27 LGAs)
      ===================================================================== */}
      {scope === "borno" && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-cobalt-900/10 bg-white p-3 max-h-[600px] overflow-y-auto space-y-1.5 shadow-sm">
            {lgas.map((l) => {
              const sum = summaryById.get(l.id);
              const active = l.id === selectedLgaId;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => selectLga(l)}
                  className={`w-full text-left flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs transition-all cursor-pointer ${
                    active ? "bg-cobalt-700 text-white shadow" : "hover:bg-cobalt-50 text-cobalt-950"
                  }`}
                >
                  <span className="flex items-center gap-2 font-bold truncate">
                    <MapPin className={`h-3.5 w-3.5 shrink-0 ${active ? "text-sun-400" : "text-cobalt-500"}`} />
                    <span className="truncate">{l.official_name}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    <span className={`text-[10px] font-bold ${active ? "text-sun-300" : "text-cobalt-900/60"}`}>
                      {sum?.count ?? 0}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        sum?.status === "active"
                          ? active
                            ? "bg-teal-400/25 text-teal-100"
                            : "bg-teal-100 text-teal-800"
                          : sum?.status === "developing"
                          ? active
                            ? "bg-sun-400/25 text-sun-200"
                            : "bg-sun-100 text-amber-800"
                          : active
                          ? "bg-white/15 text-cobalt-100"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {COVERAGE_LABELS[sum?.status ?? "not_covered"]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {currentLga && (
            <form
              onSubmit={saveLga}
              className="lg:col-span-7 rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cobalt-900/10 pb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-teal-600">
                    Borno State · Editing LGA
                  </p>
                  <h3 className="font-display text-2xl font-extrabold text-cobalt-950">
                    {currentLga.official_name}
                  </h3>
                </div>
                <span className="rounded-full bg-cobalt-50 px-3 py-1 text-xs font-bold text-cobalt-800">
                  Live Status: {COVERAGE_LABELS[summaryById.get(currentLga.id)?.status ?? "not_covered"]}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1.5">
                    Coverage Status Mode
                  </label>
                  <select
                    disabled={!canWrite}
                    value={lgaCoverage}
                    onChange={(e) => setLgaCoverage(e.target.value as CoverageOverride)}
                    className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-sm"
                  >
                    <option value="auto">Automatic (Active if published advocates exist)</option>
                    <option value="active">Force Active</option>
                    <option value="developing">Developing Coverage</option>
                    <option value="not_covered">Not Yet Covered</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1.5 flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-sun-600" />
                    <span>Assigned LGA Lead Advocate</span>
                  </label>
                  <select
                    disabled={!canWrite}
                    value={leadId}
                    onChange={(e) => setLeadId(e.target.value)}
                    className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-sm"
                  >
                    <option value="">— No Lead Advocate Assigned —</option>
                    {advocates
                      .filter((a) => (a.state_id || "borno") === "borno")
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.full_name} ({a.lga_id === currentLga.id ? "Currently here" : `Move from ${a.lga_id}`})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1.5">
                  LGA Public Summary (optional)
                </label>
                <textarea
                  rows={3}
                  disabled={!canWrite}
                  value={lgaSummary}
                  onChange={(e) => setLgaSummary(e.target.value)}
                  placeholder={`Short overview of WE RISE VOICES community activities in ${currentLga.name}…`}
                  className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="rounded-2xl border border-cobalt-900/10 bg-canvas/70 p-4 space-y-3">
                <p className="text-xs font-bold text-cobalt-900 flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-teal-600" />
                  <span>Assigned Advocates in {currentLga.name} ({lgaAdvocates.length})</span>
                </p>
                {lgaAdvocates.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {lgaAdvocates.map((a) => (
                      <span
                        key={a.id}
                        className="rounded-full bg-white border border-cobalt-900/12 px-3 py-1 text-xs font-semibold text-cobalt-900"
                      >
                        {a.full_name} {currentLga.lead_advocate_id === a.id ? "★" : ""}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-cobalt-900/60">No advocates assigned to {currentLga.name} yet.</p>
                )}

                {canWrite && otherBornoAdvocates.length > 0 && (
                  <div className="pt-2 border-t border-cobalt-900/10">
                    <label className="block text-[11px] font-bold text-cobalt-800 mb-1">
                      Assign an additional Borno advocate to {currentLga.name}:
                    </label>
                    <select
                      value={assignExtraId}
                      onChange={(e) => setAssignExtraId(e.target.value)}
                      className="w-full rounded-xl border border-cobalt-900/15 bg-white px-3 py-2 text-xs"
                    >
                      <option value="">— Select an advocate to move into {currentLga.name} —</option>
                      {otherBornoAdvocates.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.full_name} (currently in {a.lga_id})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {feedback && (
                <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-2.5 text-xs font-semibold text-teal-800 flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              {canWrite && (
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                    <span>{saving ? "Saving…" : `Update ${currentLga.name}`}</span>
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      )}

      {/* =====================================================================
          LEVEL 2 & 3: NORTH-EAST (6 STATES) & ALL NIGERIA (36 STATES + FCT)
      ===================================================================== */}
      {scope !== "borno" && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-3">
            {scope === "national" && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt-400" />
                <input
                  type="search"
                  value={stateSearch}
                  onChange={(e) => setStateSearch(e.target.value)}
                  placeholder="Search all 36 states, FCT or zone…"
                  className="w-full rounded-xl border border-cobalt-900/15 bg-white py-2.5 pl-10 pr-4 text-xs"
                />
              </div>
            )}

            <div className="rounded-2xl border border-cobalt-900/10 bg-white p-3 max-h-[560px] overflow-y-auto space-y-1.5 shadow-sm">
              {visibleStates.map((st) => {
                const sum = stateSummaryById.get(st.id);
                const active = st.id === selectedStateId;
                const badgeText =
                  sum?.status === "active"
                    ? "Active"
                    : sum?.status === "developing"
                    ? "Developing"
                    : "In Progress";
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => selectState(st)}
                    className={`w-full text-left flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs transition-all cursor-pointer ${
                      active ? "bg-cobalt-700 text-white shadow" : "hover:bg-cobalt-50 text-cobalt-950"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-bold truncate">{st.official_name}</p>
                      <p className={`text-[10px] ${active ? "text-cobalt-200" : "text-cobalt-900/55"}`}>
                        {st.zone} · {sum?.count ?? 0} advocates
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        sum?.status === "active"
                          ? active
                            ? "bg-teal-400/25 text-teal-100"
                            : "bg-teal-100 text-teal-800"
                          : sum?.status === "developing"
                          ? active
                            ? "bg-sun-400/25 text-sun-200"
                            : "bg-sun-100 text-amber-800"
                          : active
                          ? "bg-white/15 text-cobalt-100"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {badgeText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {currentState && (
            <form
              onSubmit={saveState}
              className="lg:col-span-7 rounded-2xl border border-cobalt-900/10 bg-white p-6 shadow-sm space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cobalt-900/10 pb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-teal-600">
                    {currentState.zone} · State-Level Network
                  </p>
                  <h3 className="font-display text-2xl font-extrabold text-cobalt-950">
                    {currentState.official_name}
                  </h3>
                </div>
                <span className="rounded-full bg-cobalt-50 px-3 py-1 text-xs font-bold text-cobalt-800">
                  Registered Advocates: {stateSummaryById.get(currentState.id)?.count ?? 0}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1.5">
                    Geographical Coverage Status
                  </label>
                  <select
                    disabled={!canWrite}
                    value={stateCoverage}
                    onChange={(e) => setStateCoverage(e.target.value as CoverageOverride)}
                    className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-xs"
                  >
                    <option value="auto">Automatic (Active if published advocates exist)</option>
                    <option value="active">Active Network</option>
                    <option value="developing">Developing Coverage</option>
                    <option value="not_covered">Network Development in Progress</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1.5">
                    Link Advocate as Lead State Coordinator
                  </label>
                  <select
                    disabled={!canWrite}
                    value={coordAdvId}
                    onChange={(e) => setCoordAdvId(e.target.value)}
                    className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2.5 text-xs"
                  >
                    <option value="">— None linked —</option>
                    {advocates.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.full_name} ({a.state})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1">
                    Or Appointed State Coordinator Name (if not in Advocate Directory)
                  </label>
                  <input
                    disabled={!canWrite}
                    value={coordName}
                    onChange={(e) => setCoordName(e.target.value)}
                    placeholder="Leave blank if no coordinator appointed yet"
                    className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1">
                    Coordinator Official Title
                  </label>
                  <input
                    disabled={!canWrite}
                    value={coordTitle}
                    onChange={(e) => setCoordTitle(e.target.value)}
                    placeholder="State Coordinator / Lead State Advocate"
                    className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Available Local Representation
                </label>
                <input
                  disabled={!canWrite}
                  value={localRep}
                  onChange={(e) => setLocalRep(e.target.value)}
                  placeholder="e.g. Campus chapters, partner CBOs, or LGAs represented"
                  className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  State Network Overview (public summary)
                </label>
                <textarea
                  rows={3}
                  disabled={!canWrite}
                  value={stateSummaryText}
                  onChange={(e) => setStateSummaryText(e.target.value)}
                  placeholder={`Overview of WE RISE VOICES presence or plans in ${currentState.official_name}…`}
                  className="w-full rounded-xl border border-cobalt-900/15 bg-canvas px-3.5 py-2 text-xs"
                />
              </div>

              {feedback && (
                <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-2.5 text-xs font-semibold text-teal-800 flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              {canWrite && (
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-6 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                    <span>{saving ? "Saving…" : `Update ${currentState.name}`}</span>
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
