import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const db = getDb();

  const metrics = db
    .prepare(
      `SELECT
        SUM(CASE WHEN payment_status = 'Paid' AND order_status != 'Cancelled' THEN 1 ELSE 0 END) AS paid_orders,
        SUM(CASE WHEN order_status = 'Awaiting Information' THEN 1 ELSE 0 END) AS awaiting_information,
        SUM(CASE WHEN order_status = 'Information Received' THEN 1 ELSE 0 END) AS information_received,
        SUM(CASE WHEN order_status = 'In Production' THEN 1 ELSE 0 END) AS in_production,
        SUM(CASE WHEN order_status IN ('Under Review', 'Awaiting Customer Approval') THEN 1 ELSE 0 END) AS awaiting_review,
        SUM(CASE WHEN order_status = 'Revision Requested' THEN 1 ELSE 0 END) AS revision_requested,
        SUM(CASE WHEN order_status = 'Ready for Delivery' THEN 1 ELSE 0 END) AS ready_for_delivery,
        SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_websites,
        COUNT(*) AS total_orders
       FROM orders`,
    )
    .get() as Record<string, number | null>;

  const enquiryCount = db
    .prepare("SELECT COUNT(*) AS count FROM enquiries WHERE status = 'new'")
    .get() as { count: number };

  const customerCount = db
    .prepare("SELECT COUNT(*) AS count FROM customers")
    .get() as { count: number };

  const recentOrders = db
    .prepare(
      `SELECT o.id, o.order_code, o.package_id, o.package_amount, o.payment_status,
              o.order_status, o.created_at, c.full_name as customer_name, c.email as customer_email
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       ORDER BY o.created_at DESC, o.id DESC
       LIMIT 8`,
    )
    .all();

  return NextResponse.json({
    metrics: {
      paidOrders: metrics.paid_orders ?? 0,
      awaitingInformation: metrics.awaiting_information ?? 0,
      informationReceived: metrics.information_received ?? 0,
      inProduction: metrics.in_production ?? 0,
      awaitingReview: metrics.awaiting_review ?? 0,
      revisionRequested: metrics.revision_requested ?? 0,
      readyForDelivery: metrics.ready_for_delivery ?? 0,
      deliveredWebsites: metrics.delivered_websites ?? 0,
      totalOrders: metrics.total_orders ?? 0,
      newEnquiries: enquiryCount.count ?? 0,
      totalCustomers: customerCount.count ?? 0,
    },
    recentOrders,
  });
}
