import type { AssetKind } from "@/lib/db/types";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export const ALLOWED_DOC_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export interface ValidatedFile {
  mimeType: string;
  extension: string;
  visibility: "public" | "private";
  bucket: string;
}

function detectMimeFromMagicBytes(buf: Buffer): { mime: string; ext: string } | null {
  if (buf.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  // PDF: "%PDF-"
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    return { mime: "application/pdf", ext: "pdf" };
  }

  return null;
}

export function sanitizeOriginalFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() || "upload";
  return base.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "upload";
}

export function validateUploadBuffer(
  buffer: Buffer,
  declaredMime: string,
  assetKind: AssetKind,
): ValidatedFile {
  if (buffer.length === 0) {
    throw new Error("Uploaded file is empty.");
  }

  const detected = detectMimeFromMagicBytes(buffer);
  if (!detected) {
    throw new Error("Unsupported or unrecognized file format.");
  }

  if (assetKind === "profile_photo" || assetKind === "project_thumbnail") {
    if (buffer.length > MAX_IMAGE_BYTES) {
      throw new Error("Image exceeds maximum allowed size of 5 MB.");
    }
    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        detected.mime as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
      )
    ) {
      throw new Error("Only PNG, JPEG, and WEBP images are allowed.");
    }
    if (declaredMime && declaredMime !== detected.mime && !(declaredMime === "image/jpg" && detected.mime === "image/jpeg")) {
      throw new Error("Declared MIME type does not match file signature.");
    }
    return {
      mimeType: detected.mime,
      extension: detected.ext,
      visibility: "public",
      bucket: "portfolio-public-assets",
    };
  }

  if (assetKind === "resume") {
    if (buffer.length > MAX_DOCUMENT_BYTES) {
      throw new Error("Resume exceeds maximum allowed size of 10 MB.");
    }
    if (detected.mime !== "application/pdf") {
      throw new Error("Resume must be a valid PDF document.");
    }
    return {
      mimeType: "application/pdf",
      extension: "pdf",
      visibility: "private",
      bucket: "portfolio-private-docs",
    };
  }

  // certificate
  if (buffer.length > MAX_DOCUMENT_BYTES) {
    throw new Error("Certificate exceeds maximum allowed size of 10 MB.");
  }
  if (
    !ALLOWED_DOC_MIME_TYPES.includes(
      detected.mime as (typeof ALLOWED_DOC_MIME_TYPES)[number],
    )
  ) {
    throw new Error("Certificates must be PDF, PNG, JPEG, or WEBP.");
  }
  return {
    mimeType: detected.mime,
    extension: detected.ext,
    visibility: "private",
    bucket: "portfolio-private-docs",
  };
}
