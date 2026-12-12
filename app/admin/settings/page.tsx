import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsClient } from "@/components/admin/SettingsClient";

async function SettingsContent() {
  await connection();
  const admin = await requireAdminPage();

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      title="Settings"
      description="Configure turnaround defaults, package revision limits, token expirations, and storage readiness."
    >
      <SettingsClient />
    </AdminShell>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading settings...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
