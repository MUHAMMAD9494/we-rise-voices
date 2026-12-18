"use client";

import React, { useState } from "react";
import { History, Plus, ShieldCheck, Trash2, UserPlus, X } from "lucide-react";
import type { AuditLog, PublicUser, Role } from "@/lib/types";
import { ROLE_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface Props {
  users: PublicUser[];
  auditLogs: AuditLog[];
  currentUserId: string;
  canManageUsers: boolean;
  onRefresh: () => Promise<void>;
}

export function UsersAndAuditManager({
  users,
  auditLogs,
  currentUserId,
  canManageUsers,
  onRefresh,
}: Props) {
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<Role>("content_editor");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, full_name: fullName, role, password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Failed to create account.");
        return;
      }
      setCreating(false);
      setEmail("");
      setFullName("");
      setPassword("");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u: PublicUser) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: u.full_name, role: u.role, is_active: !u.is_active }),
    });
    if (res.ok) await onRefresh();
  };

  const removeUser = async (u: PublicUser) => {
    if (!window.confirm(`Delete administrator account ${u.email}?`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    if (res.ok) await onRefresh();
  };

  return (
    <div className="space-y-8">
      {canManageUsers && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
                Role-Based Access Control (Admin Users)
              </h2>
              <p className="text-xs text-cobalt-900/65">
                Assign least-privilege roles across Super Administrators, Content Editors, Advocate Managers, and Read-only Viewers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="inline-flex items-center gap-2 rounded-full bg-cobalt-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-cobalt-600 cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add Admin User</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-cobalt-900/10 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-cobalt-900/10 bg-canvas text-[11px] uppercase tracking-wider text-cobalt-700">
                <tr>
                  <th className="px-4 py-3">Administrator</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cobalt-900/8">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-cobalt-950">{u.full_name}</p>
                      <p className="text-[11px] text-cobalt-900/60">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-cobalt-50 px-2.5 py-0.5 text-[11px] font-bold text-cobalt-800">
                        <ShieldCheck className="h-3 w-3 text-teal-600" />
                        {ROLE_LABELS[u.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={u.is_active ? "font-bold text-teal-700" : "text-slate-500"}>
                        {u.is_active ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.id !== currentUserId && (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => toggleActive(u)}
                            className="rounded-lg border border-cobalt-900/15 px-2.5 py-1 text-[11px] font-bold text-cobalt-800 hover:bg-canvas cursor-pointer"
                          >
                            {u.is_active ? "Suspend" : "Activate"}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeUser(u)}
                            className="rounded-lg border border-rose-200 p-1 text-coral-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Audit Logs */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-cobalt-600" />
          <h2 className="font-display text-2xl font-extrabold text-cobalt-950">
            Administrative Audit Log
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-cobalt-900/10 bg-white shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-cobalt-900/10 bg-canvas text-[11px] uppercase tracking-wider text-cobalt-700">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cobalt-900/8">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-2.5 whitespace-nowrap text-cobalt-900/60">
                    {formatDate(log.at, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-cobalt-800">{log.user_email}</td>
                  <td className="px-4 py-2.5">
                    <span className="rounded-full bg-cobalt-50 px-2 py-0.5 text-[10px] font-extrabold text-cobalt-700">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-cobalt-900/85">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {creating && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-cobalt-950/70 p-4 backdrop-blur-sm"
          onClick={() => setCreating(false)}
        >
          <form
            onSubmit={createUser}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-cobalt-900/10 pb-3">
              <h3 className="font-display text-lg font-extrabold text-cobalt-950">Create Admin User</h3>
              <button type="button" onClick={() => setCreating(false)} className="cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              >
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Initial Password (min. 10 chars, upper, lower, digit) *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-cobalt-900/15 px-3.5 py-2 text-sm"
              />
            </div>

            {error && <p className="text-xs font-bold text-coral-600">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="rounded-full border px-4 py-2 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1 rounded-full bg-cobalt-700 px-5 py-2 text-xs font-extrabold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{saving ? "Creating…" : "Create Account"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
