import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const db = getDb();
  const submissions = db
    .prepare(
      `SELECT sp.id, sp.order_id, sp.full_name, sp.headline, sp.email,
              sp.preferred_template_slug, sp.is_draft, sp.submitted_at, sp.updated_at,
              o.order_code, o.package_id, o.payment_status, o.order_status,
              c.customer_code, c.full_name AS customer_name,
              ppm.completeness_score, ppm.production_status
       FROM student_portfolio_profiles sp
       JOIN orders o ON o.id = sp.order_id
       JOIN customers c ON c.id = sp.customer_id
       LEFT JOIN portfolio_projects_management ppm ON ppm.order_id = sp.order_id
       ORDER BY sp.updated_at DESC`,
    )
    .all();

  return NextResponse.json({ submissions });
}
