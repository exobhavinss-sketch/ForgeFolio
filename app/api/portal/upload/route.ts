import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/admin";
import type { AssetKind } from "@/lib/db/types";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { validateSubmissionToken } from "@/lib/services/tokens";
import {
  getPrivateAssetSignedUrl,
  getPublicAssetUrl,
  storeUploadedAsset,
} from "@/lib/storage";

const VALID_ASSET_KINDS: AssetKind[] = [
  "profile_photo",
  "project_thumbnail",
  "resume",
  "certificate",
];

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`portal-upload:${ip}`, 30, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many upload requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const assetKindRaw = String(formData.get("assetKind") || "");
    const submissionToken = String(formData.get("submissionToken") || "");
    const orderIdRaw = formData.get("orderId");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (!VALID_ASSET_KINDS.includes(assetKindRaw as AssetKind)) {
      return NextResponse.json({ error: "Invalid asset kind." }, { status: 400 });
    }
    const assetKind = assetKindRaw as AssetKind;

    let authorizedOrderId: number | null = null;

    if (submissionToken) {
      const validation = validateSubmissionToken(submissionToken);
      if (!validation.valid || !validation.order) {
        return NextResponse.json(
          { error: "Invalid or expired submission token." },
          { status: 403 },
        );
      }
      authorizedOrderId = validation.order.id;
    } else {
      const admin = await getCurrentAdmin();
      if (!admin) {
        return NextResponse.json(
          { error: "Authorization required to upload files." },
          { status: 401 },
        );
      }
      const parsedOrderId = Number(orderIdRaw);
      if (!Number.isInteger(parsedOrderId) || parsedOrderId <= 0) {
        return NextResponse.json(
          { error: "Valid orderId is required for admin uploads." },
          { status: 400 },
        );
      }
      authorizedOrderId = parsedOrderId;
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const stored = await storeUploadedAsset({
      buffer,
      originalFileName: file.name,
      declaredMimeType: file.type,
      assetKind,
      orderId: authorizedOrderId,
    });

    const previewUrl =
      stored.visibility === "public"
        ? getPublicAssetUrl(stored.objectKey)
        : await getPrivateAssetSignedUrl(stored.objectKey, 900);

    return NextResponse.json({
      objectKey: stored.objectKey,
      fileName: stored.originalNameSanitized,
      mimeType: stored.mimeType,
      byteSize: stored.byteSize,
      visibility: stored.visibility,
      previewUrl,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "File upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
