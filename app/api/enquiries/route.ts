import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/sqlite";
import { requireAdminApi } from "@/lib/auth/admin";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const createEnquirySchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  whatsapp: z.string().trim().min(10).max(25),
  college: z.string().trim().min(2).max(120),
  course: z.string().trim().min(2).max(120),
  year: z.string().trim().min(1).max(60),
  package: z.enum(["starter", "professional", "premium"]),
  designStyle: z.string().trim().min(1).max(120),
  additionalRequirements: z.string().trim().max(1000).optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`enquiry-create:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many enquiry submissions. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  try {
    const body = await request.json();
    const parsed = createEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required enquiry fields." },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO enquiries (
          full_name, email, whatsapp, college, course, year_of_study,
          package_id, design_style, additional_requirements, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
      )
      .run(
        d.fullName,
        d.email.toLowerCase(),
        d.whatsapp,
        d.college,
        d.course,
        d.year,
        d.package,
        d.designStyle,
        d.additionalRequirements || null,
      );

    return NextResponse.json(
      { id: Number(res.lastInsertRowid), status: "new" },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to save enquiry." },
      { status: 500 },
    );
  }
}

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, full_name, email, whatsapp, college, course, year_of_study,
              package_id, design_style, additional_requirements, status,
              converted_customer_id, created_at, updated_at
       FROM enquiries
       ORDER BY created_at DESC, id DESC`,
    )
    .all();

  return NextResponse.json({ enquiries: rows });
}
