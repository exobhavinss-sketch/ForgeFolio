"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, Save } from "lucide-react";

import type { StudentSubmissionPayload } from "@/lib/services/portfolio";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

interface SubmissionSummary {
  id: number;
  order_id: number;
  order_code: string;
  customer_name: string;
  full_name: string;
  headline: string;
  email: string;
  is_draft: number;
  submitted_at: string | null;
  completeness_score: number | null;
  order_status: string;
}

interface SubmissionDetail {
  profile: StudentSubmissionPayload | null;
  completeness: { score: number; missingFields: string[] } | null;
  assetUrls?: {
    profilePhotoUrl: string | null;
    resumeSignedUrl: string | null;
    certSignedUrls: (string | null)[];
  };
}

export function SubmissionsClient() {
  const [list, setList] = useState<SubmissionSummary[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [detail, setDetail] = useState<SubmissionDetail | null>(null);
  const [editProfile, setEditProfile] = useState<StudentSubmissionPayload | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadList = async () => {
    const res = await fetch("/api/admin/submissions");
    const json = (await res.json()) as { submissions?: SubmissionSummary[] };
    setList(json.submissions || []);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/submissions")
      .then((r) => r.json())
      .then((json: { submissions?: SubmissionSummary[] }) => {
        if (active) setList(json.submissions || []);
      });
    return () => {
      active = false;
    };
  }, []);

  const openDetail = async (orderId: number) => {
    setSelectedOrderId(orderId);
    setNotice(null);
    setError(null);
    const res = await fetch(`/api/admin/submissions/${orderId}`);
    const json = (await res.json()) as SubmissionDetail;
    setDetail(json);
    setEditProfile(json.profile);
  };

  const handleSave = async () => {
    if (!selectedOrderId || !editProfile) return;
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/admin/submissions/${selectedOrderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editProfile),
    });
    const json = (await res.json()) as { error?: string; completenessScore?: number };
    if (!res.ok) {
      setError(json.error || "Failed to save edits.");
      return;
    }
    setNotice(`Student profile saved (${json.completenessScore ?? 0}% complete).`);
    openDetail(selectedOrderId);
    loadList();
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
                <th className="px-5 py-3 font-medium">Submission State</th>
                <th className="px-5 py-3 font-medium">Order Status</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-muted">
                    No student submissions received yet.
                  </td>
                </tr>
              ) : (
                list.map((row) => (
                  <tr key={row.id} className="hover:bg-surface/50">
                    <td className="px-5 py-3.5 font-mono font-medium">{row.order_code}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-medium">{row.full_name || row.customer_name}</span>
                      <br />
                      <span className="text-muted">{row.email}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      {row.is_draft === 1 ? "Draft saved" : `Submitted (${row.submitted_at?.slice(0, 10)})`}
                    </td>
                    <td className="px-5 py-3.5">{row.order_status}</td>
                    <td className="px-5 py-3.5 space-x-3">
                      <button
                        type="button"
                        onClick={() => openDetail(row.order_id)}
                        className="text-accent hover:underline"
                      >
                        Inspect &amp; Edit
                      </button>
                      <Link
                        href={`/admin/projects/${row.order_id}`}
                        className="text-foreground hover:text-primary hover:underline"
                      >
                        Open Project &rsaquo;
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrderId && editProfile && (
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Student Details — {editProfile.personal.fullName}
              </h2>
              {detail?.completeness && (
                <p className="text-xs text-muted">
                  Completeness: {detail.completeness.score}%
                  {detail.completeness.missingFields.length > 0 &&
                    ` • Missing: ${detail.completeness.missingFields.join(", ")}`}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="default" size="sm" onClick={handleSave}>
                <Save className="h-3.5 w-3.5 mr-1" /> Save Corrections
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSelectedOrderId(null)}
              >
                Close
              </Button>
            </div>
          </div>

          {notice && (
            <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-2.5 text-xs text-primary">
              {notice}
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <Input
                value={editProfile.personal.fullName}
                onChange={(e) =>
                  setEditProfile({
                    ...editProfile,
                    personal: { ...editProfile.personal, fullName: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Headline</label>
              <Input
                value={editProfile.personal.headline}
                onChange={(e) =>
                  setEditProfile({
                    ...editProfile,
                    personal: { ...editProfile.personal, headline: e.target.value },
                  })
                }
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">About Me</label>
            <Textarea
              value={editProfile.personal.aboutMe}
              onChange={(e) =>
                setEditProfile({
                  ...editProfile,
                  personal: { ...editProfile.personal, aboutMe: e.target.value },
                })
              }
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs pt-2 border-t border-border">
            {detail?.assetUrls?.resumeSignedUrl && (
              <a
                href={detail.assetUrls.resumeSignedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-accent hover:underline"
              >
                <FileText className="h-3.5 w-3.5" /> View Private Resume (Signed URL)
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <span>Projects: {editProfile.projects.length}</span>
            <span>Education entries: {editProfile.education.length}</span>
            <span>Certifications: {editProfile.certifications.length}</span>
            <span>Experience entries: {editProfile.experience.length}</span>
          </div>
        </div>
      )}
    </div>
  );
}
