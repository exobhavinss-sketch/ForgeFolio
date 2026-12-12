import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { CheckCircle2, ExternalLink, Share2 } from "lucide-react";

import { getDb } from "@/lib/db/sqlite";
import { sha256Hex } from "@/lib/security/crypto";
import { Button } from "@/components/ui/Button";

async function DeliveryContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  await connection();
  const { token } = await params;
  const db = getDb();
  const tokenHash = sha256Hex(token);

  const delivery = db
    .prepare(
      `SELECT d.published_url, d.deployment_status, d.delivery_date,
              d.customer_approved, d.delivery_notes,
              o.order_code, o.package_id,
              c.full_name AS customer_name,
              ppm.slug
       FROM portfolio_deliveries d
       JOIN orders o ON o.id = d.order_id
       JOIN customers c ON c.id = o.customer_id
       JOIN portfolio_projects_management ppm ON ppm.id = d.project_id
       WHERE d.delivery_token_hash = ?`,
    )
    .get(tokenHash) as
    | {
        published_url: string;
        deployment_status: string;
        delivery_date: string | null;
        customer_approved: number;
        delivery_notes: string;
        order_code: string;
        package_id: string;
        customer_name: string;
        slug: string;
      }
    | undefined;

  if (!delivery) {
    return (
      <div className="max-w-lg mx-auto rounded-2xl border border-border bg-surface p-8 text-center space-y-4">
        <h1 className="text-2xl font-semibold">Delivery Record Not Found</h1>
        <p className="text-sm text-muted">
          This delivery link is invalid or has been replaced. Contact FolioForge for assistance.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href="/contact">Contact FolioForge</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <p className="text-xs font-medium uppercase tracking-wider text-primary">
          Order {delivery.order_code} • {delivery.package_id} Package
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold text-foreground">
          Your Portfolio Website Is Ready, {delivery.customer_name}
        </h1>
        <p className="text-sm text-muted">
          Deployment status:{" "}
          <strong className="text-foreground capitalize">
            {delivery.deployment_status.replace(/_/g, " ")}
          </strong>
          {delivery.delivery_date && ` • Delivered on ${delivery.delivery_date.slice(0, 10)}`}
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild variant="default" size="lg">
            <a
              href={delivery.published_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2"
            >
              Open Live Website <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href={`/portfolio/${delivery.slug}`} target="_blank">
              View Hosted Preview
            </Link>
          </Button>
        </div>
      </div>

      {delivery.delivery_notes && (
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-2">
          <h2 className="text-sm font-semibold text-foreground">Delivery Notes</h2>
          <p className="text-sm text-muted leading-relaxed">{delivery.delivery_notes}</p>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Share2 className="h-4 w-4 text-primary" />
          How to Share Your Portfolio
        </h2>
        <ul className="list-disc list-inside space-y-1.5 text-sm text-muted">
          <li>Add your live URL to the top contact header of your PDF resume.</li>
          <li>Feature the link in your LinkedIn profile bio and Featured section.</li>
          <li>Pin your portfolio URL in your GitHub profile README and website field.</li>
          <li>Include the link when applying for internships, placements, and hackathons.</li>
        </ul>
      </div>
    </div>
  );
}

export default function DeliveryPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <section className="py-20 bg-background text-foreground">
      <div className="max-w-5xl mx-auto px-6">
        <Suspense
          fallback={
            <div className="max-w-lg mx-auto rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
              Loading delivery confirmation...
            </div>
          }
        >
          <DeliveryContent params={params} />
        </Suspense>
      </div>
    </section>
  );
}
