import { getDb, withTransaction } from "@/lib/db/sqlite";
import { generateOpaqueToken, sha256Hex } from "@/lib/security/crypto";

export interface SubmissionTokenValidation {
  valid: boolean;
  reason?: "invalid" | "expired" | "revoked" | "already_submitted" | "order_not_eligible";
  tokenId?: number;
  order?: {
    id: number;
    order_code: string;
    package_id: string;
    payment_status: string;
    order_status: string;
    customer_id: number;
    customer_name: string;
    customer_email: string;
    customer_whatsapp: string;
    customer_college: string;
    customer_course: string;
  };
}

export interface ReviewTokenValidation {
  valid: boolean;
  reason?: "invalid" | "expired" | "revoked" | "project_not_ready";
  tokenId?: number;
  order?: {
    id: number;
    order_code: string;
    package_id: string;
    max_revisions: number;
    revisions_used: number;
    order_status: string;
    customer_name: string;
  };
  project?: {
    id: number;
    slug: string;
    production_status: string;
    template_id: number | null;
  };
}

function getSettingInt(key: string, fallback: number): number {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM app_settings WHERE key = ?")
    .get(key) as { value: string } | undefined;
  const parsed = row ? Number.parseInt(row.value, 10) : fallback;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function createSubmissionToken(
  orderId: number,
  adminUserId: number,
  ttlDaysOverride?: number,
): { rawToken: string; tokenPrefix: string; expiresAt: string; id: number } {
  const ttlDays = ttlDaysOverride ?? getSettingInt("submission_token_ttl_days", 14);
  const rawToken = generateOpaqueToken(32);
  const tokenHash = sha256Hex(rawToken);
  const tokenPrefix = rawToken.slice(0, 8);
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000).toISOString();

  const id = withTransaction((db) => {
    const order = db
      .prepare("SELECT id, payment_status, order_status FROM orders WHERE id = ?")
      .get(orderId) as
      | { id: number; payment_status: string; order_status: string }
      | undefined;

    if (!order) {
      throw new Error("Order not found.");
    }
    if (order.payment_status !== "Paid") {
      throw new Error("Order must be marked Paid before generating a submission link.");
    }
    if (order.order_status === "Cancelled") {
      throw new Error("Cannot generate a submission link for a cancelled order.");
    }

    const res = db
      .prepare(
        `INSERT INTO portfolio_submission_tokens (
          order_id, token_hash, token_prefix, expires_at, created_by_admin_id
        ) VALUES (?, ?, ?, ?, ?)`,
      )
      .run(orderId, tokenHash, tokenPrefix, expiresAt, adminUserId);

    if (order.order_status === "New Order") {
      db.prepare(
        "UPDATE orders SET order_status = 'Awaiting Information', updated_at = datetime('now') WHERE id = ?",
      ).run(orderId);
    }

    return Number(res.lastInsertRowid);
  });

  return { id, rawToken, tokenPrefix, expiresAt };
}

export function validateSubmissionToken(rawToken: string): SubmissionTokenValidation {
  if (!rawToken || rawToken.length < 16) {
    return { valid: false, reason: "invalid" };
  }

  const db = getDb();
  const tokenHash = sha256Hex(rawToken);
  const row = db
    .prepare(
      `SELECT t.id as token_id, t.expires_at, t.revoked_at, t.used_at,
              o.id as order_id, o.order_code, o.package_id, o.payment_status, o.order_status,
              c.id as customer_id, c.full_name as customer_name, c.email as customer_email,
              c.whatsapp as customer_whatsapp, c.college as customer_college, c.course as customer_course
       FROM portfolio_submission_tokens t
       JOIN orders o ON o.id = t.order_id
       JOIN customers c ON c.id = o.customer_id
       WHERE t.token_hash = ?`,
    )
    .get(tokenHash) as
    | {
        token_id: number;
        expires_at: string;
        revoked_at: string | null;
        used_at: string | null;
        order_id: number;
        order_code: string;
        package_id: string;
        payment_status: string;
        order_status: string;
        customer_id: number;
        customer_name: string;
        customer_email: string;
        customer_whatsapp: string;
        customer_college: string;
        customer_course: string;
      }
    | undefined;

  if (!row) {
    return { valid: false, reason: "invalid" };
  }
  if (row.revoked_at) {
    return { valid: false, reason: "revoked" };
  }
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    return { valid: false, reason: "expired" };
  }
  if (row.used_at) {
    return { valid: false, reason: "already_submitted" };
  }
  if (row.payment_status !== "Paid" || row.order_status === "Cancelled") {
    return { valid: false, reason: "order_not_eligible" };
  }

  return {
    valid: true,
    tokenId: row.token_id,
    order: {
      id: row.order_id,
      order_code: row.order_code,
      package_id: row.package_id,
      payment_status: row.payment_status,
      order_status: row.order_status,
      customer_id: row.customer_id,
      customer_name: row.customer_name,
      customer_email: row.customer_email,
      customer_whatsapp: row.customer_whatsapp,
      customer_college: row.customer_college,
      customer_course: row.customer_course,
    },
  };
}

