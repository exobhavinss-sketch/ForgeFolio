import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProjectWorkbenchClient } from "@/components/admin/ProjectWorkbenchClient";

async function ProjectWorkbenchContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  await connection();
  const admin = await requireAdminPage();
  const { orderId } = await params;
  const numericId = Number(orderId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      title={`Project Workbench — Order #${numericId}`}
      description="Review student data, assign templates, generate previews, and approve for publication."
    >
      <ProjectWorkbenchClient orderId={numericId} />
    </AdminShell>
  );
}

export default function AdminProjectOrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading project workbench...</div>}>
      <ProjectWorkbenchContent params={params} />
    </Suspense>
  );
}
