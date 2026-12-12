"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, RefreshCw } from "lucide-react";

import type { PortfolioRenderData } from "@/lib/db/types";
import type { StudentSubmissionPayload } from "@/lib/services/portfolio";
import { PortfolioRenderer } from "@/components/portfolio-templates/PortfolioRenderer";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";

interface WorkbenchState {
  order: {
    id: number;
    order_code: string;
    package_id: string;
    payment_status: string;
    order_status: string;
    customer_name: string;
    customer_email: string;
    max_revisions: number;
    revisions_used: number;
  };
  project: {
    id: number;
    slug: string;
    template_id: number | null;
    template_slug: string | null;
    template_name: string | null;
    production_status: string;
    completeness_score: number;
    missing_fields_json: string;
    admin_notes: string;
  } | null;
  profile: StudentSubmissionPayload | null;
  completeness: { score: number; missingFields: string[] } | null;
  templates: {
    id: number;
    slug: string;
    name: string;
    theme_mode: string;
    is_available: number;
  }[];
  feedback: {
    id: number;
    decision: string;
    comments: string;
    created_at: string;
  }[];
  reviewTokens: {
    id: number;
    token_prefix: string;
    expires_at: string;
    revoked_at: string | null;
  }[];
  renderData: PortfolioRenderData | null;
}

