import React from "react";
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Administration Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await requireAdminPage("dashboard:view");
  return <AdminDashboard />;
}
