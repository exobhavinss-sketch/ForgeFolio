import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";

import { buildRenderDataForOrder } from "@/lib/services/portfolio";
import { validateReviewToken } from "@/lib/services/tokens";
import { CustomerReviewClient } from "@/components/portal/CustomerReviewClient";
import { Button } from "@/components/ui/Button";

async function ReviewContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  await connection();
  const { token } = await params;
  const validation = validateReviewToken(token);

  if (!validation.valid || !validation.order || !validation.project) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-8 text-center space-y-4">
          <h1 className="text-2xl font-semibold text-foreground">
            {validation.reason === "expired"
              ? "Review Link Expired"
              : validation.reason === "revoked"
                ? "Review Link Revoked"
                : "Invalid Review Link"}
          </h1>
          <p className="text-sm text-muted">
            Please contact FolioForge if you need an updated preview review link.
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href="/contact">Contact FolioForge</Link>
          </Button>
        </div>
      </section>
    );
  }

  const renderData = await buildRenderDataForOrder(validation.order.id, {
    includePrivateResumeUrl: true,
  });

  if (!renderData) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-background px-6">
        <p className="text-sm text-muted">Preview data is not ready yet.</p>
      </section>
    );
  }

  return (
    <CustomerReviewClient
      token={token}
      orderCode={validation.order.order_code}
      customerName={validation.order.customer_name}
      revisionsRemaining={Math.max(
        0,
        validation.order.max_revisions - validation.order.revisions_used,
      )}
      renderData={renderData}
    />
  );
}

export default function ReviewPortalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted">
          Loading portfolio review...
        </div>
      }
    >
      <ReviewContent params={params} />
    </Suspense>
  );
}
