import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { TemplatesClient } from "@/components/admin/TemplatesClient";

async function TemplatesContent() {
  await connection();
  const admin = await requireAdminPage();

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      title="Portfolio Templates"
      description="Inspect reusable portfolio layouts, preview live templates, and control availability."
    >
      <TemplatesClient />
    </AdminShell>
  );
}

export default function AdminTemplatesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading templates...</div>}>
      <TemplatesContent />
    </Suspense>
  );
}
