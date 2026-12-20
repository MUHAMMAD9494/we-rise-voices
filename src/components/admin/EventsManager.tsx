"use client";

import React, { useState } from "react";
import { Calendar, MapPin, Pencil, Plus, Trash2, Users, X } from "lucide-react";
import type { Advocate, CommunityEvent, EventStatus, Lga, StateRecord } from "@/lib/types";
import { EVENT_CATEGORIES, EVENT_STATUS_LABELS } from "@/lib/types";
import { ImageUploadField } from "./ImageUploadField";
import { formatDate } from "@/lib/utils";

interface Props {
  events: CommunityEvent[];
  lgas: Lga[];
  states: StateRecord[];
  advocates: Advocate[];
  canWrite: boolean;
  onRefresh: () => Promise<void>;
}

const emptyEvent = () => ({
  title: "",
  summary: "",
  summary_ha: "",
  summary_kr: "",
  description: "",
  category: EVENT_CATEGORIES[0] as string,
  start_date: new Date().toISOString().slice(0, 10),
  end_date: "",
  location_label: "Maiduguri, Borno State",
  state_id: "borno",
  lga_id: "maiduguri",
  cover_image: "",
  registration_open: true,
  registration_url: "",
  attendance_count: "",
  status: "upcoming" as EventStatus,
  is_published: true,
  advocate_ids: [] as string[],
});

