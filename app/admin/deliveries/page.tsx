import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { DeliveriesClient } from "@/components/admin/DeliveriesClient";

async function DeliveriesContent() {
  await connection();
  const admin = await requireAdminPage();

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      title="Website Deliveries"
      description="Record live deployment URLs, generate customer delivery portals, and send WhatsApp confirmations."
    >
      <DeliveriesClient />
    </AdminShell>
  );
}

export default function AdminDeliveriesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading deliveries...</div>}>
      <DeliveriesContent />
    </Suspense>
  );
}
