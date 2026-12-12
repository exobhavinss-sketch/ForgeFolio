import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";

import { getDb } from "@/lib/db/sqlite";
import { getDraftSubmissionForOrder } from "@/lib/services/portfolio";
import { validateSubmissionToken } from "@/lib/services/tokens";
import { StudentPortalForm } from "@/components/portal/StudentPortalForm";
import { Button } from "@/components/ui/Button";

interface TemplateOption {
  slug: string;
  name: string;
  description: string;
  theme_mode: string;
}

async function SubmitDetailsContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  await connection();
  const { token } = await params;
  const validation = validateSubmissionToken(token);

  if (!validation.valid || !validation.order) {
    const messages: Record<string, { title: string; body: string }> = {
      expired: {
        title: "Submission Link Expired",
        body: "This submission link has expired. Please contact FolioForge to request a fresh link for your order.",
      },
      revoked: {
        title: "Submission Link Revoked",
        body: "This submission link is no longer active. Please contact FolioForge for an updated link.",
      },
      already_submitted: {
        title: "Details Already Submitted",
        body: "Your portfolio information has already been submitted for this order. If you need to make changes, contact FolioForge.",
      },
      order_not_eligible: {
        title: "Order Pending Confirmation",
        body: "This order is not currently eligible for information submission.",
      },
      invalid: {
        title: "Invalid Submission Link",
        body: "We could not verify this submission link. Please check the URL or contact FolioForge.",
      },
    };
    const msg = messages[validation.reason || "invalid"] || messages.invalid;

    return (
      <div className="max-w-xl mx-auto rounded-2xl border border-border bg-surface p-8 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-foreground">{msg.title}</h1>
        <p className="text-sm text-muted leading-relaxed">{msg.body}</p>
        <div className="pt-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/contact">Contact FolioForge</Link>
          </Button>
        </div>
      </div>
    );
  }

  const db = getDb();
  const templates = db
    .prepare(
      "SELECT slug, name, description, theme_mode FROM portfolio_templates WHERE is_available = 1 ORDER BY id ASC",
    )
    .all() as unknown as TemplateOption[];

  const initialDraft = getDraftSubmissionForOrder(validation.order.id);

  return (
    <StudentPortalForm
      token={token}
      orderInfo={{
        orderCode: validation.order.order_code,
        packageId: validation.order.package_id,
        customerName: validation.order.customer_name,
        customerEmail: validation.order.customer_email,
        customerWhatsapp: validation.order.customer_whatsapp,
        customerCollege: validation.order.customer_college,
        customerCourse: validation.order.customer_course,
      }}
      initialDraft={initialDraft}
      templates={templates}
    />
  );
}

export default function SubmitDetailsPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <section className="py-16 md:py-20 bg-background text-foreground">
      <div className="max-w-5xl mx-auto px-6">
        <Suspense
          fallback={
            <div className="max-w-xl mx-auto rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
              Verifying secure submission link...
            </div>
          }
        >
          <SubmitDetailsContent params={params} />
        </Suspense>
      </div>
    </section>
  );
}
