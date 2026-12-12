import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb, withTransaction } from "@/lib/db/sqlite";
import { generateOpaqueToken, sha256Hex } from "@/lib/security/crypto";

const upsertDeliverySchema = z.object({
  orderId: z.number().int().positive(),
  publishedUrl: z.string().trim().url("Please enter a valid https:// or http:// URL"),
  deploymentStatus: z.enum(["not_deployed", "staging", "deployed"]),
  deliveryDate: z.string().trim().optional(),
  customerApproved: z.boolean().default(false),
  deliveryNotes: z.string().trim().max(1000).default(""),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT o.id AS order_id, o.order_code, o.package_id, o.order_status, o.published_url AS order_published_url,
              c.full_name AS customer_name, c.email AS customer_email, c.whatsapp AS customer_whatsapp,
              ppm.id AS project_id, ppm.slug, ppm.production_status, ppm.approved_at,
              d.id AS delivery_id, d.published_url, d.deployment_status, d.delivery_date,
              d.customer_approved, d.delivery_notes, d.whatsapp_message, d.updated_at AS delivery_updated_at
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       JOIN portfolio_projects_management ppm ON ppm.order_id = o.id
       LEFT JOIN portfolio_deliveries d ON d.order_id = o.id
       WHERE ppm.production_status IN ('approved', 'ready_for_delivery', 'delivered')
       ORDER BY o.updated_at DESC`,
    )
    .all();

  return NextResponse.json({ deliveries: rows });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = upsertDeliverySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid delivery payload." },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const rawDeliveryToken = generateOpaqueToken(24);
    const tokenHash = sha256Hex(rawDeliveryToken);

    const result = withTransaction((db) => {
      const row = db
        .prepare(
          `SELECT o.id AS order_id, o.order_code, c.full_name AS customer_name,
                  ppm.id AS project_id, ppm.production_status
           FROM orders o
           JOIN customers c ON c.id = o.customer_id
           JOIN portfolio_projects_management ppm ON ppm.order_id = o.id
           WHERE o.id = ?`,
        )
        .get(d.orderId) as
        | {
            order_id: number;
            order_code: string;
            customer_name: string;
            project_id: number;
            production_status: string;
          }
        | undefined;

      if (!row) {
        throw new Error("NOT_FOUND");
      }
      if (
        !["approved", "ready_for_delivery", "delivered"].includes(
          row.production_status,
        )
      ) {
        throw new Error("NOT_APPROVED");
      }

      const whatsappMessage = [
        `Hi ${row.customer_name},`,
        "",
        `Your FolioForge portfolio website (Order ${row.order_code}) is live!`,
        `Live Website URL: ${d.publishedUrl}`,
        d.deliveryNotes ? `\nNotes: ${d.deliveryNotes}` : "",
        "",
        "Thank you for choosing FolioForge!",
      ]
        .filter(Boolean)
        .join("\n");

      const effectiveDate =
        d.deliveryDate || (d.deploymentStatus === "deployed" ? new Date().toISOString() : null);

      const existing = db
        .prepare("SELECT id FROM portfolio_deliveries WHERE order_id = ?")
        .get(d.orderId) as { id: number } | undefined;

      if (existing) {
        db.prepare(
          `UPDATE portfolio_deliveries SET
            delivery_token_hash = ?,
            published_url = ?, deployment_status = ?,
            delivery_date = COALESCE(?, delivery_date),
            customer_approved = ?, delivery_notes = ?,
            whatsapp_message = ?, delivered_by_admin_id = ?,
            updated_at = datetime('now')
           WHERE id = ?`,
        ).run(
          tokenHash,
          d.publishedUrl,
          d.deploymentStatus,
          effectiveDate,
          d.customerApproved ? 1 : 0,
          d.deliveryNotes,
          whatsappMessage,
          auth.admin.id,
          existing.id,
        );
      } else {
        db.prepare(
          `INSERT INTO portfolio_deliveries (
            order_id, project_id, delivery_token_hash, published_url,
            deployment_status, delivery_date, customer_approved,
            delivery_notes, whatsapp_message, delivered_by_admin_id
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          d.orderId,
          row.project_id,
          tokenHash,
          d.publishedUrl,
          d.deploymentStatus,
          effectiveDate,
          d.customerApproved ? 1 : 0,
          d.deliveryNotes,
          whatsappMessage,
          auth.admin.id,
        );
      }

      if (d.deploymentStatus === "deployed") {
        db.prepare(
          "UPDATE orders SET published_url = ?, order_status = 'Delivered', updated_at = datetime('now') WHERE id = ?",
        ).run(d.publishedUrl, d.orderId);
        db.prepare(
          "UPDATE portfolio_projects_management SET production_status = 'delivered', updated_at = datetime('now') WHERE id = ?",
        ).run(row.project_id);
      } else {
        db.prepare(
          "UPDATE orders SET published_url = ?, updated_at = datetime('now') WHERE id = ?",
        ).run(d.publishedUrl, d.orderId);
      }

      return {
        deliveryPath: `/delivery/${rawDeliveryToken}`,
        whatsappMessage,
      };
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Order or project not found." }, { status: 404 });
    }
    if (error instanceof Error && error.message === "NOT_APPROVED") {
      return NextResponse.json(
        { error: "Portfolio must be approved by an administrator before delivery." },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Failed to save delivery details." },
      { status: 500 },
    );
  }
}