export function EventsManager({ events, lgas, states, advocates, canWrite, onRefresh }: Props) {
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState(emptyEvent());
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rsvpEvent, setRsvpEvent] = useState<CommunityEvent | null>(null);

  const openNew = () => {
    setForm(emptyEvent());
    setError(null);
    setEditingId("new");
  };

  const openEdit = (ev: CommunityEvent) => {
    setForm({
      title: ev.title,
      summary: ev.summary,
      summary_ha: ev.summary_ha ?? "",
      summary_kr: ev.summary_kr ?? "",
      description: ev.description,
      category: ev.category,
      start_date: ev.start_date.slice(0, 10),
      end_date: ev.end_date ? ev.end_date.slice(0, 10) : "",
      location_label: ev.location_label,
      state_id: ev.state_id || "borno",
      lga_id: ev.lga_id ?? "",
      cover_image: ev.cover_image ?? "",
      registration_open: ev.registration_open,
      registration_url: ev.registration_url ?? "",
      attendance_count: ev.attendance_count === null ? "" : String(ev.attendance_count),
      status: ev.status,
      is_published: ev.is_published,
      advocate_ids: ev.advocate_ids ?? [],
    });
    setError(null);
    setEditingId(ev.id);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url = editingId === "new" ? "/api/admin/events" : `/api/admin/events/${editingId}`;
      const method = editingId === "new" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          start_date: new Date(form.start_date).toISOString(),
          end_date: form.end_date ? new Date(form.end_date).toISOString() : "",
          lga_id: form.state_id === "borno" ? form.lga_id || null : null,
          attendance_count: form.attendance_count === "" ? null : Math.max(0, Number(form.attendance_count)),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Could not save event.");
        return;
      }
      setEditingId(null);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (ev: CommunityEvent) => {
    if (!window.confirm(`Delete event “${ev.title}”?`)) return;
    const res = await fetch(`/api/admin/events/${ev.id}`, { method: "DELETE" });
    if (res.ok) await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Community Events &amp; Activities Calendar
          </h2>
          <p className="text-xs text-cobalt-900/65">
            Publish upcoming youth dialogues, advocacy workshops, and town halls with built-in RSVP tracking and verified turnout counts.
          </p>
        </div>
        {canWrite && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-cobalt-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Event</span>
          </button>
        )}
      </div>

      {events.length === 0 ? (
        <div className="rounded-3xl border border-cobalt-900/10 bg-white p-10 text-center space-y-2">
          <Calendar className="mx-auto h-8 w-8 text-cobalt-400" />
          <p className="font-display text-base font-extrabold text-cobalt-950">No events scheduled yet</p>
          <p className="text-xs text-cobalt-900/60">
            Click &ldquo;Add Event&rdquo; to publish your first community dialogue, workshop, or town hall on /events.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-cobalt-900/10 bg-white shadow-sm"
            >
              <div className="relative h-32 bg-hero-mesh">
                {ev.cover_image && (
                  <img src={ev.cover_image} alt={ev.title} className="h-full w-full object-cover opacity-85" />
                )}
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-cobalt-950">
                    {ev.category}
                  </span>
                  <span className="rounded-full bg-cobalt-950/80 px-2.5 py-0.5 text-[10px] font-bold text-sun-300">
                    {EVENT_STATUS_LABELS[ev.status]}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-cobalt-900/60">
                  <span>{formatDate(ev.start_date)}</span>
                  <span className={ev.is_published ? "text-teal-700 font-bold" : "text-slate-500"}>
                    {ev.is_published ? "Published" : "Draft"}
                  </span>
                </div>
                <h3 className="font-display text-sm font-extrabold text-cobalt-950">{ev.title}</h3>
                <p className="text-xs text-cobalt-900/70 line-clamp-2 flex-1">{ev.summary}</p>
                <p className="inline-flex items-center gap-1 text-[11px] text-cobalt-900/60">
                  <MapPin className="h-3.5 w-3.5 text-sun-500 shrink-0" />
                  <span className="truncate">{ev.location_label}</span>
                </p>

                <div className="pt-3 border-t border-cobalt-900/8 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setRsvpEvent(ev)}
                    className="inline-flex items-center gap-1 rounded-full bg-cobalt-50 px-3 py-1 text-[11px] font-bold text-cobalt-800 hover:bg-cobalt-100 cursor-pointer"
                  >
                    <Users className="h-3 w-3" />
                    <span>{ev.rsvps.length} RSVPs</span>
                  </button>
                  {canWrite && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(ev)}
                        className="rounded-lg border border-cobalt-900/12 p-1.5 text-cobalt-700 hover:bg-canvas cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove(ev)}
                        className="rounded-lg border border-rose-200 p-1.5 text-coral-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RSVP Roster Modal */}
      {rsvpEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-cobalt-950/70 p-4 backdrop-blur-sm"
          onClick={() => setRsvpEvent(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl space-y-4 max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-cobalt-900/10 pb-3">
              <div>
                <h3 className="font-display text-lg font-extrabold text-cobalt-950">
                  Registered Attendees ({rsvpEvent.rsvps.length})
                </h3>
                <p className="text-xs text-cobalt-900/60">{rsvpEvent.title}</p>
              </div>
              <button type="button" onClick={() => setRsvpEvent(null)} className="p-1.5 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {rsvpEvent.rsvps.length === 0 ? (
              <p className="text-xs text-cobalt-900/65 py-6 text-center">No RSVPs recorded yet for this event.</p>
            ) : (
              <div className="divide-y divide-cobalt-900/10 text-xs">
                {rsvpEvent.rsvps.map((r) => (
                  <div key={r.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-cobalt-950">{r.full_name}</p>
                      <p className="text-[11px] text-cobalt-900/65">
                        {r.email}
                        {r.organisation ? ` · ${r.organisation}` : ""}
                        {r.lga_or_city ? ` · ${r.lga_or_city}` : ""}
                      </p>
                    </div>
                    <span className="text-[10px] text-cobalt-900/50 shrink-0">{formatDate(r.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Event Modal */}
      {editingId && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-cobalt-950/70 p-4 sm:py-10 backdrop-blur-sm"
          onClick={() => setEditingId(null)}
        >
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-cobalt-900/10 pb-3">
              <h3 className="font-display text-xl font-extrabold text-cobalt-950">
                {editingId === "new" ? "Add Community Event" : "Edit Community Event"}
              </h3>
              <button type="button" onClick={() => setEditingId(null)} className="p-1.5 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Event Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  {EVENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as EventStatus })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  {Object.entries(EVENT_STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">Start Date *</label>
                <input
                  type="date"
                  required
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">End Date (optional)</label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">State</label>
                <select
                  value={form.state_id}
                  onChange={(e) => setForm({ ...form, state_id: e.target.value })}
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                >
                  {states.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.official_name}
                    </option>
                  ))}
                </select>
              </div>
              {form.state_id === "borno" && (
                <div>
                  <label className="block text-xs font-bold text-cobalt-900 mb-1">Borno LGA (optional)</label>
                  <select
                    value={form.lga_id}
                    onChange={(e) => setForm({ ...form, lga_id: e.target.value })}
                    className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                  >
                    <option value="">State-wide</option>
                    {lgas.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.official_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Venue / Location Label *</label>
              <input
                required
                value={form.location_label}
                onChange={(e) => setForm({ ...form, location_label: e.target.value })}
                placeholder="e.g. Maiduguri Youth Hub, Borno State"
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <ImageUploadField
              label="Event Cover Photograph"
              folder="events"
              value={form.cover_image}
              onChange={(cover_image) => setForm({ ...form, cover_image })}
              onUploadingChange={setUploadingPhoto}
            />

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Short Summary (English) *</label>
              <textarea
                required
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Summary — Hausa (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.summary_ha}
                  onChange={(e) => setForm({ ...form, summary_ha: e.target.value })}
                  placeholder="Takaitaccen bayanin taron da Hausa…"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Summary — Kanuri (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.summary_kr}
                  onChange={(e) => setForm({ ...form, summary_kr: e.target.value })}
                  placeholder="Bayan Kanuri…"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
            </div>

            {advocates.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1.5">
                  Tagged Advocates (links this event automatically onto their public profile)
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto rounded-xl border border-cobalt-900/10 bg-canvas p-2.5">
                  {advocates.map((a) => {
                    const checked = form.advocate_ids.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            advocate_ids: checked
                              ? form.advocate_ids.filter((x) => x !== a.id)
                              : [...form.advocate_ids, a.id],
                          })
                        }
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                          checked ? "bg-cobalt-700 text-white" : "bg-white text-cobalt-900 border border-cobalt-900/12"
                        }`}
                      >
                        {a.full_name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-cobalt-900 mb-1">Full Event Details / Agenda</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  External Registration Link (optional — leave blank for built-in RSVP)
                </label>
                <input
                  type="url"
                  value={form.registration_url}
                  onChange={(e) => setForm({ ...form, registration_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-cobalt-900 mb-1">
                  Verified Post-Event Attendance Count (optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.attendance_count}
                  onChange={(e) => setForm({ ...form, attendance_count: e.target.value })}
                  placeholder="Leave blank until completed"
                  className="w-full rounded-xl border border-cobalt-900/15 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-bold text-cobalt-950">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                />
                Published publicly
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.registration_open}
                  onChange={(e) => setForm({ ...form, registration_open: e.target.checked })}
                />
                Accept online RSVPs
              </label>
            </div>

            {error && <p className="text-xs font-bold text-coral-600">{error}</p>}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-full border border-cobalt-900/15 px-5 py-2 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploadingPhoto}
                className="rounded-full bg-cobalt-700 px-6 py-2 text-xs font-extrabold text-white hover:bg-cobalt-600 disabled:opacity-50 cursor-pointer"
              >
                {uploadingPhoto ? "Uploading photo…" : saving ? "Saving…" : "Save Event"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
