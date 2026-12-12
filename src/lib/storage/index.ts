import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { getDb } from "@/lib/db/sqlite";
import type { AssetKind } from "@/lib/db/types";
import { sha256Hex, signValue, verifySignedValue } from "@/lib/security/crypto";
import { sanitizeOriginalFileName, validateUploadBuffer } from "@/lib/storage/validation";

export interface StoredFileRecord {
  objectKey: string;
  visibility: "public" | "private";
  bucket: string;
  mimeType: string;
  byteSize: number;
  sha256: string;
  originalNameSanitized: string;
}

function getStorageRoot(): string {
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "folioforge-storage");
  }
  return path.resolve(process.cwd(), "storage");
}

function getSupabaseUrl(): string | undefined {
  return process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
}

function isSupabaseStorageConfigured(): boolean {
  return Boolean(
    getSupabaseUrl() && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

async function uploadToSupabaseStorage(
  bucket: string,
  objectKey: string,
  buffer: Buffer,
  mimeType: string,
): Promise<void> {
  const url = `${getSupabaseUrl()!.replace(/\/$/, "")}/storage/v1/object/${bucket}/${objectKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
      "Content-Type": mimeType,
      "x-upsert": "false",
    },
    body: new Uint8Array(buffer),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Supabase Storage upload failed (${res.status}): ${errText}`);
  }
}

async function createSupabaseSignedUrl(
  bucket: string,
  objectKey: string,
  expiresInSeconds: number,
): Promise<string> {
  const baseUrl = getSupabaseUrl()!.replace(/\/$/, "");
  const res = await fetch(`${baseUrl}/storage/v1/object/sign/${bucket}/${objectKey}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ expiresIn: expiresInSeconds }),
  });

  if (!res.ok) {
    throw new Error(`Supabase signed URL generation failed (${res.status})`);
  }
  const data = (await res.json()) as { signedURL?: string };
  if (!data.signedURL) {
    throw new Error("Supabase did not return signedURL");
  }
  return `${baseUrl}/storage/v1${data.signedURL}`;
}

export async function storeUploadedAsset(params: {
  buffer: Buffer;
  originalFileName: string;
  declaredMimeType: string;
  assetKind: AssetKind;
  orderId: number;
}): Promise<StoredFileRecord> {
  const validated = validateUploadBuffer(
    params.buffer,
    params.declaredMimeType,
    params.assetKind,
  );

  const sanitizedName = sanitizeOriginalFileName(params.originalFileName);
  const randomId = crypto.randomUUID();
  const objectKey = `orders/${params.orderId}/${params.assetKind}/${randomId}.${validated.extension}`;
  const digest = sha256Hex(params.buffer);

  if (isSupabaseStorageConfigured()) {
    await uploadToSupabaseStorage(
      validated.bucket,
      objectKey,
      params.buffer,
      validated.mimeType,
    );
  } else {
    const targetPath = path.resolve(
      getStorageRoot(),
      validated.visibility,
      objectKey,
    );
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, params.buffer);
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO uploaded_files (
      object_key, visibility, bucket, asset_kind,
      original_name_sanitized, mime_type, byte_size, sha256, order_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    objectKey,
    validated.visibility,
    validated.bucket,
    params.assetKind,
    sanitizedName,
    validated.mimeType,
    params.buffer.length,
    digest,
    params.orderId,
  );

  return {
    objectKey,
    visibility: validated.visibility,
    bucket: validated.bucket,
    mimeType: validated.mimeType,
    byteSize: params.buffer.length,
    sha256: digest,
    originalNameSanitized: sanitizedName,
  };
}

export function getPublicAssetUrl(objectKey: string | null | undefined): string | null {
  if (!objectKey) return null;
  if (isSupabaseStorageConfigured()) {
    const baseUrl = getSupabaseUrl()!.replace(/\/$/, "");
    return `${baseUrl}/storage/v1/object/public/portfolio-public-assets/${objectKey}`;
  }
  return `/api/files/public/${objectKey}`;
}

export async function getPrivateAssetSignedUrl(
  objectKey: string | null | undefined,
  expiresInSeconds = 900,
): Promise<string | null> {
  if (!objectKey) return null;
  if (isSupabaseStorageConfigured()) {
    return createSupabaseSignedUrl(
      "portfolio-private-docs",
      objectKey,
      expiresInSeconds,
    );
  }
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const payload = `${objectKey}:${exp}`;
  const sig = signValue(payload, "FILE_SIGNING_SECRET");
  return `/api/files/private/${objectKey}?exp=${exp}&sig=${encodeURIComponent(sig)}`;
}

export function verifyPrivateFileSignature(
  objectKey: string,
  expStr: string | null,
  sig: string | null,
): boolean {
  if (!expStr || !sig) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }
  return verifySignedValue(`${objectKey}:${exp}`, sig, "FILE_SIGNING_SECRET");
}

export function readLocalStoredFile(
  visibility: "public" | "private",
  objectKey: string,
): { buffer: Buffer; mimeType: string; fileName: string } | null {
  if (objectKey.includes("..") || path.isAbsolute(objectKey)) {
    return null;
  }

  const db = getDb();
  const row = db
    .prepare(
      "SELECT mime_type, original_name_sanitized, visibility FROM uploaded_files WHERE object_key = ?",
    )
    .get(objectKey) as
    | { mime_type: string; original_name_sanitized: string; visibility: string }
    | undefined;

  if (!row || row.visibility !== visibility) {
    return null;
  }

  const root = path.resolve(getStorageRoot(), visibility);
  const fullPath = path.resolve(root, objectKey);
  if (!fullPath.startsWith(root + path.sep)) {
    return null;
  }

  if (!fs.existsSync(/*turbopackIgnore: true*/ fullPath)) {
    return null;
  }

  return {
    buffer: fs.readFileSync(/*turbopackIgnore: true*/ fullPath),
    mimeType: row.mime_type,
    fileName: row.original_name_sanitized,
  };
}
