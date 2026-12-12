import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { CustomersClient } from "@/components/admin/CustomersClient";

async function CustomersContent() {
  await connection();
  const admin = await requireAdminPage();

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      title="Customers"
      description="Manage student customer profiles, enquiries, and order histories."
    >
      <CustomersClient />
    </AdminShell>
  );
}

export default function AdminCustomersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading customers...</div>}>
      <CustomersContent />
    </Suspense>
  );
}
