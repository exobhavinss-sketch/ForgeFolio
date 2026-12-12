import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/sqlite";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import {
  getDraftSubmissionForOrder,
  saveStudentProfileSubmission,
  studentSubmissionPayloadSchema,
} from "@/lib/services/portfolio";
import { validateSubmissionToken } from "@/lib/services/tokens";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const validation = validateSubmissionToken(token);

  if (!validation.valid || !validation.order) {
    const statusMap: Record<string, number> = {
      invalid: 404,
      expired: 410,
      revoked: 403,
      already_submitted: 409,
      order_not_eligible: 403,
    };
    return NextResponse.json(
      {
        valid: false,
        reason: validation.reason || "invalid",
      },
      { status: statusMap[validation.reason || "invalid"] ?? 400 },
    );
  }

  const db = getDb();
  const templates = db
    .prepare(
      "SELECT slug, name, description, theme_mode FROM portfolio_templates WHERE is_available = 1 ORDER BY id ASC",
    )
    .all();

  const existingDraft = getDraftSubmissionForOrder(validation.order.id);

  return NextResponse.json({
    valid: true,
    order: {
      orderCode: validation.order.order_code,
      packageId: validation.order.package_id,
      customerName: validation.order.customer_name,
      customerEmail: validation.order.customer_email,
      customerWhatsapp: validation.order.customer_whatsapp,
      customerCollege: validation.order.customer_college,
      customerCourse: validation.order.customer_course,
    },
    draft: existingDraft,
    templates,
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`portal-submit:${ip}`, 30, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submission requests. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  const { token } = await context.params;
  const validation = validateSubmissionToken(token);

  if (!validation.valid || !validation.order) {
    const statusMap: Record<string, number> = {
      invalid: 404,
      expired: 410,
      revoked: 403,
      already_submitted: 409,
      order_not_eligible: 403,
    };
    return NextResponse.json(
      {
        error:
          validation.reason === "already_submitted"
            ? "Information has already been submitted for this order."
            : "This submission link is invalid, expired, or revoked.",
        reason: validation.reason,
      },
      { status: statusMap[validation.reason || "invalid"] ?? 403 },
    );
  }

  try {
    const rawBody = await request.json();
    const parsed = studentSubmissionPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid submission data format." },
        { status: 400 },
      );
    }

    const payload = parsed.data;
    if (payload.mode === "submit") {
      const missing: string[] = [];
      if (payload.personal.fullName.trim().length < 2) missing.push("Full name");
      if (payload.personal.headline.trim().length < 3) missing.push("Professional headline");
      if (payload.personal.aboutMe.trim().length < 20) missing.push("About me (min 20 characters)");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.personal.email.trim())) {
        missing.push("Valid email address");
      }
      if (!payload.education.some((e) => e.institution.trim() && e.degree.trim())) {
        missing.push("At least one education entry");
      }
      const totalSkills =
        payload.skills.technical.length +
        payload.skills.languages.length +
        payload.skills.frameworks.length +
        payload.skills.tools.length +
        payload.skills.other.length;
      if (totalSkills === 0) missing.push("At least one skill");
      if (!payload.projects.some((p) => p.title.trim() && p.description.trim())) {
        missing.push("At least one project with title and description");
      }

      if (missing.length > 0) {
        return NextResponse.json(
          {
            error: `Please complete required fields before submitting: ${missing.join(", ")}`,
            missing,
          },
          { status: 400 },
        );
      }
    }

    const result = saveStudentProfileSubmission({
      orderId: validation.order.id,
      customerId: validation.order.customer_id,
      payload,
      tokenId: validation.tokenId,
      markOrderAsReceived: true,
    });

    return NextResponse.json({
      ok: true,
      mode: payload.mode,
      completenessScore: result.completenessScore,
      missingFields: result.missingFields,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to save student portfolio details." },
      { status: 500 },
    );
  }
}
