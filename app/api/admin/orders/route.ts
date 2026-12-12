import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";
import { pricingPackages } from "@/lib/config";

const createOrderSchema = z.object({
  customerId: z.number().int().positive(),
  packageId: z.enum(["starter", "professional", "premium"]),
  expectedDeliveryDate: z.string().trim().optional(),
  assignedTemplateId: z.number().int().positive().nullable().optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const paymentStatus = url.searchParams.get("paymentStatus");
  const orderStatus = url.searchParams.get("orderStatus");

  const db = getDb();
  const conditions: string[] = [];
  const params: string[] = [];

  if (paymentStatus && paymentStatus !== "ALL") {
    conditions.push("o.payment_status = ?");
    params.push(paymentStatus);
  }
  if (orderStatus && orderStatus !== "ALL") {
    conditions.push("o.order_status = ?");
    params.push(orderStatus);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const orders = db
    .prepare(
      `SELECT o.*,
              c.customer_code, c.full_name AS customer_name, c.email AS customer_email,
              c.whatsapp AS customer_whatsapp,
              t.slug AS template_slug, t.name AS template_name,
              ppm.id AS project_id, ppm.slug AS portfolio_slug, ppm.production_status
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       LEFT JOIN portfolio_templates t ON t.id = o.assigned_template_id
       LEFT JOIN portfolio_projects_management ppm ON ppm.order_id = o.id
       ${whereClause}
       ORDER BY o.created_at DESC, o.id DESC`,
    )
    .all(...params);

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid order payload." }, { status: 400 });
    }

    const db = getDb();
    const customer = db
      .prepare("SELECT id FROM customers WHERE id = ?")
      .get(parsed.data.customerId);
    if (!customer) {
      return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    }

    const pkg = pricingPackages[parsed.data.packageId];
    const maxRow = db
      .prepare("SELECT COALESCE(MAX(id), 0) AS max_id FROM orders")
      .get() as { max_id: number };
    const orderCode = `ORD-${String((maxRow?.max_id ?? 0) + 1).padStart(4, "0")}`;
    const maxRevisions = parsed.data.packageId === "premium" ? 3 : 2;

    const res = db
      .prepare(
        `INSERT INTO orders (
          order_code, customer_id, package_id, package_amount,
          payment_status, order_status, expected_delivery_date,
          assigned_template_id, max_revisions
        ) VALUES (?, ?, ?, ?, 'Unpaid', 'New Order', ?, ?, ?)`,
      )
      .run(
        orderCode,
        parsed.data.customerId,
        parsed.data.packageId,
        pkg.price,
        parsed.data.expectedDeliveryDate || null,
        parsed.data.assignedTemplateId ?? null,
        maxRevisions,
      );

    return NextResponse.json(
      { id: Number(res.lastInsertRowid), orderCode },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Failed to create order." }, { status: 500 });
  }
}
