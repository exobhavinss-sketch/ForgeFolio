import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";

const updateOrderSchema = z.object({
  paymentStatus: z
    .enum(["Unpaid", "Payment Pending", "Paid", "Refunded"])
    .optional(),
  orderStatus: z
    .enum([
      "New Order",
      "Awaiting Information",
      "Information Received",
      "In Production",
      "Under Review",
      "Awaiting Customer Approval",
      "Revision Requested",
      "Ready for Delivery",
      "Delivered",
      "Cancelled",
    ])
    .optional(),
  expectedDeliveryDate: z.string().trim().nullable().optional(),
  assignedTemplateId: z.number().int().positive().nullable().optional(),
  publishedUrl: z.string().trim().max(300).nullable().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  const db = getDb();
  const order = db
    .prepare(
      `SELECT o.*, c.customer_code, c.full_name AS customer_name, c.email AS customer_email,
              c.whatsapp AS customer_whatsapp, c.college AS customer_college, c.course AS customer_course,
              t.name AS template_name, t.slug AS template_slug
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       LEFT JOIN portfolio_templates t ON t.id = o.assigned_template_id
       WHERE o.id = ?`,
    )
    .get(orderId);

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const submissionTokens = db
    .prepare(
      `SELECT id, token_prefix, expires_at, revoked_at, used_at, created_at
       FROM portfolio_submission_tokens
       WHERE order_id = ?
       ORDER BY created_at DESC`,
    )
    .all(orderId);

  return NextResponse.json({ order, submissionTokens });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid order update payload." }, { status: 400 });
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM orders WHERE id = ?")
      .get(orderId) as { id: number; payment_status: string } | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const d = parsed.data;
    const updates: string[] = ["updated_at = datetime('now')"];
    const values: (string | number | null)[] = [];

    if (d.paymentStatus !== undefined) {
      updates.push("payment_status = ?");
      values.push(d.paymentStatus);
      if (d.paymentStatus === "Paid" && existing.payment_status !== "Paid") {
        updates.push("paid_at = datetime('now')");
        updates.push("paid_by_admin_id = ?");
        values.push(auth.admin.id);
      }
    }
    if (d.orderStatus !== undefined) {
      updates.push("order_status = ?");
      values.push(d.orderStatus);
    }
    if (d.expectedDeliveryDate !== undefined) {
      updates.push("expected_delivery_date = ?");
      values.push(d.expectedDeliveryDate);
    }
    if (d.assignedTemplateId !== undefined) {
      updates.push("assigned_template_id = ?");
      values.push(d.assignedTemplateId);
    }
    if (d.publishedUrl !== undefined) {
      updates.push("published_url = ?");
      values.push(d.publishedUrl);
    }

    values.push(orderId);
    db.prepare(`UPDATE orders SET ${updates.join(", ")} WHERE id = ?`).run(...values);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}
