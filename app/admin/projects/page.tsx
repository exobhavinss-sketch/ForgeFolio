import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProjectsClient } from "@/components/admin/ProjectsClient";

async function ProjectsContent() {
  await connection();
  const admin = await requireAdminPage();

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      title="Portfolio Projects"
      description="Generate personalized portfolios from verified student submissions, preview, and approve for delivery."
    >
      <ProjectsClient />
    </AdminShell>
  );
}

export default function AdminProjectsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading projects...</div>}>
      <ProjectsContent />
    </Suspense>
  );
}
