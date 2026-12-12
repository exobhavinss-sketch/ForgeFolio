import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const db = getDb();
  const orders = db
    .prepare(
      `SELECT o.id AS order_id, o.order_code, o.package_id, o.payment_status, o.order_status,
              o.assigned_template_id, o.max_revisions, o.revisions_used,
              c.full_name AS customer_name, c.email AS customer_email,
              sp.id AS profile_id, sp.full_name AS student_name, sp.is_draft, sp.submitted_at,
              sp.preferred_template_slug,
              ppm.id AS project_id, ppm.slug, ppm.production_status, ppm.completeness_score,
              ppm.missing_fields_json, ppm.generated_at, ppm.approved_at,
              COALESCE(pt.name, atpl.name) AS template_name,
              COALESCE(pt.slug, atpl.slug) AS template_slug
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       LEFT JOIN student_portfolio_profiles sp ON sp.order_id = o.id
       LEFT JOIN portfolio_projects_management ppm ON ppm.order_id = o.id
       LEFT JOIN portfolio_templates pt ON pt.id = ppm.template_id
       LEFT JOIN portfolio_templates atpl ON atpl.id = o.assigned_template_id
       WHERE o.payment_status = 'Paid' AND o.order_status != 'Cancelled'
       ORDER BY o.created_at DESC`,
    )
    .all();

  return NextResponse.json({ projects: orders });
}
