import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import {
  createSubmissionToken,
  revokeSubmissionToken,
} from "@/lib/services/tokens";

const createSchema = z.object({
  ttlDays: z.number().int().min(1).max(60).optional(),
});

const revokeSchema = z.object({
  tokenId: z.number().int().positive(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid parameters." }, { status: 400 });
    }

    const tokenData = createSubmissionToken(
      orderId,
      auth.admin.id,
      parsed.data.ttlDays,
    );

    return NextResponse.json(
      {
        id: tokenData.id,
        tokenPrefix: tokenData.tokenPrefix,
        expiresAt: tokenData.expiresAt,
        submissionPath: `/submit-details/${tokenData.rawToken}`,
      },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to generate submission link.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = revokeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid tokenId." }, { status: 400 });
    }
    const revoked = revokeSubmissionToken(parsed.data.tokenId);
    if (!revoked) {
      return NextResponse.json(
        { error: "Token not found or already revoked." },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to revoke token." }, { status: 500 });
  }
}
