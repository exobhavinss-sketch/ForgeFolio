"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

interface EnquiryRow {
  id: number;
  full_name: string;
  email: string;
  whatsapp: string;
  college: string;
  course: string;
  year_of_study: string;
  package_id: "starter" | "professional" | "premium";
  design_style: string;
  additional_requirements: string | null;
  status: "new" | "contacted" | "converted" | "archived";
  created_at: string;
}

export function EnquiriesClient() {
  const router = useRouter();
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadEnquiries = async () => {
    const res = await fetch("/api/admin/enquiries");
    const json = (await res.json()) as { enquiries?: EnquiryRow[] };
    setEnquiries(json.enquiries || []);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/enquiries")
      .then((r) => r.json())
      .then((json: { enquiries?: EnquiryRow[] }) => {
        if (active) {
          setEnquiries(json.enquiries || []);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const updateStatus = async (id: number, status: EnquiryRow["status"]) => {
    setError(null);
    setFeedback(null);
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) {
      setError("Failed to update enquiry status.");
      return;
    }
    setFeedback("Enquiry status updated.");
    loadEnquiries();
  };

  const convertToOrder = async (enquiryId: number) => {
    setError(null);
    setFeedback(null);
    const res = await fetch("/api/admin/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enquiryId }),
    });
    const json = (await res.json()) as {
      orderCode?: string;
      customerCode?: string;
      error?: string;
    };
    if (!res.ok) {
      setError(json.error || "Failed to convert enquiry.");
      return;
    }
    setFeedback(
      `Created customer ${json.customerCode} and unpaid order ${json.orderCode}. Go to Orders to mark Paid once payment is confirmed.`,
    );
    loadEnquiries();
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-xs text-primary">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted">Loading enquiries...</p>
      ) : enquiries.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
          No enquiries submitted yet. Submissions from /contact appear here automatically.
        </div>
      ) : (
        <div className="space-y-3">
          {enquiries.map((enq) => (
            <div
              key={enq.id}
              className="rounded-2xl border border-border bg-surface p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-base text-foreground">
                    {enq.full_name}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-background border border-border capitalize">
                    {enq.package_id}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-primary/10 text-primary capitalize">
                    {enq.status}
                  </span>
                </div>
                <p className="text-xs text-muted">
                  {enq.email} • {enq.whatsapp} • {enq.college} ({enq.course}, {enq.year_of_study})
                </p>
                <p className="text-xs text-foreground/80">
                  Style: {enq.design_style}
                  {enq.additional_requirements ? ` — ${enq.additional_requirements}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {enq.status !== "converted" && (
                  <>
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={() => convertToOrder(enq.id)}
                    >
                      Convert to Order
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatus(enq.id, "contacted")}
                    >
                      Mark Contacted
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => updateStatus(enq.id, "archived")}
                    >
                      Archive
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
