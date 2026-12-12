import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;
  return NextResponse.json({ user: auth.admin });
}
