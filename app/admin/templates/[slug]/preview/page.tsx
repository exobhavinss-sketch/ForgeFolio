import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { requireAdminPage } from "@/lib/auth/admin";
import type { TemplateSlug } from "@/lib/db/types";
import { getTemplatePreviewSampleData } from "@/lib/templates/sample-data";
import { PortfolioRenderer } from "@/components/portfolio-templates/PortfolioRenderer";

const VALID_SLUGS: TemplateSlug[] = [
  "developer-pro",
  "minimal-student",
  "creative-professional",
];

async function TemplatePreviewContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  await requireAdminPage();
  const { slug } = await params;

  if (!VALID_SLUGS.includes(slug as TemplateSlug)) {
    notFound();
  }

  const sampleData = getTemplatePreviewSampleData(slug as TemplateSlug);
  return <PortfolioRenderer data={sampleData} />;
}

export default function AdminTemplatePreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading template preview...</div>}>
      <TemplatePreviewContent params={params} />
    </Suspense>
  );
}
