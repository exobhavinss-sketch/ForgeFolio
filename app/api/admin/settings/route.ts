import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { brand } from "@/lib/config";
import { getDb, withTransaction } from "@/lib/db/sqlite";
import { getWhatsAppNumber } from "@/lib/utils";

const updateSettingsSchema = z.record(z.string(), z.string().max(200));

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const db = getDb();
  const rows = db
    .prepare("SELECT key, value, updated_at FROM app_settings ORDER BY key ASC")
    .all() as { key: string; value: string; updated_at: string }[];

  const settings: Record<string, string> = {};
  for (const r of rows) {
    settings[r.key] = r.value;
  }

  return NextResponse.json({
    settings,
    environment: {
      storageProvider:
        (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) &&
        process.env.SUPABASE_SERVICE_ROLE_KEY
          ? "Supabase Storage"
          : "Local Signed Storage (storage/public & storage/private)",
      databaseProvider: "SQLite (node:sqlite) + Supabase/Postgres migrations ready",
      whatsappConfigured: Boolean(getWhatsAppNumber(brand.businessPhone)),
    },
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
    }

    const allowedKeys = new Set([
      "default_turnaround_days",
      "starter_max_revisions",
      "professional_max_revisions",
      "premium_max_revisions",
      "submission_token_ttl_days",
      "review_token_ttl_days",
      "business_email",
      "business_whatsapp",
    ]);

    withTransaction((db) => {
      const stmt = db.prepare(
        `INSERT INTO app_settings (key, value, updated_at)
         VALUES (?, ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
      );
      for (const [k, v] of Object.entries(parsed.data)) {
        if (allowedKeys.has(k)) {
          stmt.run(k, v.trim());
        }
      }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
