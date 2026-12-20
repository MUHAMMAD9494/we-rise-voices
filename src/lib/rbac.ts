import type { Role } from "./types";

export type Permission =
  | "dashboard:view"
  | "advocates:read"
  | "advocates:write"
  | "advocates:delete"
  | "advocates:consent" // view/edit private safeguarding & consent records
  | "map:write"
  | "media:write"
  | "programmes:write"
  | "partners:write"
  | "enquiries:read"
  | "enquiries:write"
  | "applications:read"
  | "applications:write"
  | "events:write"
  | "resources:write"
  | "galleries:write"
  | "reports:export"
  | "content:write"
  | "stats:write"
  | "uploads:write"
  | "users:manage"
  | "audit:read"
  | "system:manage";

const MATRIX: Record<Role, Permission[]> = {
  super_admin: [
    "dashboard:view",
    "advocates:read",
    "advocates:write",
    "advocates:delete",
    "advocates:consent",
    "map:write",
    "media:write",
    "programmes:write",
    "partners:write",
    "enquiries:read",
    "enquiries:write",
    "applications:read",
    "applications:write",
    "events:write",
    "resources:write",
    "galleries:write",
    "reports:export",
    "content:write",
    "stats:write",
    "uploads:write",
    "users:manage",
    "audit:read",
    "system:manage",
  ],
  content_editor: [
    "dashboard:view",
    "advocates:read",
    "media:write",
    "programmes:write",
    "partners:write",
    "enquiries:read",
    "enquiries:write",
    "events:write",
    "resources:write",
    "galleries:write",
    "content:write",
    "stats:write",
    "uploads:write",
  ],
  advocate_manager: [
    "dashboard:view",
    "advocates:read",
    "advocates:write",
    "advocates:consent",
    "map:write",
    "uploads:write",
    "enquiries:read",
    "applications:read",
    "applications:write",
    "reports:export",
  ],
  viewer: ["dashboard:view", "advocates:read", "enquiries:read"],
};

export function can(role: Role | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return MATRIX[role]?.includes(permission) ?? false;
}

export function permissionsFor(role: Role): Permission[] {
  return MATRIX[role] ?? [];
}
