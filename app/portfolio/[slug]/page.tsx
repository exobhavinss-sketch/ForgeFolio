import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { getCurrentAdmin } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";
import { buildRenderDataForOrder } from "@/lib/services/portfolio";
import { PortfolioRenderer } from "@/components/portfolio-templates/PortfolioRenderer";

const PUBLISHED_STATUSES = new Set([
  "approved",
  "ready_for_delivery",
  "delivered",
]);

function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]{2,80}$/.test(slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  if (!isValidSlug(slug)) {
    return { title: "Portfolio Not Found" };
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT ppm.order_id, ppm.production_status, sp.full_name, sp.headline, sp.about_me
       FROM portfolio_projects_management ppm
       JOIN student_portfolio_profiles sp ON sp.order_id = ppm.order_id
       WHERE ppm.slug = ?`,
    )
    .get(slug) as
    | {
        order_id: number;
        production_status: string;
        full_name: string;
        headline: string;
        about_me: string;
      }
    | undefined;

  if (!row || !PUBLISHED_STATUSES.has(row.production_status)) {
    return { title: "Portfolio | FolioForge" };
  }

  const title = row.headline
    ? `${row.full_name} — ${row.headline}`
    : `${row.full_name} | Portfolio`;
  const description =
    row.about_me.slice(0, 160) || `Personal portfolio of ${row.full_name}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
    },
  };
}

async function PortfolioContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  if (!isValidSlug(slug)) {
    notFound();
  }

  const db = getDb();
  const row = db
    .prepare(
      "SELECT order_id, production_status FROM portfolio_projects_management WHERE slug = ?",
    )
    .get(slug) as { order_id: number; production_status: string } | undefined;

  if (!row) {
    notFound();
  }

  const isPublished = PUBLISHED_STATUSES.has(row.production_status);
  if (!isPublished) {
    const admin = await getCurrentAdmin();
    if (!admin) {
      notFound();
    }
  }

  const data = await buildRenderDataForOrder(row.order_id, {
    includePrivateResumeUrl: true,
  });

  if (!data) {
    notFound();
  }

  return <PortfolioRenderer data={data} />;
}

export default function PortfolioSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted">
          Loading portfolio...
        </div>
      }
    >
      <PortfolioContent params={params} />
    </Suspense>
  );
}
