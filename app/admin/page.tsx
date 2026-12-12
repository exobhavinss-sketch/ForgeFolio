import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";

import { requireAdminPage } from "@/lib/auth/admin";
import { getDb } from "@/lib/db/sqlite";
import { AdminShell } from "@/components/admin/AdminShell";

async function AdminOverviewContent() {
  await connection();
  const admin = await requireAdminPage();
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
        SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_websites
       FROM orders`,
    )
    .get() as Record<string, number | null>;

  const enquiryCount = db
    .prepare("SELECT COUNT(*) AS count FROM enquiries WHERE status = 'new'")
    .get() as { count: number };

  const recentOrders = db
    .prepare(
      `SELECT o.id, o.order_code, o.package_id, o.package_amount, o.payment_status,
              o.order_status, o.created_at, c.full_name AS customer_name
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       ORDER BY o.created_at DESC, o.id DESC
       LIMIT 8`,
    )
    .all() as {
    id: number;
    order_code: string;
    package_id: string;
    package_amount: number;
    payment_status: string;
    order_status: string;
    created_at: string;
    customer_name: string;
  }[];

  const statCards = [
    { label: "Paid Orders", value: metrics.paid_orders ?? 0 },
    { label: "Awaiting Student Info", value: metrics.awaiting_information ?? 0 },
    { label: "Information Received", value: metrics.information_received ?? 0 },
    { label: "In Production", value: metrics.in_production ?? 0 },
    { label: "Awaiting Review", value: metrics.awaiting_review ?? 0 },
    { label: "Revision Requested", value: metrics.revision_requested ?? 0 },
    { label: "Ready for Delivery", value: metrics.ready_for_delivery ?? 0 },
    { label: "Delivered Websites", value: metrics.delivered_websites ?? 0 },
  ];

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      title="Production Overview"
      description="Live metrics across paid orders, student submissions, production, and deliveries."
    >
      {/* Production Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-border bg-surface p-5"
          >
            <p className="text-xs text-muted">{card.label}</p>
            <p className="text-3xl font-semibold tracking-tight text-foreground mt-2">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Operational Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/admin/enquiries"
          className="rounded-2xl border border-border bg-background p-5 hover:border-primary/40 transition-colors"
        >
          <p className="text-xs font-medium text-primary">New Enquiries</p>
          <p className="text-xl font-semibold mt-1">{enquiryCount.count} waiting</p>
          <p className="text-xs text-muted mt-1">Review and convert into customer orders &rsaquo;</p>
        </Link>

        <Link
          href="/admin/orders"
          className="rounded-2xl border border-border bg-background p-5 hover:border-primary/40 transition-colors"
        >
          <p className="text-xs font-medium text-primary">Orders &amp; Links</p>
          <p className="text-xl font-semibold mt-1">Manage Payments</p>
          <p className="text-xs text-muted mt-1">Mark paid &amp; issue student submission portals &rsaquo;</p>
        </Link>

        <Link
          href="/admin/projects"
          className="rounded-2xl border border-border bg-background p-5 hover:border-primary/40 transition-colors"
        >
          <p className="text-xs font-medium text-primary">Portfolio Studio</p>
          <p className="text-xl font-semibold mt-1">Generate &amp; Approve</p>
          <p className="text-xs text-muted mt-1">Assign templates, preview, and publish &rsaquo;</p>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-border bg-background overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Recent Orders</h2>
          <Link href="/admin/orders" className="text-xs text-accent hover:underline">
            View all
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-6 text-sm text-muted">
            No orders created yet. Convert an enquiry or create an order to begin.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface text-muted border-b border-border">
                <tr>
                  <th className="px-6 py-3 font-medium">Order</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Package</th>
                  <th className="px-6 py-3 font-medium">Payment</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-surface/60">
                    <td className="px-6 py-3.5 font-mono font-medium">
                      <Link href={`/admin/projects/${ord.id}`} className="text-accent hover:underline">
                        {ord.order_code}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5">{ord.customer_name}</td>
                    <td className="px-6 py-3.5 capitalize">
                      {ord.package_id} (₹{ord.package_amount})
                    </td>
                    <td className="px-6 py-3.5">{ord.payment_status}</td>
                    <td className="px-6 py-3.5">{ord.order_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading overview...</div>}>
      <AdminOverviewContent />
    </Suspense>
  );
}
