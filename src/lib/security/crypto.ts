import crypto from "node:crypto";

const SCRYPT_KEYLEN = 64;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
  const expected = Buffer.from(keyHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function generateOpaqueToken(byteLength = 32): string {
  return crypto.randomBytes(byteLength).toString("base64url");
}

export function sha256Hex(input: string | Buffer): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function getSigningSecret(envName: "SESSION_SECRET" | "FILE_SIGNING_SECRET"): string {
  const explicit = process.env[envName];
  if (explicit && explicit.length >= 16) {
    return explicit;
  }
  const fallbackSeed =
    process.env.ADMIN_PASSWORD ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "folioforge-dev-only-ephemeral-secret-change-in-prod";
  return sha256Hex(`${envName}:${fallbackSeed}`);
}

export function signValue(payload: string, secretKind: "SESSION_SECRET" | "FILE_SIGNING_SECRET"): string {
  const secret = getSigningSecret(secretKind);
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function verifySignedValue(
  payload: string,
  signature: string,
  secretKind: "SESSION_SECRET" | "FILE_SIGNING_SECRET",
): boolean {
  const expected = signValue(payload, secretKind);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
