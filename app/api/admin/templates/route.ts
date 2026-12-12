import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";

const patchTemplateSchema = z.object({
  id: z.number().int().positive(),
  isAvailable: z.boolean(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const db = getDb();
  const templates = db
    .prepare(
      `SELECT t.*,
              (SELECT COUNT(*) FROM portfolio_projects_management p WHERE p.template_id = t.id) AS active_projects_count
       FROM portfolio_templates t
       ORDER BY t.id ASC`,
    )
    .all();

  return NextResponse.json({ templates });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = patchTemplateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const db = getDb();
    const res = db
      .prepare(
        "UPDATE portfolio_templates SET is_available = ?, updated_at = datetime('now') WHERE id = ?",
      )
      .run(parsed.data.isAvailable ? 1 : 0, parsed.data.id);

    if (res.changes === 0) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to update template." },
      { status: 500 },
    );
  }
}
