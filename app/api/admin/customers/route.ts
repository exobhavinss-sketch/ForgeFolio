import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";

const createCustomerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(150),
  whatsapp: z.string().trim().min(8).max(30),
  college: z.string().trim().min(2).max(140),
  course: z.string().trim().min(2).max(140),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();

  const db = getDb();
  const customers = q
    ? db
        .prepare(
          `SELECT c.*,
                  (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS order_count
           FROM customers c
           WHERE LOWER(c.full_name) LIKE ? OR LOWER(c.email) LIKE ? OR LOWER(c.customer_code) LIKE ?
           ORDER BY c.created_at DESC, c.id DESC`,
        )
        .all(`%${q}%`, `%${q}%`, `%${q}%`)
    : db
        .prepare(
          `SELECT c.*,
                  (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS order_count
           FROM customers c
           ORDER BY c.created_at DESC, c.id DESC`,
        )
        .all();

  return NextResponse.json({ customers });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createCustomerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid customer details." },
        { status: 400 },
      );
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    const existing = db
      .prepare("SELECT id FROM customers WHERE email = ?")
      .get(email);
    if (existing) {
      return NextResponse.json(
        { error: "A customer with this email already exists." },
        { status: 409 },
      );
    }

    const maxRow = db
      .prepare("SELECT COALESCE(MAX(id), 0) AS max_id FROM customers")
      .get() as { max_id: number };
    const customerCode = `CUST-${String((maxRow?.max_id ?? 0) + 1).padStart(4, "0")}`;

    const res = db
      .prepare(
        `INSERT INTO customers (customer_code, full_name, email, whatsapp, college, course)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        customerCode,
        parsed.data.fullName,
        email,
        parsed.data.whatsapp,
        parsed.data.college,
        parsed.data.course,
      );

    return NextResponse.json(
      { id: Number(res.lastInsertRowid), customerCode },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create customer." },
      { status: 500 },
    );
  }
}
