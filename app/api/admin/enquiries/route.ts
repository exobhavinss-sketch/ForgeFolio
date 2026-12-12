import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb, withTransaction } from "@/lib/db/sqlite";
import { pricingPackages } from "@/lib/config";

const patchEnquirySchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["new", "contacted", "converted", "archived"]),
});

const convertEnquirySchema = z.object({
  enquiryId: z.number().int().positive(),
  packageId: z.enum(["starter", "professional", "premium"]).optional(),
  expectedDeliveryDate: z.string().trim().optional(),
});

function nextCode(db: ReturnType<typeof getDb>, table: "customers" | "orders", prefix: string): string {
  const row = db
    .prepare(`SELECT COALESCE(MAX(id), 0) as max_id FROM ${table}`)
    .get() as { max_id: number };
  const num = String((row?.max_id ?? 0) + 1).padStart(4, "0");
  return `${prefix}-${num}`;
}

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const db = getDb();
  const enquiries = db
    .prepare(
      `SELECT id, full_name, email, whatsapp, college, course, year_of_study,
              package_id, design_style, additional_requirements, status,
              converted_customer_id, created_at, updated_at
       FROM enquiries
       ORDER BY created_at DESC, id DESC`,
    )
    .all();

  return NextResponse.json({ enquiries });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = patchEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    const db = getDb();
    const res = db
      .prepare("UPDATE enquiries SET status = ?, updated_at = datetime('now') WHERE id = ?")
      .run(parsed.data.status, parsed.data.id);

    if (res.changes === 0) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }
}

// Convert an enquiry into a Customer + Unpaid Order inside a transaction
export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = convertEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid conversion payload." }, { status: 400 });
    }

    const result = withTransaction((db) => {
      const enquiry = db
        .prepare("SELECT * FROM enquiries WHERE id = ?")
        .get(parsed.data.enquiryId) as
        | {
            id: number;
            full_name: string;
            email: string;
            whatsapp: string;
            college: string;
            course: string;
            package_id: "starter" | "professional" | "premium";
            status: string;
          }
        | undefined;

      if (!enquiry) {
        throw new Error("ENQUIRY_NOT_FOUND");
      }

      const existingCustomer = db
        .prepare("SELECT id, customer_code FROM customers WHERE email = ?")
        .get(enquiry.email.toLowerCase()) as
        | { id: number; customer_code: string }
        | undefined;

      let customerId: number;
      let customerCode: string;

      if (existingCustomer) {
        customerId = existingCustomer.id;
        customerCode = existingCustomer.customer_code;
      } else {
        customerCode = nextCode(db, "customers", "CUST");
        const custRes = db
          .prepare(
            `INSERT INTO customers (customer_code, full_name, email, whatsapp, college, course, enquiry_id)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            customerCode,
            enquiry.full_name,
            enquiry.email.toLowerCase(),
            enquiry.whatsapp,
            enquiry.college,
            enquiry.course,
            enquiry.id,
          );
        customerId = Number(custRes.lastInsertRowid);
      }

      const pkgId = parsed.data.packageId || enquiry.package_id;
      const pkg = pricingPackages[pkgId];
      const maxRevisionsKey = `${pkgId}_max_revisions`;
      const revSetting = db
        .prepare("SELECT value FROM app_settings WHERE key = ?")
        .get(maxRevisionsKey) as { value: string } | undefined;
      const maxRevisions = revSetting ? Number.parseInt(revSetting.value, 10) : pkgId === "premium" ? 3 : 2;

      const orderCode = nextCode(db, "orders", "ORD");
      const orderRes = db
        .prepare(
          `INSERT INTO orders (
            order_code, customer_id, enquiry_id, package_id, package_amount,
            payment_status, order_status, expected_delivery_date, max_revisions
          ) VALUES (?, ?, ?, ?, ?, 'Unpaid', 'New Order', ?, ?)`,
        )
        .run(
          orderCode,
          customerId,
          enquiry.id,
          pkgId,
          pkg.price,
          parsed.data.expectedDeliveryDate || null,
          maxRevisions,
        );

      db.prepare(
        "UPDATE enquiries SET status = 'converted', converted_customer_id = ?, updated_at = datetime('now') WHERE id = ?",
      ).run(customerId, enquiry.id);

      return {
        customerId,
        customerCode,
        orderId: Number(orderRes.lastInsertRowid),
        orderCode,
      };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "ENQUIRY_NOT_FOUND") {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Failed to convert enquiry into customer and order." },
      { status: 500 },
    );
  }
}
