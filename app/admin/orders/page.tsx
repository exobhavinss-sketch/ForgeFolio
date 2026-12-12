import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrdersClient } from "@/components/admin/OrdersClient";

async function OrdersContent() {
  await connection();
  const admin = await requireAdminPage();

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      title="Orders"
      description="Manage payments, track production status, and generate secure student submission links."
    >
      <OrdersClient />
    </AdminShell>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading orders...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
