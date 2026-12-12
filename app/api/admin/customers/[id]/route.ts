import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const customerId = Number(id);
  if (!Number.isInteger(customerId) || customerId <= 0) {
    return NextResponse.json({ error: "Invalid customer ID." }, { status: 400 });
  }

  const db = getDb();
  const customer = db
    .prepare("SELECT * FROM customers WHERE id = ?")
    .get(customerId);
  if (!customer) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }

  const orders = db
    .prepare(
      `SELECT o.*, t.name AS template_name, t.slug AS template_slug
       FROM orders o
       LEFT JOIN portfolio_templates t ON t.id = o.assigned_template_id
       WHERE o.customer_id = ?
       ORDER BY o.created_at DESC`,
    )
    .all(customerId);

  return NextResponse.json({ customer, orders });
}
