"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

import type { PortfolioRenderData } from "@/lib/db/types";
import { PortfolioRenderer } from "@/components/portfolio-templates/PortfolioRenderer";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";

interface CustomerReviewClientProps {
  token: string;
  orderCode: string;
  customerName: string;
  revisionsRemaining: number;
  renderData: PortfolioRenderData;
}

export function CustomerReviewClient({
  token,
  orderCode,
  customerName,
  revisionsRemaining: initialRemaining,
  renderData,
}: CustomerReviewClientProps) {
  const [decision, setDecision] = useState<"approved" | "revision_requested">("approved");
  const [comments, setComments] = useState("");
  const [remaining, setRemaining] = useState(initialRemaining);
  const [submitting, setSubmitting] = useState(false);
  const [submittedDecision, setSubmittedDecision] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/portal/review/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, comments }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        revisionsRemaining?: number;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Unable to submit feedback.");
        return;
      }
      if (typeof json.revisionsRemaining === "number") {
        setRemaining(json.revisionsRemaining);
      }
      setSubmittedDecision(decision);
    } catch {
      setError("Network error while submitting feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Review Toolbar */}
      <div className="border-b border-border bg-surface px-6 py-6">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-primary">
                Portfolio Preview Review • {orderCode}
              </p>
              <h1 className="text-xl sm:text-2xl font-semibold text-foreground">
                Hi {customerName}, review your portfolio draft
              </h1>
            </div>
            <span className="px-3 py-1 rounded-full text-xs bg-background border border-border">
              Revisions remaining: <strong>{remaining}</strong>
            </span>
          </div>

          {submittedDecision ? (
            <div className="rounded-xl border border-primary/30 bg-background p-4 flex items-center gap-3 text-sm">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
              <span>
                {submittedDecision === "approved"
                  ? "Thank you! Your approval has been recorded. Our team will complete final publication and share your live URL."
                  : "Your revision request has been sent to our design team."}
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              {error && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-xs text-destructive">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDecision("approved")}
                  className={`px-4 py-2 rounded-full text-xs border ${
                    decision === "approved"
                      ? "bg-primary text-white border-primary"
                      : "bg-background text-foreground border-border"
                  }`}
                >
                  Approve Design
                </button>
                <button
                  type="button"
                  disabled={remaining <= 0}
                  onClick={() => setDecision("revision_requested")}
                  className={`px-4 py-2 rounded-full text-xs border ${
                    decision === "revision_requested"
                      ? "bg-primary text-white border-primary"
                      : "bg-background text-foreground border-border"
                  } disabled:opacity-40`}
                >
                  Request Revision ({remaining} left)
                </button>
              </div>

              <Textarea
                placeholder={
                  decision === "approved"
                    ? "Optional final note for our team..."
                    : "Describe the exact text, project, or layout revisions you need..."
                }
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />

              <Button type="submit" variant="default" size="sm" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* Live Portfolio Preview */}
      <PortfolioRenderer data={renderData} />
    </div>
  );
}