export function revokeSubmissionToken(tokenId: number): boolean {
  const db = getDb();
  const res = db
    .prepare(
      "UPDATE portfolio_submission_tokens SET revoked_at = datetime('now') WHERE id = ? AND revoked_at IS NULL",
    )
    .run(tokenId);
  return res.changes > 0;
}

export function createReviewToken(
  orderId: number,
  projectId: number,
  adminUserId: number,
  ttlDaysOverride?: number,
): { rawToken: string; tokenPrefix: string; expiresAt: string; id: number } {
  const ttlDays = ttlDaysOverride ?? getSettingInt("review_token_ttl_days", 7);
  const rawToken = generateOpaqueToken(32);
  const tokenHash = sha256Hex(rawToken);
  const tokenPrefix = rawToken.slice(0, 8);
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000).toISOString();

  const id = withTransaction((db) => {
    const project = db
      .prepare(
        "SELECT id, order_id, production_status FROM portfolio_projects_management WHERE id = ? AND order_id = ?",
      )
      .get(projectId, orderId) as
      | { id: number; order_id: number; production_status: string }
      | undefined;

    if (!project) {
      throw new Error("Portfolio project not found for this order.");
    }

    const res = db
      .prepare(
        `INSERT INTO portfolio_review_tokens (
          order_id, project_id, token_hash, token_prefix, expires_at, created_by_admin_id
        ) VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(orderId, projectId, tokenHash, tokenPrefix, expiresAt, adminUserId);

    db.prepare(
      "UPDATE portfolio_projects_management SET production_status = 'awaiting_customer_approval', updated_at = datetime('now') WHERE id = ? AND production_status IN ('generated', 'under_review', 'revision_requested')",
    ).run(projectId);

    db.prepare(
      "UPDATE orders SET order_status = 'Awaiting Customer Approval', updated_at = datetime('now') WHERE id = ? AND order_status IN ('In Production', 'Under Review', 'Revision Requested')",
    ).run(orderId);

    return Number(res.lastInsertRowid);
  });

  return { id, rawToken, tokenPrefix, expiresAt };
}

export function validateReviewToken(rawToken: string): ReviewTokenValidation {
  if (!rawToken || rawToken.length < 16) {
    return { valid: false, reason: "invalid" };
  }

  const db = getDb();
  const tokenHash = sha256Hex(rawToken);
  const row = db
    .prepare(
      `SELECT t.id as token_id, t.expires_at, t.revoked_at,
              o.id as order_id, o.order_code, o.package_id, o.max_revisions, o.revisions_used, o.order_status,
              c.full_name as customer_name,
              p.id as project_id, p.slug, p.production_status, p.template_id
       FROM portfolio_review_tokens t
       JOIN orders o ON o.id = t.order_id
       JOIN customers c ON c.id = o.customer_id
       JOIN portfolio_projects_management p ON p.id = t.project_id
       WHERE t.token_hash = ?`,
    )
    .get(tokenHash) as
    | {
        token_id: number;
        expires_at: string;
        revoked_at: string | null;
        order_id: number;
        order_code: string;
        package_id: string;
        max_revisions: number;
        revisions_used: number;
        order_status: string;
        customer_name: string;
        project_id: number;
        slug: string;
        production_status: string;
        template_id: number | null;
      }
    | undefined;

  if (!row) {
    return { valid: false, reason: "invalid" };
  }
  if (row.revoked_at) {
    return { valid: false, reason: "revoked" };
  }
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    return { valid: false, reason: "expired" };
  }
  if (row.production_status === "draft") {
    return { valid: false, reason: "project_not_ready" };
  }

  return {
    valid: true,
    tokenId: row.token_id,
    order: {
      id: row.order_id,
      order_code: row.order_code,
      package_id: row.package_id,
      max_revisions: row.max_revisions,
      revisions_used: row.revisions_used,
      order_status: row.order_status,
      customer_name: row.customer_name,
    },
    project: {
      id: row.project_id,
      slug: row.slug,
      production_status: row.production_status,
      template_id: row.template_id,
    },
  };
}

export function revokeReviewToken(tokenId: number): boolean {
  const db = getDb();
  const res = db
    .prepare(
      "UPDATE portfolio_review_tokens SET revoked_at = datetime('now') WHERE id = ? AND revoked_at IS NULL",
    )
    .run(tokenId);
  return res.changes > 0;
}
