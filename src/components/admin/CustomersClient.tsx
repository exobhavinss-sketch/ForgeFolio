"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface CustomerRow {
  id: number;
  customer_code: string;
  full_name: string;
  email: string;
  whatsapp: string;
  college: string;
  course: string;
  enquiry_id: number | null;
  order_count: number;
  created_at: string;
}

interface OrderHistoryRow {
  id: number;
  order_code: string;
  package_id: string;
  package_amount: number;
  payment_status: string;
  order_status: string;
  created_at: string;
}

export function CustomersClient() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [search, setSearch] = useState("");
  const [selectedOrders, setSelectedOrders] = useState<OrderHistoryRow[] | null>(null);
  const [selectedCustomerName, setSelectedCustomerName] = useState<string>("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    whatsapp: "",
    college: "",
    course: "",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = async (q = "") => {
    const res = await fetch(`/api/admin/customers?q=${encodeURIComponent(q)}`);
    const json = (await res.json()) as { customers?: CustomerRow[] };
    setCustomers(json.customers || []);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((json: { customers?: CustomerRow[] }) => {
        if (active) setCustomers(json.customers || []);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = (await res.json()) as { customerCode?: string; error?: string };
    if (!res.ok) {
      setError(json.error || "Failed to add customer.");
      return;
    }
    setMessage(`Added customer ${json.customerCode}.`);
    setForm({ fullName: "", email: "", whatsapp: "", college: "", course: "" });
    setShowForm(false);
    loadCustomers(search);
  };

  const viewHistory = async (customer: CustomerRow) => {
    const res = await fetch(`/api/admin/customers/${customer.id}`);
    const json = (await res.json()) as { orders?: OrderHistoryRow[] };
    setSelectedCustomerName(customer.full_name);
    setSelectedOrders(json.orders || []);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 w-full sm:w-auto">
          <Input
            placeholder="Search name, email, or CUST-ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="sm:w-72"
          />
          <Button type="button" variant="outline" size="sm" onClick={() => loadCustomers(search)}>
            Search
          </Button>
        </div>

        <Button type="button" variant="default" size="sm" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Cancel" : "Add Customer"}
        </Button>
      </div>

      {message && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-xs text-primary">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-border bg-surface p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <Input
            required
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
          <Input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            required
            placeholder="WhatsApp Number"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
          />
          <Input
            required
            placeholder="College"
            value={form.college}
            onChange={(e) => setForm({ ...form, college: e.target.value })}
          />
          <Input
            required
            placeholder="Course"
            value={form.course}
            onChange={(e) => setForm({ ...form, course: e.target.value })}
          />
          <div className="flex items-center">
            <Button type="submit" variant="default" size="sm">
              Save Customer
            </Button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-border bg-background overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface text-muted border-b border-border">
              <tr>
                <th className="px-5 py-3 font-medium">Customer ID</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Contact</th>
                <th className="px-5 py-3 font-medium">College / Course</th>
                <th className="px-5 py-3 font-medium">Orders</th>
                <th className="px-5 py-3 font-medium">Registered</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-6 text-center text-muted">
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-surface/50">
                    <td className="px-5 py-3.5 font-mono font-medium">{c.customer_code}</td>
                    <td className="px-5 py-3.5 font-medium">{c.full_name}</td>
                    <td className="px-5 py-3.5 text-muted">
                      {c.email}
                      <br />
                      {c.whatsapp}
                    </td>
                    <td className="px-5 py-3.5 text-muted">
                      {c.college}
                      <br />
                      {c.course}
                    </td>
                    <td className="px-5 py-3.5">{c.order_count}</td>
                    <td className="px-5 py-3.5 text-muted">
                      {c.created_at.slice(0, 10)}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => viewHistory(c)}
                        className="text-accent hover:underline"
                      >
                        Order History
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrders && (
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              Order History — {selectedCustomerName}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedOrders(null)}
              className="text-xs text-muted hover:text-foreground"
            >
              Close
            </button>
          </div>
          {selectedOrders.length === 0 ? (
            <p className="text-xs text-muted">No orders yet for this customer.</p>
          ) : (
            <div className="space-y-2">
              {selectedOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-xl bg-background border border-border px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="font-mono font-medium">{ord.order_code}</span>
                  <span className="capitalize">{ord.package_id} (₹{ord.package_amount})</span>
                  <span>Payment: {ord.payment_status}</span>
                  <span>Status: {ord.order_status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
