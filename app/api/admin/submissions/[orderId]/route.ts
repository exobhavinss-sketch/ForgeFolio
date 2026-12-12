import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";
import {
  computeCompleteness,
  getDraftSubmissionForOrder,
  saveStudentProfileSubmission,
  studentSubmissionPayloadSchema,
} from "@/lib/services/portfolio";
import { getPrivateAssetSignedUrl, getPublicAssetUrl } from "@/lib/storage";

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
      `SELECT o.*, c.customer_code, c.full_name AS customer_name, c.email AS customer_email
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       WHERE o.id = ?`,
    )
    .get(orderId);

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const profile = getDraftSubmissionForOrder(orderId);
  if (!profile) {
    return NextResponse.json({ order, profile: null, completeness: null });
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

  const completeness = computeCompleteness({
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

  const resumeSignedUrl = profile.resumeFileKey
    ? await getPrivateAssetSignedUrl(profile.resumeFileKey, 900)
    : null;
  const profilePhotoUrl = getPublicAssetUrl(profile.personal.profilePhotoKey);

  const certSignedUrls = await Promise.all(
    profile.certifications.map((c) =>
      c.certificate_file_key
        ? getPrivateAssetSignedUrl(c.certificate_file_key, 900)
        : Promise.resolve(null),
    ),
  );

  return NextResponse.json({
    order,
    profile,
    completeness,
    assetUrls: {
      profilePhotoUrl,
      resumeSignedUrl,
      certSignedUrls,
    },
  });
}

export async function PUT(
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
    const parsed = studentSubmissionPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid student profile payload." },
        { status: 400 },
      );
    }

    const db = getDb();
    const order = db
      .prepare("SELECT id, customer_id FROM orders WHERE id = ?")
      .get(orderId) as { id: number; customer_id: number } | undefined;

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const result = saveStudentProfileSubmission({
      orderId: order.id,
      customerId: order.customer_id,
      payload: parsed.data,
      markOrderAsReceived: false,
    });

    return NextResponse.json({
      ok: true,
      completenessScore: result.completenessScore,
      missingFields: result.missingFields,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update student profile." },
      { status: 500 },
    );
  }
}
