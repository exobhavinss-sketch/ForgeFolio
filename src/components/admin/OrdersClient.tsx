"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, KeyRound, Plus } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface OrderRow {
  id: number;
  order_code: string;
  customer_id: number;
  customer_code: string;
  customer_name: string;
  customer_email: string;
  package_id: "starter" | "professional" | "premium";
  package_amount: number;
  payment_status: "Unpaid" | "Payment Pending" | "Paid" | "Refunded";
  order_status: string;
  expected_delivery_date: string | null;
  assigned_template_id: number | null;
  template_name: string | null;
  published_url: string | null;
  portfolio_slug: string | null;
  created_at: string;
}

interface CustomerOption {
  id: number;
  customer_code: string;
  full_name: string;
}

interface TemplateOption {
  id: number;
  name: string;
  slug: string;
  is_available: number;
}

interface TokenRow {
  id: number;
  token_prefix: string;
  expires_at: string;
  revoked_at: string | null;
  used_at: string | null;
  created_at: string;
}

const ORDER_STATUSES = [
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
] as const;

const PAYMENT_STATUSES = [
  "Unpaid",
  "Payment Pending",
  "Paid",
  "Refunded",
] as const;

export function OrdersClient() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [templates, setTemplates] = useState<TemplateOption[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newOrder, setNewOrder] = useState({
    customerId: "",
    packageId: "professional" as "starter" | "professional" | "premium",
    expectedDeliveryDate: "",
  });
  const [activeTokenOrder, setActiveTokenOrder] = useState<OrderRow | null>(null);
  const [orderTokens, setOrderTokens] = useState<TokenRow[]>([]);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    const [oRes, cRes, tRes] = await Promise.all([
      fetch("/api/admin/orders"),
      fetch("/api/admin/customers"),
      fetch("/api/admin/templates"),
    ]);
    const oJson = (await oRes.json()) as { orders?: OrderRow[] };
    const cJson = (await cRes.json()) as { customers?: CustomerOption[] };
    const tJson = (await tRes.json()) as { templates?: TemplateOption[] };
    setOrders(oJson.orders || []);
    setCustomers(cJson.customers || []);
    setTemplates(tJson.templates || []);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/orders").then((r) => r.json()),
      fetch("/api/admin/customers").then((r) => r.json()),
      fetch("/api/admin/templates").then((r) => r.json()),
    ]).then(([oJson, cJson, tJson]) => {
      if (!active) return;
      setOrders((oJson as { orders?: OrderRow[] }).orders || []);
      setCustomers((cJson as { customers?: CustomerOption[] }).customers || []);
      setTemplates((tJson as { templates?: TemplateOption[] }).templates || []);
    });
    return () => {
      active = false;
    };
  }, []);

  const createOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const res = await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: Number(newOrder.customerId),
        packageId: newOrder.packageId,
        expectedDeliveryDate: newOrder.expectedDeliveryDate || undefined,
      }),
    });
    const json = (await res.json()) as { orderCode?: string; error?: string };
    if (!res.ok) {
      setError(json.error || "Failed to create order.");
      return;
    }
    setNotice(`Created order ${json.orderCode}.`);
    setShowCreate(false);
    loadAll();
  };

  const patchOrder = async (
    orderId: number,
    payload: {
      paymentStatus?: string;
      orderStatus?: string;
      assignedTemplateId?: number | null;
    },
  ) => {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(json.error || "Update failed.");
      return;
    }
    setNotice("Order updated.");
    loadAll();
  };

  const openTokenDrawer = async (order: OrderRow) => {
    setActiveTokenOrder(order);
    setGeneratedLink(null);
    setCopied(false);
    const res = await fetch(`/api/admin/orders/${order.id}`);
    const json = (await res.json()) as { submissionTokens?: TokenRow[] };
    setOrderTokens(json.submissionTokens || []);
  };

  const generateSubmissionLink = async (orderId: number) => {
    setError(null);
    const res = await fetch(`/api/admin/orders/${orderId}/submission-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const json = (await res.json()) as {
      submissionPath?: string;
      error?: string;
    };
    if (!res.ok || !json.submissionPath) {
      setError(json.error || "Could not generate submission link.");
      return;
    }
    const fullUrl = `${window.location.origin}${json.submissionPath}`;
    setGeneratedLink(fullUrl);
    if (activeTokenOrder) {
      openTokenDrawer(activeTokenOrder);
    }
    loadAll();
  };

  const revokeToken = async (orderId: number, tokenId: number) => {
    await fetch(`/api/admin/orders/${orderId}/submission-token`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tokenId }),
    });
    if (activeTokenOrder) {
      openTokenDrawer(activeTokenOrder);
    }
  };

  const copyLink = async () => {
    if (!generatedLink) return;
    await navigator.clipboard.writeText(generatedLink);
    setCopied(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button
          type="button"
          variant="default"
          size="sm"
          onClick={() => setShowCreate((s) => !s)}
        >
          <Plus className="h-3.5 w-3.5 mr-1" /> {showCreate ? "Close" : "Create Order"}
        </Button>
      </div>

      {notice && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-xs text-primary">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={createOrder}
          className="rounded-2xl border border-border bg-surface p-6 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-medium mb-1">Customer</label>
            <select
              required
              value={newOrder.customerId}
              onChange={(e) => setNewOrder({ ...newOrder, customerId: e.target.value })}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
            >
              <option value="">Select customer...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.customer_code} — {c.full_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Package</label>
            <select
              value={newOrder.packageId}
              onChange={(e) =>
                setNewOrder({
                  ...newOrder,
                  packageId: e.target.value as "starter" | "professional" | "premium",
                })
              }
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
            >
              <option value="starter">Starter — ₹999</option>
              <option value="professional">Professional — ₹1,499</option>
              <option value="premium">Premium — ₹2,499</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Expected Delivery</label>
            <Input
              type="date"
              value={newOrder.expectedDeliveryDate}
              onChange={(e) =>
                setNewOrder({ ...newOrder, expectedDeliveryDate: e.target.value })
              }
            />
          </div>
          <Button type="submit" variant="default" size="sm">
            Create Order
          </Button>
        </form>
      )}

      <div className="rounded-2xl border border-border bg-background overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface text-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Package</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Order Status</th>
                <th className="px-4 py-3 font-medium">Template</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-muted">
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-surface/40">
                    <td className="px-4 py-3.5 font-mono font-medium">
                      {ord.order_code}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-medium">{ord.customer_name}</span>
                      <br />
                      <span className="text-muted">{ord.customer_code}</span>
                    </td>
                    <td className="px-4 py-3.5 capitalize">
                      {ord.package_id}
                      <br />
                      <span className="text-muted">₹{ord.package_amount}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Payment status for ${ord.order_code}`}
                        value={ord.payment_status}
                        onChange={(e) =>
                          patchOrder(ord.id, { paymentStatus: e.target.value })
                        }
                        className="rounded-lg border border-border bg-background px-2 py-1 text-xs"
                      >
                        {PAYMENT_STATUSES.map((ps) => (
                          <option key={ps} value={ps}>
                            {ps}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Order status for ${ord.order_code}`}
                        value={ord.order_status}
                        onChange={(e) =>
                          patchOrder(ord.id, { orderStatus: e.target.value })
                        }
                        className="rounded-lg border border-border bg-background px-2 py-1 text-xs"
                      >
                        {ORDER_STATUSES.map((os) => (
                          <option key={os} value={os}>
                            {os}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Template for ${ord.order_code}`}
                        value={ord.assigned_template_id ?? ""}
                        onChange={(e) =>
                          patchOrder(ord.id, {
                            assignedTemplateId: e.target.value
                              ? Number(e.target.value)
                              : null,
                          })
                        }
                        className="rounded-lg border border-border bg-background px-2 py-1 text-xs"
                      >
                        <option value="">Unassigned</option>
                        {templates
                          .filter((t) => t.is_available === 1)
                          .map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 space-y-1.5">
                      <div>
                        <button
                          type="button"
                          onClick={() => openTokenDrawer(ord)}
                          className="inline-flex items-center gap-1 text-accent hover:underline"
                        >
                          <KeyRound className="h-3 w-3" /> Submission Link
                        </button>
                      </div>
                      {ord.payment_status === "Paid" && (
                        <div>
                          <Link
                            href={`/admin/projects/${ord.id}`}
                            className="text-foreground font-medium hover:text-primary hover:underline"
                          >
                            Production Studio &rsaquo;
                          </Link>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {activeTokenOrder && (
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Student Information Submission Links — {activeTokenOrder.order_code}
              </h2>
              <p className="text-xs text-muted">
                Tokens are single-order authorized, expire automatically, and can be revoked anytime.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => generateSubmissionLink(activeTokenOrder.id)}
              >
                Generate Secure Link
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setActiveTokenOrder(null)}
              >
                Close
              </Button>
            </div>
          </div>

          {generatedLink && (
            <div className="rounded-xl border border-primary/30 bg-background p-4 space-y-2">
              <p className="text-xs font-semibold text-primary">
                New Student Portal Link (copy now — raw token is not stored in plaintext):
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="text-xs bg-surface px-3 py-1.5 rounded-lg border border-border break-all flex-1">
                  {generatedLink}
                </code>
                <Button type="button" variant="outline" size="sm" onClick={copyLink}>
                  {copied ? <Check className="h-3.5 w-3.5 mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {orderTokens.length === 0 ? (
              <p className="text-xs text-muted">No submission links generated yet.</p>
            ) : (
              orderTokens.map((tok) => (
                <div
                  key={tok.id}
                  className="rounded-xl bg-background border border-border px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="font-mono">Prefix: {tok.token_prefix}…</span>
                  <span className="text-muted">Expires: {tok.expires_at.slice(0, 10)}</span>
                  <span>
                    {tok.revoked_at
                      ? "Revoked"
                      : tok.used_at
                        ? `Submitted (${tok.used_at.slice(0, 10)})`
                        : "Active"}
                  </span>
                  {!tok.revoked_at && !tok.used_at && (
                    <button
                      type="button"
                      onClick={() => revokeToken(activeTokenOrder.id, tok.id)}
                      className="text-destructive hover:underline"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
