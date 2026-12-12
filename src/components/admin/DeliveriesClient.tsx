"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink } from "lucide-react";

import { buildWhatsAppUrl } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

interface DeliveryRow {
  order_id: number;
  order_code: string;
  package_id: string;
  order_status: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string;
  slug: string;
  production_status: string;
  published_url: string | null;
  deployment_status: "not_deployed" | "staging" | "deployed" | null;
  delivery_date: string | null;
  customer_approved: number | null;
  delivery_notes: string | null;
  whatsapp_message: string | null;
}

export function DeliveriesClient() {
  const [rows, setRows] = useState<DeliveryRow[]>([]);
  const [activeRow, setActiveRow] = useState<DeliveryRow | null>(null);
  const [publishedUrl, setPublishedUrl] = useState("");
  const [deploymentStatus, setDeploymentStatus] = useState<
    "not_deployed" | "staging" | "deployed"
  >("deployed");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [customerApproved, setCustomerApproved] = useState(true);
  const [deliveryPath, setDeliveryPath] = useState<string | null>(null);
  const [whatsappMsg, setWhatsappMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRows = async () => {
    const res = await fetch("/api/admin/deliveries");
    const json = (await res.json()) as { deliveries?: DeliveryRow[] };
    setRows(json.deliveries || []);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/deliveries")
      .then((r) => r.json())
      .then((json: { deliveries?: DeliveryRow[] }) => {
        if (active) setRows(json.deliveries || []);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectForDelivery = (row: DeliveryRow) => {
    setActiveRow(row);
    setPublishedUrl(
      row.published_url || `${window.location.origin}/portfolio/${row.slug}`,
    );
    setDeploymentStatus(row.deployment_status || "deployed");
    setDeliveryNotes(row.delivery_notes || "");
    setCustomerApproved(row.customer_approved === 1);
    setDeliveryPath(null);
    setWhatsappMsg(row.whatsapp_message);
    setError(null);
  };

  const submitDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRow) return;
    setError(null);
    const res = await fetch("/api/admin/deliveries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: activeRow.order_id,
        publishedUrl,
        deploymentStatus,
        customerApproved,
        deliveryNotes,
      }),
    });
    const json = (await res.json()) as {
      deliveryPath?: string;
      whatsappMessage?: string;
      error?: string;
    };
    if (!res.ok) {
      setError(json.error || "Failed to record delivery.");
      return;
    }
    setDeliveryPath(json.deliveryPath || null);
    setWhatsappMsg(json.whatsappMessage || null);
    loadRows();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-background overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface text-muted border-b border-border">
              <tr>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Deployment</th>
                <th className="px-5 py-3 font-medium">Published URL</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-muted">
                    No approved portfolios are ready for delivery yet.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.order_id} className="hover:bg-surface/40">
                    <td className="px-5 py-3.5 font-mono font-medium">
                      {r.order_code}
                    </td>
                    <td className="px-5 py-3.5">
                      {r.customer_name}
                      <br />
                      <span className="text-muted">{r.order_status}</span>
                    </td>
                    <td className="px-5 py-3.5 capitalize">
                      {(r.deployment_status || "not_deployed").replace(/_/g, " ")}
                    </td>
                    <td className="px-5 py-3.5">
                      {r.published_url ? (
                        <a
                          href={r.published_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:underline inline-flex items-center gap-1"
                        >
                          {r.published_url} <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-muted">Not recorded</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => selectForDelivery(r)}
                        className="text-accent hover:underline font-medium"
                      >
                        Record / Deliver
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {activeRow && (
        <form
          onSubmit={submitDelivery}
          className="rounded-2xl border border-border bg-surface p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">
              Delivery Record — {activeRow.order_code} ({activeRow.customer_name})
            </h2>
            <button
              type="button"
              onClick={() => setActiveRow(null)}
              className="text-xs text-muted hover:text-foreground"
            >
              Close
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Published URL *</label>
              <Input
                required
                type="url"
                value={publishedUrl}
                onChange={(e) => setPublishedUrl(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Deployment Status</label>
              <select
                value={deploymentStatus}
                onChange={(e) =>
                  setDeploymentStatus(
                    e.target.value as "not_deployed" | "staging" | "deployed",
                  )
                }
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
              >
                <option value="not_deployed">Not Deployed</option>
                <option value="staging">Staging</option>
                <option value="deployed">Deployed (Live)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Delivery Notes</label>
            <Textarea
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
              placeholder="Domain setup notes, hosting link, or sharing instructions..."
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-foreground">
            <input
              type="checkbox"
              checked={customerApproved}
              onChange={(e) => setCustomerApproved(e.target.checked)}
            />
            Customer approval confirmed
          </label>

          <div>
            <Button type="submit" variant="default" size="sm">
              Save Delivery &amp; Generate WhatsApp Message
            </Button>
          </div>

          {(deliveryPath || whatsappMsg) && (
            <div className="rounded-xl border border-primary/30 bg-background p-4 space-y-3 mt-4">
              {deliveryPath && (
                <div className="text-xs">
                  <span className="font-semibold text-primary">
                    Customer Delivery Page:{" "}
                  </span>
                  <Link
                    href={deliveryPath}
                    target="_blank"
                    className="text-accent underline"
                  >
                    {deliveryPath}
                  </Link>
                </div>
              )}

              {whatsappMsg && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold">WhatsApp Delivery Message:</p>
                  <pre className="whitespace-pre-wrap rounded-lg bg-surface p-3 text-xs border border-border font-mono">
                    {whatsappMsg}
                  </pre>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        await navigator.clipboard.writeText(whatsappMsg);
                        setCopied(true);
                      }}
                    >
                      {copied ? <Check className="h-3.5 w-3.5 mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                      {copied ? "Copied" : "Copy Message"}
                    </Button>
                    <Button asChild variant="default" size="sm">
                      <a
                        href={buildWhatsAppUrl(activeRow.customer_whatsapp, whatsappMsg)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Send via WhatsApp
                      </a>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>
      )}
    </div>
  );
}
