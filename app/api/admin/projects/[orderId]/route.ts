import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb, withTransaction } from "@/lib/db/sqlite";
import {
  buildRenderDataForOrder,
  computeCompleteness,
  getDraftSubmissionForOrder,
  slugifyPortfolioName,
} from "@/lib/services/portfolio";
import { createReviewToken, revokeReviewToken } from "@/lib/services/tokens";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("generate"),
    templateId: z.number().int().positive().optional(),
    customSlug: z.string().trim().regex(/^[a-z0-9-]{3,80}$/).optional(),
  }),
  z.object({
    action: z.literal("change_template"),
    templateId: z.number().int().positive(),
  }),
  z.object({
    action: z.literal("approve"),
    adminNotes: z.string().trim().max(1000).optional(),
  }),
  z.object({
    action: z.literal("request_revision"),
    adminNotes: z.string().trim().min(2).max(1000),
  }),
  z.object({
    action: z.literal("mark_ready_for_delivery"),
  }),
  z.object({
    action: z.literal("create_review_token"),
    ttlDays: z.number().int().min(1).max(30).optional(),
  }),
  z.object({
    action: z.literal("revoke_review_token"),
    tokenId: z.number().int().positive(),
  }),
]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { orderId: rawId } = await context.params;
  const orderId = Number(rawId);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "Invalid orderId." }, { status: 400 });
  }

  const db = getDb();
  const order = db
    .prepare(
      `SELECT o.*, c.customer_code, c.full_name AS customer_name, c.email AS customer_email,
              c.whatsapp AS customer_whatsapp
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       WHERE o.id = ?`,
    )
    .get(orderId) as Record<string, unknown> | undefined;

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const project = db
    .prepare(
      `SELECT ppm.*, t.slug AS template_slug, t.name AS template_name
       FROM portfolio_projects_management ppm
       LEFT JOIN portfolio_templates t ON t.id = ppm.template_id
       WHERE ppm.order_id = ?`,
    )
    .get(orderId) as Record<string, unknown> | undefined;

  const profile = getDraftSubmissionForOrder(orderId);
  const templates = db
    .prepare("SELECT * FROM portfolio_templates ORDER BY id ASC")
    .all();

  const feedback = project
    ? db
        .prepare(
          "SELECT * FROM portfolio_feedback WHERE project_id = ? ORDER BY created_at DESC",
        )
        .all(project.id as number)
    : [];

  const reviewTokens = project
    ? db
        .prepare(
          `SELECT id, token_prefix, expires_at, revoked_at, created_at
           FROM portfolio_review_tokens
           WHERE project_id = ?
           ORDER BY created_at DESC`,
        )
        .all(project.id as number)
    : [];

  let completeness = null;
  if (profile) {
    const totalSkills =
      profile.skills.technical.length +
      profile.skills.languages.length +
      profile.skills.frameworks.length +
      profile.skills.tools.length +
      profile.skills.other.length;
    const linksCount =
      [
        profile.links.github,
        profile.links.linkedin,
        profile.links.instagram,
        profile.links.blog,
      ].filter((u) => u.trim().length > 0).length + profile.links.other.length;
    completeness = computeCompleteness({
      fullName: profile.personal.fullName,
      headline: profile.personal.headline,
      aboutMe: profile.personal.aboutMe,
      email: profile.personal.email,
      city: profile.personal.city,
      educationCount: profile.education.length,
      skillsCount: totalSkills,
      projectsCount: profile.projects.length,
      resumeKey: profile.resumeFileKey ?? null,
      linksCount,
    });
  }

  const renderData = profile
    ? await buildRenderDataForOrder(orderId, { includePrivateResumeUrl: true })
    : null;

  return NextResponse.json({
    order,
    project: project ?? null,
    profile,
    completeness,
    templates,
    feedback,
    reviewTokens,
    renderData,
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { orderId: rawId } = await context.params;
  const orderId = Number(rawId);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "Invalid orderId." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid project action payload." }, { status: 400 });
    }

    const data = parsed.data;
    const db = getDb();

    const order = db
      .prepare("SELECT * FROM orders WHERE id = ?")
      .get(orderId) as
      | {
          id: number;
          order_code: string;
          payment_status: string;
          order_status: string;
          assigned_template_id: number | null;
        }
      | undefined;

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (order.payment_status !== "Paid") {
      return NextResponse.json(
        { error: "Order must be Paid before portfolio production actions." },
        { status: 400 },
      );
    }

    if (data.action === "generate") {
      const profile = getDraftSubmissionForOrder(orderId);
      if (!profile) {
        return NextResponse.json(
          { error: "Cannot generate portfolio before student information exists." },
          { status: 400 },
        );
      }

      const templateId =
        data.templateId ||
        order.assigned_template_id ||
        ((
          db
            .prepare("SELECT id FROM portfolio_templates WHERE slug = ?")
            .get(profile.preferences.preferredTemplateSlug || "minimal-student") as
            | { id: number }
            | undefined
        )?.id ?? 2);

      const tpl = db
        .prepare("SELECT id, is_available FROM portfolio_templates WHERE id = ?")
        .get(templateId) as { id: number; is_available: number } | undefined;

      if (!tpl || tpl.is_available !== 1) {
        return NextResponse.json(
          { error: "Selected template is unavailable." },
          { status: 400 },
        );
      }

      const totalSkills =
        profile.skills.technical.length +
        profile.skills.languages.length +
        profile.skills.frameworks.length +
        profile.skills.tools.length +
        profile.skills.other.length;
      const linksCount =
        [
          profile.links.github,
          profile.links.linkedin,
          profile.links.instagram,
          profile.links.blog,
        ].filter((u) => u.trim().length > 0).length + profile.links.other.length;
      const comp = computeCompleteness({
        fullName: profile.personal.fullName,
        headline: profile.personal.headline,
        aboutMe: profile.personal.aboutMe,
        email: profile.personal.email,
        city: profile.personal.city,
        educationCount: profile.education.length,
        skillsCount: totalSkills,
        projectsCount: profile.projects.length,
        resumeKey: profile.resumeFileKey ?? null,
        linksCount,
      });

      const slug =
        data.customSlug ||
        slugifyPortfolioName(profile.personal.fullName, order.order_code);

      const projectId = withTransaction((txDb) => {
        const existingProj = txDb
          .prepare("SELECT id, slug FROM portfolio_projects_management WHERE order_id = ?")
          .get(orderId) as { id: number; slug: string } | undefined;

        let pid: number;
        if (existingProj) {
          pid = existingProj.id;
          txDb
            .prepare(
              `UPDATE portfolio_projects_management SET
                template_id = ?, production_status = 'generated',
                completeness_score = ?, missing_fields_json = ?,
                generated_at = datetime('now'), updated_at = datetime('now')
               WHERE id = ?`,
            )
            .run(templateId, comp.score, JSON.stringify(comp.missingFields), pid);
        } else {
          const res = txDb
            .prepare(
              `INSERT INTO portfolio_projects_management (
                order_id, slug, template_id, production_status,
                completeness_score, missing_fields_json, generated_at
              ) VALUES (?, ?, ?, 'generated', ?, ?, datetime('now'))`,
            )
            .run(
              orderId,
              slug,
              templateId,
              comp.score,
              JSON.stringify(comp.missingFields),
            );
          pid = Number(res.lastInsertRowid);
        }

        txDb
          .prepare(
            "UPDATE orders SET assigned_template_id = ?, order_status = 'In Production', updated_at = datetime('now') WHERE id = ?",
          )
          .run(templateId, orderId);

        return pid;
      });

      return NextResponse.json({ ok: true, projectId, slug });
    }

    const existingProject = db
      .prepare("SELECT * FROM portfolio_projects_management WHERE order_id = ?")
      .get(orderId) as { id: number; slug: string; production_status: string } | undefined;

    if (!existingProject) {
      return NextResponse.json(
        { error: "Generate the portfolio preview before performing this action." },
        { status: 400 },
      );
    }

    if (data.action === "change_template") {
      const tpl = db
        .prepare("SELECT id, is_available FROM portfolio_templates WHERE id = ?")
        .get(data.templateId) as { id: number; is_available: number } | undefined;
      if (!tpl || tpl.is_available !== 1) {
        return NextResponse.json({ error: "Selected template is unavailable." }, { status: 400 });
      }
      withTransaction((txDb) => {
        txDb
          .prepare(
            "UPDATE portfolio_projects_management SET template_id = ?, updated_at = datetime('now') WHERE id = ?",
          )
          .run(data.templateId, existingProject.id);
        txDb
          .prepare(
            "UPDATE orders SET assigned_template_id = ?, updated_at = datetime('now') WHERE id = ?",
          )
          .run(data.templateId, orderId);
      });
      return NextResponse.json({ ok: true });
    }

    if (data.action === "approve") {
      withTransaction((txDb) => {
        txDb
          .prepare(
            `UPDATE portfolio_projects_management SET
              production_status = 'approved',
              admin_notes = COALESCE(?, admin_notes),
              approved_at = datetime('now'),
              approved_by_admin_id = ?,
              updated_at = datetime('now')
             WHERE id = ?`,
          )
          .run(data.adminNotes ?? null, auth.admin.id, existingProject.id);
        txDb
          .prepare(
            "UPDATE orders SET order_status = 'Under Review', updated_at = datetime('now') WHERE id = ? AND order_status IN ('Information Received', 'In Production', 'Revision Requested', 'Awaiting Customer Approval')",
          )
          .run(orderId);
      });
      return NextResponse.json({ ok: true });
    }

    if (data.action === "request_revision") {
      withTransaction((txDb) => {
        txDb
          .prepare(
            `UPDATE portfolio_projects_management SET
              production_status = 'revision_requested',
              admin_notes = ?,
              updated_at = datetime('now')
             WHERE id = ?`,
          )
          .run(data.adminNotes, existingProject.id);
        txDb
          .prepare(
            "UPDATE orders SET order_status = 'Revision Requested', updated_at = datetime('now') WHERE id = ?",
          )
          .run(orderId);
      });
      return NextResponse.json({ ok: true });
    }

    if (data.action === "mark_ready_for_delivery") {
      if (
        existingProject.production_status !== "approved" &&
        existingProject.production_status !== "ready_for_delivery"
      ) {
        return NextResponse.json(
          { error: "Portfolio must be approved by an administrator before marking ready for delivery." },
          { status: 400 },
        );
      }
      withTransaction((txDb) => {
        txDb
          .prepare(
            "UPDATE portfolio_projects_management SET production_status = 'ready_for_delivery', updated_at = datetime('now') WHERE id = ?",
          )
          .run(existingProject.id);
        txDb
          .prepare(
            "UPDATE orders SET order_status = 'Ready for Delivery', updated_at = datetime('now') WHERE id = ?",
          )
          .run(orderId);
      });
      return NextResponse.json({ ok: true });
    }

    if (data.action === "create_review_token") {
      const token = createReviewToken(
        orderId,
        existingProject.id,
        auth.admin.id,
        data.ttlDays,
      );
      return NextResponse.json(
        {
          ok: true,
          tokenPrefix: token.tokenPrefix,
          expiresAt: token.expiresAt,
          reviewPath: `/review/${token.rawToken}`,
        },
        { status: 201 },
      );
    }

    if (data.action === "revoke_review_token") {
      const revoked = revokeReviewToken(data.tokenId);
      if (!revoked) {
        return NextResponse.json(
          { error: "Review token not found or already revoked." },
          { status: 404 },
        );
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Failed to process project action." },
      { status: 500 },
    );
  }
}
