import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

import { getDb } from "@/lib/db/sqlite";
import {
  generateOpaqueToken,
  sha256Hex,
  signValue,
  verifyPassword,
  verifySignedValue,
} from "@/lib/security/crypto";

export const ADMIN_SESSION_COOKIE = "ff_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: "admin" | "super_admin";
}

function encodeSessionCookie(rawToken: string): string {
  const sig = signValue(rawToken, "SESSION_SECRET");
  return `${rawToken}.${sig}`;
}

function decodeSessionCookie(cookieValue: string | undefined): string | null {
  if (!cookieValue) return null;
  const dotIdx = cookieValue.lastIndexOf(".");
  if (dotIdx <= 0) return null;
  const rawToken = cookieValue.slice(0, dotIdx);
  const sig = cookieValue.slice(dotIdx + 1);
  if (!verifySignedValue(rawToken, sig, "SESSION_SECRET")) {
    return null;
  }
  return rawToken;
}

export async function loginAdmin(
  email: string,
  password: string,
): Promise<{ user: AdminUser; cookieValue: string; expiresAt: Date } | null> {
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();

  const row = db
    .prepare(
      "SELECT id, email, name, password_hash, role, is_active FROM admin_users WHERE email = ?",
    )
    .get(normalizedEmail) as
    | {
        id: number;
        email: string;
        name: string;
        password_hash: string;
        role: "admin" | "super_admin";
        is_active: number;
      }
    | undefined;

  if (!row || row.is_active !== 1) {
    return null;
  }

  if (!verifyPassword(password, row.password_hash)) {
    return null;
  }

  const rawToken = generateOpaqueToken(32);
  const tokenHash = sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  db.prepare(
    "INSERT INTO admin_sessions (admin_user_id, token_hash, expires_at) VALUES (?, ?, ?)",
  ).run(row.id, tokenHash, expiresAt.toISOString());

  // Clean up expired sessions opportunistically
  db.prepare("DELETE FROM admin_sessions WHERE expires_at <= datetime('now')").run();

  return {
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
    },
    cookieValue: encodeSessionCookie(rawToken),
    expiresAt,
  };
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const rawToken = decodeSessionCookie(rawCookie);
  if (!rawToken) return null;

  const db = getDb();
  const tokenHash = sha256Hex(rawToken);
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.role, s.expires_at
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.admin_user_id
       WHERE s.token_hash = ? AND u.is_active = 1`,
    )
    .get(tokenHash) as
    | {
        id: number;
        email: string;
        name: string;
        role: "admin" | "super_admin";
        expires_at: string;
      }
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
  };
}

export async function requireAdminPage(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

export async function requireAdminApi(): Promise<
  { admin: AdminUser; error?: never } | { admin?: never; error: NextResponse }
> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      error: NextResponse.json(
        { error: "Unauthorized. Administrator sign-in is required." },
        { status: 401 },
      ),
    };
  }
  return { admin };
}

export async function logoutAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const rawToken = decodeSessionCookie(rawCookie);
  if (rawToken) {
    const db = getDb();
    db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(
      sha256Hex(rawToken),
    );
  }
}
