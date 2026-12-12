import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { SubmissionsClient } from "@/components/admin/SubmissionsClient";

async function SubmissionsContent() {
  await connection();
  const admin = await requireAdminPage();

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      title="Student Information"
      description="Inspect submitted student profiles, verify private uploads, and make editorial corrections."
    >
      <SubmissionsClient />
    </AdminShell>
  );
}

export default function AdminSubmissionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading submissions...</div>}>
      <SubmissionsContent />
    </Suspense>
  );
}
