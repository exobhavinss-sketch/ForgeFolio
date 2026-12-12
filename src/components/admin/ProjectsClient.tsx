"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

interface ProjectRow {
  order_id: number;
  order_code: string;
  package_id: string;
  order_status: string;
  customer_name: string;
  student_name: string | null;
  profile_id: number | null;
  is_draft: number | null;
  project_id: number | null;
  slug: string | null;
  production_status: string | null;
  completeness_score: number | null;
  template_name: string | null;
}

export function ProjectsClient() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/projects")
      .then((r) => r.json())
      .then((json: { projects?: ProjectRow[] }) => setProjects(json.projects || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-muted">Loading paid portfolio projects...</p>;
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
        No paid orders found yet. Mark an order as Paid in the Orders module to begin portfolio production.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {projects.map((p) => (
        <div
          key={p.order_id}
          className="rounded-2xl border border-border bg-surface p-6 flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-primary">
                {p.order_code}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-background border border-border">
                {p.production_status || "Not Generated"}
              </span>
            </div>

            <h2 className="text-lg font-semibold text-foreground">
              {p.student_name || p.customer_name}
            </h2>
            <p className="text-xs text-muted">
              Package: <span className="capitalize">{p.package_id}</span> • Order Status:{" "}
              {p.order_status}
            </p>
            <p className="text-xs text-muted">
              Template: {p.template_name || "Unselected"} • Info:{" "}
              {p.profile_id
                ? p.is_draft === 1
                  ? "Draft saved"
                  : `Submitted (${p.completeness_score ?? 0}% complete)`
                : "Awaiting submission"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-border">
            <Button asChild variant="default" size="sm" className="flex-1">
              <Link href={`/admin/projects/${p.order_id}`}>
                Open Production Workbench
              </Link>
            </Button>
            {p.slug && (
              <Button asChild variant="outline" size="sm">
                <Link href={`/portfolio/${p.slug}`} target="_blank">
                  Preview
                </Link>
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
