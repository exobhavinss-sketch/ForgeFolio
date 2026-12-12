import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, logoutAdmin } from "@/lib/auth/admin";

export async function POST() {
  await logoutAdmin();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
