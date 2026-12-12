import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { EnquiriesClient } from "@/components/admin/EnquiriesClient";

async function EnquiriesContent() {
  await connection();
  const admin = await requireAdminPage();

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      title="Enquiries"
      description="Review incoming student enquiries and convert verified leads into unpaid orders."
    >
      <EnquiriesClient />
    </AdminShell>
  );
}

export default function AdminEnquiriesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading enquiries...</div>}>
      <EnquiriesContent />
    </Suspense>
  );
}
