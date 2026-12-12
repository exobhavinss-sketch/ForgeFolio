import { NextResponse } from "next/server";
import { z } from "zod";
import { withTransaction } from "@/lib/db/sqlite";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { buildRenderDataForOrder } from "@/lib/services/portfolio";
import { validateReviewToken } from "@/lib/services/tokens";

const feedbackSchema = z.object({
  decision: z.enum(["approved", "revision_requested"]),
  comments: z.string().trim().max(1500).default(""),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const validation = validateReviewToken(token);

  if (!validation.valid || !validation.order || !validation.project) {
    return NextResponse.json(
      { valid: false, reason: validation.reason || "invalid" },
      { status: validation.reason === "expired" ? 410 : 403 },
    );
  }

  const renderData = await buildRenderDataForOrder(validation.order.id, {
    includePrivateResumeUrl: true,
  });

  return NextResponse.json({
    valid: true,
    order: {
      orderCode: validation.order.order_code,
      packageId: validation.order.package_id,
      customerName: validation.order.customer_name,
      maxRevisions: validation.order.max_revisions,
      revisionsUsed: validation.order.revisions_used,
      revisionsRemaining: Math.max(
        0,
        validation.order.max_revisions - validation.order.revisions_used,
      ),
    },
    project: {
      slug: validation.project.slug,
      productionStatus: validation.project.production_status,
    },
    renderData,
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`portal-review:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many feedback submissions. Please wait." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  const { token } = await context.params;
  const validation = validateReviewToken(token);

  if (!validation.valid || !validation.order || !validation.project) {
    return NextResponse.json(
      { error: "This review link is invalid, expired, or revoked." },
      { status: validation.reason === "expired" ? 410 : 403 },
    );
  }

  try {
    const body = await request.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid feedback payload." }, { status: 400 });
    }

    const { decision, comments } = parsed.data;
    if (decision === "revision_requested" && comments.length < 5) {
      return NextResponse.json(
        { error: "Please describe the changes you would like (min 5 characters)." },
        { status: 400 },
      );
    }

    const outcome = withTransaction((db) => {
      const orderRow = db
        .prepare("SELECT max_revisions, revisions_used FROM orders WHERE id = ?")
        .get(validation.order!.id) as { max_revisions: number; revisions_used: number };

      if (
        decision === "revision_requested" &&
        orderRow.revisions_used >= orderRow.max_revisions
      ) {
        throw new Error("REVISION_LIMIT_REACHED");
      }

      db.prepare(
        `INSERT INTO portfolio_feedback (project_id, order_id, review_token_id, decision, comments)
         VALUES (?, ?, ?, ?, ?)`,
      ).run(
        validation.project!.id,
        validation.order!.id,
        validation.tokenId ?? null,
        decision,
        comments,
      );

      if (decision === "revision_requested") {
        db.prepare(
          "UPDATE orders SET revisions_used = revisions_used + 1, order_status = 'Revision Requested', updated_at = datetime('now') WHERE id = ?",
        ).run(validation.order!.id);
        db.prepare(
          "UPDATE portfolio_projects_management SET production_status = 'revision_requested', updated_at = datetime('now') WHERE id = ?",
        ).run(validation.project!.id);
      } else {
        // Customer approved preview; moves to Under Review for final administrator publication approval
        db.prepare(
          "UPDATE orders SET order_status = 'Under Review', updated_at = datetime('now') WHERE id = ?",
        ).run(validation.order!.id);
        db.prepare(
          "UPDATE portfolio_projects_management SET production_status = 'under_review', updated_at = datetime('now') WHERE id = ? AND production_status != 'approved'",
        ).run(validation.project!.id);
      }

      const updated = db
        .prepare("SELECT max_revisions, revisions_used FROM orders WHERE id = ?")
        .get(validation.order!.id) as { max_revisions: number; revisions_used: number };

      return {
        revisionsRemaining: Math.max(0, updated.max_revisions - updated.revisions_used),
      };
    });

    return NextResponse.json({ ok: true, decision, ...outcome });
  } catch (error) {
    if (error instanceof Error && error.message === "REVISION_LIMIT_REACHED") {
      return NextResponse.json(
        {
          error:
            "You have used all revision rounds included in your package. Please contact FolioForge for additional revisions.",
        },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Unable to record your review feedback." },
      { status: 500 },
    );
  }
}