export function ProjectWorkbenchClient({ orderId }: { orderId: number }) {
  const [state, setState] = useState<WorkbenchState | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | "">("");
  const [adminNotes, setAdminNotes] = useState("");
  const [reviewLink, setReviewLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const applyLoadedState = useCallback((json: WorkbenchState) => {
    setState(json);
    if (json.project?.template_id) {
      setSelectedTemplateId(json.project.template_id);
    } else if (json.templates.length > 0) {
      const preferred = json.templates.find(
        (t) => t.slug === json.profile?.preferences.preferredTemplateSlug,
      );
      setSelectedTemplateId(preferred?.id ?? json.templates[0].id);
    }
    if (json.project?.admin_notes) {
      setAdminNotes(json.project.admin_notes);
    }
  }, []);

  const loadState = useCallback(async () => {
    const res = await fetch(`/api/admin/projects/${orderId}`);
    if (!res.ok) {
      setError("Unable to load project workbench.");
      return;
    }
    const json = (await res.json()) as WorkbenchState;
    applyLoadedState(json);
  }, [orderId, applyLoadedState]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/projects/${orderId}`)
      .then(async (res) => {
        if (!res.ok) {
          if (active) setError("Unable to load project workbench.");
          return;
        }
        const json = (await res.json()) as WorkbenchState;
        if (active) applyLoadedState(json);
      });
    return () => {
      active = false;
    };
  }, [orderId, applyLoadedState]);

  const runAction = async (payload: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/projects/${orderId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        error?: string;
        slug?: string;
        reviewPath?: string;
      };
      if (!res.ok) {
        setError(json.error || "Action failed.");
        return;
      }
      if (json.reviewPath) {
        setReviewLink(`${window.location.origin}${json.reviewPath}`);
        setCopied(false);
      }
      setNotice("Project updated successfully.");
      await loadState();
    } finally {
      setBusy(false);
    }
  };

  if (!state) {
    return <p className="text-sm text-muted">Loading workbench...</p>;
  }

  return (
    <div className="space-y-6">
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

      {/* Top Metadata & Completeness */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1">
          <p className="text-xs text-muted">Order &amp; Customer</p>
          <p className="font-mono text-sm font-semibold">{state.order.order_code}</p>
          <p className="text-sm font-medium">{state.order.customer_name}</p>
          <p className="text-xs text-muted">
            Payment: {state.order.payment_status} • Revisions: {state.order.revisions_used}/
            {state.order.max_revisions}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1">
          <p className="text-xs text-muted">Content Completeness</p>
          <p className="text-2xl font-semibold">
            {state.completeness ? `${state.completeness.score}%` : "No Submission"}
          </p>
          <p className="text-xs text-muted">
            {state.completeness && state.completeness.missingFields.length > 0
              ? `Missing: ${state.completeness.missingFields.join(", ")}`
              : state.profile
                ? "All core fields provided"
                : "Generate a submission link from Orders"}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 space-y-1">
          <p className="text-xs text-muted">Production Status</p>
          <p className="text-lg font-semibold capitalize">
            {state.project?.production_status.replace(/_/g, " ") || "Not Generated"}
          </p>
          <p className="text-xs text-muted">
            Order Status: {state.order.order_status}
          </p>
          {state.project?.slug && (
            <Link
              href={`/portfolio/${state.project.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1 text-xs text-accent hover:underline pt-1"
            >
              /portfolio/{state.project.slug} <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border border-border bg-surface p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium mb-1.5">
              Portfolio Template
            </label>
            <select
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
            >
              {state.templates
                .filter((t) => t.is_available === 1)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.theme_mode})
                  </option>
                ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={busy || !state.profile}
              onClick={() =>
                runAction({
                  action: "generate",
                  templateId: Number(selectedTemplateId) || undefined,
                })
              }
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              {state.project ? "Regenerate Preview" : "Generate Portfolio"}
            </Button>

            {state.project && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() =>
                  runAction({
                    action: "change_template",
                    templateId: Number(selectedTemplateId),
                  })
                }
              >
                Apply Template
              </Button>
            )}

            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/submissions">Edit Student Info</Link>
            </Button>
          </div>
        </div>

        {state.project && (
          <>
            <div>
              <label className="block text-xs font-medium mb-1.5">
                Admin Review / Revision Notes
              </label>
              <Textarea
                placeholder="Notes for internal tracking or revision instructions..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-border">
              <Button
                type="button"
                variant="default"
                size="sm"
                disabled={busy}
                onClick={() =>
                  runAction({ action: "approve", adminNotes })
                }
              >
                Approve Portfolio
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy || adminNotes.trim().length < 2}
                onClick={() =>
                  runAction({ action: "request_revision", adminNotes })
                }
              >
                Request Revision
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={
                  busy ||
                  !["approved", "ready_for_delivery"].includes(
                    state.project.production_status,
                  )
                }
                onClick={() => runAction({ action: "mark_ready_for_delivery" })}
              >
                Mark Ready for Delivery
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => runAction({ action: "create_review_token" })}
              >
                Generate Customer Review Link
              </Button>
            </div>
          </>
        )}

        {reviewLink && (
          <div className="rounded-xl border border-primary/30 bg-background p-4 space-y-2">
            <p className="text-xs font-semibold text-primary">
              Customer Review Portal Link:
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="text-xs bg-surface px-3 py-1.5 rounded-lg border border-border break-all flex-1">
                {reviewLink}
              </code>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={async () => {
                  await navigator.clipboard.writeText(reviewLink);
                  setCopied(true);
                }}
              >
                {copied ? <Check className="h-3.5 w-3.5 mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Review Tokens & Feedback History */}
      {(state.reviewTokens.length > 0 || state.feedback.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h2 className="text-sm font-semibold">Review Tokens</h2>
            {state.reviewTokens.map((tok) => (
              <div
                key={tok.id}
                className="rounded-xl bg-background border border-border px-3.5 py-2.5 flex items-center justify-between text-xs"
              >
                <span className="font-mono">{tok.token_prefix}…</span>
                <span className="text-muted">Exp: {tok.expires_at.slice(0, 10)}</span>
                {tok.revoked_at ? (
                  <span className="text-muted">Revoked</span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      runAction({ action: "revoke_review_token", tokenId: tok.id })
                    }
                    className="text-destructive hover:underline"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h2 className="text-sm font-semibold">Customer Feedback</h2>
            {state.feedback.length === 0 ? (
              <p className="text-xs text-muted">No customer feedback submitted yet.</p>
            ) : (
              state.feedback.map((fb) => (
                <div
                  key={fb.id}
                  className="rounded-xl bg-background border border-border px-3.5 py-2.5 space-y-1 text-xs"
                >
                  <div className="flex justify-between">
                    <span className="font-semibold capitalize">
                      {fb.decision.replace(/_/g, " ")}
                    </span>
                    <span className="text-muted">{fb.created_at.slice(0, 10)}</span>
                  </div>
                  {fb.comments && <p className="text-muted">{fb.comments}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Embedded Live Preview */}
      {state.renderData && (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="bg-surface border-b border-border px-5 py-3 flex items-center justify-between">
            <span className="text-xs font-semibold">
              Live Generated Portfolio Preview ({state.renderData.templateSlug})
            </span>
            {state.project?.slug && (
              <Link
                href={`/portfolio/${state.project.slug}`}
                target="_blank"
                className="text-xs text-accent hover:underline inline-flex items-center gap-1"
              >
                Open Fullscreen <ExternalLink className="h-3 w-3" />
              </Link>
            )}
          </div>
          <div className="max-h-[760px] overflow-auto">
            <PortfolioRenderer data={state.renderData} />
          </div>
        </div>
      )}
    </div>
  );
}
