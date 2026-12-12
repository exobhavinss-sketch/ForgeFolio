"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";

import type { StudentSubmissionPayload } from "@/lib/services/portfolio";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

interface TemplateOption {
  slug: string;
  name: string;
  description: string;
  theme_mode: string;
}

interface StudentPortalFormProps {
  token: string;
  orderInfo: {
    orderCode: string;
    packageId: string;
    customerName: string;
    customerEmail: string;
    customerWhatsapp: string;
    customerCollege: string;
    customerCourse: string;
  };
  initialDraft: StudentSubmissionPayload | null;
  templates: TemplateOption[];
}

const STEPS = [
  "Personal Information",
  "Education",
  "Skills",
  "Projects",
  "Certifications & Experience",
  "Resume & Social Links",
  "Design Preferences",
] as const;

function parseCommaList(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export const StudentPortalForm = ({
  token,
  orderInfo,
  initialDraft,
  templates,
}: StudentPortalFormProps) => {
  const [step, setStep] = useState(0);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedComplete, setSubmittedComplete] = useState(false);

  const [form, setForm] = useState<StudentSubmissionPayload>(() => {
    if (initialDraft) return initialDraft;
    return {
      mode: "draft",
      personal: {
        fullName: orderInfo.customerName,
        headline: "",
        aboutMe: "",
        profilePhotoKey: null,
        city: "",
        country: "India",
        email: orderInfo.customerEmail,
        phone: orderInfo.customerWhatsapp,
      },
      education: [
        {
          institution: orderInfo.customerCollege,
          degree: orderInfo.customerCourse,
          specialization: "",
          year_or_graduation: "",
          academic_details: "",
        },
      ],
      skills: {
        technical: [],
        languages: [],
        frameworks: [],
        tools: [],
        other: [],
      },
      projects: [
        {
          title: "",
          description: "",
          technologies: [],
          github_url: "",
          live_url: "",
          thumbnail_key: null,
          highlights: [],
        },
      ],
      certifications: [],
      experience: [],
      achievements: [],
      links: {
        github: "",
        linkedin: "",
        instagram: "",
        blog: "",
        other: [],
      },
      resumeFileKey: null,
      resumeFileName: null,
      preferences: {
        preferredTemplateSlug: templates[0]?.slug || "minimal-student",
        themePreference: "light",
        accentPreference: "#0071e3",
        additionalRequirements: "",
      },
    };
  });

  // Text buffers for comma-separated skill inputs so editing feels natural
  const [skillText, setSkillText] = useState({
    technical: (initialDraft?.skills.technical || []).join(", "),
    languages: (initialDraft?.skills.languages || []).join(", "),
    frameworks: (initialDraft?.skills.frameworks || []).join(", "),
    tools: (initialDraft?.skills.tools || []).join(", "),
    other: (initialDraft?.skills.other || []).join(", "),
  });

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty && !submittedComplete) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, submittedComplete]);

  const markDirty = () => {
    setIsDirty(true);
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const syncSkillsIntoForm = (): StudentSubmissionPayload => ({
    ...form,
    skills: {
      technical: parseCommaList(skillText.technical),
      languages: parseCommaList(skillText.languages),
      frameworks: parseCommaList(skillText.frameworks),
      tools: parseCommaList(skillText.tools),
      other: parseCommaList(skillText.other),
    },
  });

  const validateCurrentStep = (): boolean => {
    setErrorMessage(null);
    if (step === 0) {
      if (form.personal.fullName.trim().length < 2) {
        setErrorMessage("Please enter your full name.");
        return false;
      }
      if (form.personal.headline.trim().length < 3) {
        setErrorMessage("Please enter a short professional headline.");
        return false;
      }
      if (form.personal.aboutMe.trim().length < 20) {
        setErrorMessage("Please write at least 20 characters in About Me.");
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.personal.email.trim())) {
        setErrorMessage("Please enter a valid email address.");
        return false;
      }
    }
    if (step === 1) {
      const hasValidEdu = form.education.some(
        (e) => e.institution.trim().length >= 2 && e.degree.trim().length >= 2,
      );
      if (!hasValidEdu) {
        setErrorMessage("Please enter at least one college/institution and degree.");
        return false;
      }
    }
    if (step === 2) {
      const total =
        parseCommaList(skillText.technical).length +
        parseCommaList(skillText.languages).length +
        parseCommaList(skillText.frameworks).length +
        parseCommaList(skillText.tools).length +
        parseCommaList(skillText.other).length;
      if (total === 0) {
        setErrorMessage("Please enter at least one skill in any category.");
        return false;
      }
    }
    if (step === 3) {
      const hasValidProject = form.projects.some(
        (p) => p.title.trim().length >= 2 && p.description.trim().length >= 10,
      );
      if (!hasValidProject) {
        setErrorMessage(
          "Please include at least one project with a title and description.",
        );
        return false;
      }
    }
    return true;
  };

  const handleUpload = async (
    file: File,
    assetKind: "profile_photo" | "project_thumbnail" | "resume" | "certificate",
    fieldTag: string,
    onSuccess: (res: { objectKey: string; fileName: string }) => void,
  ) => {
    setUploadingField(fieldTag);
    setErrorMessage(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("assetKind", assetKind);
      fd.append("submissionToken", token);

      const response = await fetch("/api/portal/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await response.json()) as {
        objectKey?: string;
        fileName?: string;
        error?: string;
      };
      if (!response.ok || !json.objectKey) {
        setErrorMessage(json.error || "File upload failed.");
        return;
      }
      onSuccess({
        objectKey: json.objectKey,
        fileName: json.fileName || file.name,
      });
      markDirty();
      setStatusMessage(`Uploaded ${json.fileName || file.name}`);
    } catch {
      setErrorMessage("Network error while uploading file.");
    } finally {
      setUploadingField(null);
    }
  };

  const saveToServer = async (mode: "draft" | "submit") => {
    if (mode === "submit" && !validateCurrentStep()) return;

    setSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const payload = {
        ...syncSkillsIntoForm(),
        mode,
      };
      const response = await fetch(`/api/portal/submit/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await response.json()) as {
        ok?: boolean;
        error?: string;
        completenessScore?: number;
      };
      if (!response.ok || !json.ok) {
        setErrorMessage(json.error || "Could not save your details.");
        return;
      }

      setIsDirty(false);
      if (mode === "draft") {
        setStatusMessage(
          `Progress saved (${json.completenessScore ?? 0}% complete). You can safely return using this link until it expires.`,
        );
      } else {
        setSubmittedComplete(true);
      }
    } catch {
      setErrorMessage("Network error while saving your submission.");
    } finally {
      setSaving(false);
    }
  };

  if (submittedComplete) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-border bg-surface p-8 sm:p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-semibold text-foreground">
          Details Submitted Successfully
        </h2>
        <p className="text-sm text-muted leading-relaxed">
          Thank you, <span className="font-medium text-foreground">{form.personal.fullName}</span>.
          We have received your portfolio information for order{" "}
          <span className="font-mono font-medium text-foreground">{orderInfo.orderCode}</span>.
          Our team will build your personalized portfolio and share a preview link for review.
        </p>
      </div>
    );
  }

  const progressPercent = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Order Banner & Progress */}
      <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-primary">
              Order {orderInfo.orderCode} • {orderInfo.packageId} Package
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-foreground mt-1">
              Portfolio Information Portal
            </h1>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => saveToServer("draft")}
            className="inline-flex items-center gap-1.5"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Draft"}
          </Button>
        </div>

        {/* Step Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              Step {step + 1} of {STEPS.length}:{" "}
              <strong className="text-foreground">{STEPS[step]}</strong>
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="grid grid-cols-7 gap-1.5 pt-1">
            {STEPS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(idx)}
                className={`text-[11px] py-1.5 px-2 rounded-lg text-center truncate transition-colors ${
                  idx === step
                    ? "bg-primary text-white font-medium"
                    : idx < step
                      ? "bg-primary/10 text-primary"
                      : "bg-background text-muted border border-border"
                }`}
                title={label}
              >
                {idx + 1}. {label.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-primary">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      {/* Step Panels */}
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-6">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">
              Personal Information
            </h2>
            <p className="text-xs text-muted">
              Introduce yourself clearly—this powers your hero section and bio.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">Full Name *</label>
                <Input
                  value={form.personal.fullName}
                  onChange={(e) => {
                    markDirty();
                    setForm({
                      ...form,
                      personal: { ...form.personal, fullName: e.target.value },
                    });
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Professional Headline *
                </label>
                <Input
                  placeholder="e.g., Final-Year CS Student & Full-Stack Developer"
                  value={form.personal.headline}
                  onChange={(e) => {
                    markDirty();
                    setForm({
                      ...form,
                      personal: { ...form.personal, headline: e.target.value },
                    });
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                About Me * (minimum 20 characters)
              </label>
              <Textarea
                placeholder="Share your background, technical interests, and career goals..."
                value={form.personal.aboutMe}
                onChange={(e) => {
                  markDirty();
                  setForm({
                    ...form,
                    personal: { ...form.personal, aboutMe: e.target.value },
                  });
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">Email *</label>
                <Input
                  type="email"
                  value={form.personal.email}
                  onChange={(e) => {
                    markDirty();
                    setForm({
                      ...form,
                      personal: { ...form.personal, email: e.target.value },
                    });
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Phone / WhatsApp</label>
                <Input
                  value={form.personal.phone}
                  onChange={(e) => {
                    markDirty();
                    setForm({
                      ...form,
                      personal: { ...form.personal, phone: e.target.value },
                    });
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">City</label>
                <Input
                  placeholder="e.g., Bengaluru"
                  value={form.personal.city}
                  onChange={(e) => {
                    markDirty();
                    setForm({
                      ...form,
                      personal: { ...form.personal, city: e.target.value },
                    });
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Country</label>
                <Input
                  placeholder="e.g., India"
                  value={form.personal.country}
                  onChange={(e) => {
                    markDirty();
                    setForm({
                      ...form,
                      personal: { ...form.personal, country: e.target.value },
                    });
                  }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-background p-4">
              <label className="block text-xs font-medium mb-2">
                Profile Photograph (PNG, JPEG, WEBP • Max 5 MB)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 rounded-full border border-accent px-4 py-2 text-xs text-accent cursor-pointer hover:bg-accent hover:text-white transition-colors">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === "profile_photo"
                    ? "Uploading..."
                    : form.personal.profilePhotoKey
                      ? "Replace Photo"
                      : "Upload Photo"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleUpload(f, "profile_photo", "profile_photo", ({ objectKey }) => {
                          setForm((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, profilePhotoKey: objectKey },
                          }));
                        });
                      }
                    }}
                  />
                </label>
                {form.personal.profilePhotoKey && (
                  <span className="text-xs text-muted">
                    Photo attached cleanly.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Education</h2>
                <p className="text-xs text-muted">
                  Add your college, degree, specialization, and graduation timeline.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  markDirty();
                  setForm({
                    ...form,
                    education: [
                      ...form.education,
                      {
                        institution: "",
                        degree: "",
                        specialization: "",
                        year_or_graduation: "",
                        academic_details: "",
                      },
                    ],
                  });
                }}
              >
                <Plus className="h-3.5 w-3.5 mr-1" /> Add Education
              </Button>
            </div>

            {form.education.map((edu, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-background p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted">
                    Education #{idx + 1}
                  </span>
                  {form.education.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        markDirty();
                        setForm({
                          ...form,
                          education: form.education.filter((_, i) => i !== idx),
                        });
                      }}
                      className="text-xs text-destructive hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    placeholder="College / University *"
                    value={edu.institution}
                    onChange={(e) => {
                      markDirty();
                      const next = [...form.education];
                      next[idx] = { ...edu, institution: e.target.value };
                      setForm({ ...form, education: next });
                    }}
                  />
                  <Input
                    placeholder="Degree * (e.g., B.Tech, BCA)"
                    value={edu.degree}
                    onChange={(e) => {
                      markDirty();
                      const next = [...form.education];
                      next[idx] = { ...edu, degree: e.target.value };
                      setForm({ ...form, education: next });
                    }}
                  />
                  <Input
                    placeholder="Specialization (e.g., Computer Science, AI/ML)"
                    value={edu.specialization}
                    onChange={(e) => {
                      markDirty();
                      const next = [...form.education];
                      next[idx] = { ...edu, specialization: e.target.value };
                      setForm({ ...form, education: next });
                    }}
                  />
                  <Input
                    placeholder="Current Year / Graduation Year (e.g., 2026)"
                    value={edu.year_or_graduation}
                    onChange={(e) => {
                      markDirty();
                      const next = [...form.education];
                      next[idx] = { ...edu, year_or_graduation: e.target.value };
                      setForm({ ...form, education: next });
                    }}
                  />
                </div>
                <Textarea
                  placeholder="Academic highlights, CGPA, coursework (optional)"
                  value={edu.academic_details}
                  onChange={(e) => {
                    markDirty();
                    const next = [...form.education];
                    next[idx] = { ...edu, academic_details: e.target.value };
                    setForm({ ...form, education: next });
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Skills</h2>
            <p className="text-xs text-muted">
              Enter comma-separated skills in each relevant category.
            </p>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                Programming Languages
              </label>
              <Input
                placeholder="e.g., TypeScript, Python, Java, C++"
                value={skillText.languages}
                onChange={(e) => {
                  markDirty();
                  setSkillText({ ...skillText, languages: e.target.value });
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                Frameworks &amp; Libraries
              </label>
              <Input
                placeholder="e.g., React, Next.js, Tailwind CSS, PyTorch"
                value={skillText.frameworks}
                onChange={(e) => {
                  markDirty();
                  setSkillText({ ...skillText, frameworks: e.target.value });
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                Technical Skills &amp; Core Concepts
              </label>
              <Input
                placeholder="e.g., Full-Stack Development, REST APIs, Machine Learning, SQL"
                value={skillText.technical}
                onChange={(e) => {
                  markDirty();
                  setSkillText({ ...skillText, technical: e.target.value });
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                Tools &amp; Platforms
              </label>
              <Input
                placeholder="e.g., Git, Docker, PostgreSQL, Vercel, Figma"
                value={skillText.tools}
                onChange={(e) => {
                  markDirty();
                  setSkillText({ ...skillText, tools: e.target.value });
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                Other Relevant Skills
              </label>
              <Input
                placeholder="e.g., Technical Writing, UI Prototyping, Public Speaking"
                value={skillText.other}
                onChange={(e) => {
                  markDirty();
                  setSkillText({ ...skillText, other: e.target.value });
                }}
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Projects</h2>
                <p className="text-xs text-muted">
                  Showcase your strongest academic, personal, or hackathon projects.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  markDirty();
                  setForm({
                    ...form,
                    projects: [
                      ...form.projects,
                      {
                        title: "",
                        description: "",
                        technologies: [],
                        github_url: "",
                        live_url: "",
                        thumbnail_key: null,
                        highlights: [],
                      },
                    ],
                  });
                }}
              >
                <Plus className="h-3.5 w-3.5 mr-1" /> Add Project
              </Button>
            </div>

            {form.projects.map((proj, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-background p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted">
                    Project #{idx + 1}
                  </span>
                  {form.projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        markDirty();
                        setForm({
                          ...form,
                          projects: form.projects.filter((_, i) => i !== idx),
                        });
                      }}
                      className="text-xs text-destructive hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  )}
                </div>

                <Input
                  placeholder="Project Title *"
                  value={proj.title}
                  onChange={(e) => {
                    markDirty();
                    const next = [...form.projects];
                    next[idx] = { ...proj, title: e.target.value };
                    setForm({ ...form, projects: next });
                  }}
                />

                <Textarea
                  placeholder="Project description, problem solved, and your contribution *"
                  value={proj.description}
                  onChange={(e) => {
                    markDirty();
                    const next = [...form.projects];
                    next[idx] = { ...proj, description: e.target.value };
                    setForm({ ...form, projects: next });
                  }}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    placeholder="Technologies (comma-separated, e.g., Next.js, Python)"
                    value={proj.technologies.join(", ")}
                    onChange={(e) => {
                      markDirty();
                      const next = [...form.projects];
                      next[idx] = {
                        ...proj,
                        technologies: parseCommaList(e.target.value),
                      };
                      setForm({ ...form, projects: next });
                    }}
                  />
                  <Input
                    placeholder="Highlights (comma-separated, optional)"
                    value={proj.highlights.join(", ")}
                    onChange={(e) => {
                      markDirty();
                      const next = [...form.projects];
                      next[idx] = {
                        ...proj,
                        highlights: parseCommaList(e.target.value),
                      };
                      setForm({ ...form, projects: next });
                    }}
                  />
                  <Input
                    placeholder="GitHub URL"
                    value={proj.github_url}
                    onChange={(e) => {
                      markDirty();
                      const next = [...form.projects];
                      next[idx] = { ...proj, github_url: e.target.value };
                      setForm({ ...form, projects: next });
                    }}
                  />
                  <Input
                    placeholder="Live Demo URL"
                    value={proj.live_url}
                    onChange={(e) => {
                      markDirty();
                      const next = [...form.projects];
                      next[idx] = { ...proj, live_url: e.target.value };
                      setForm({ ...form, projects: next });
                    }}
                  />
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <label className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-foreground cursor-pointer hover:border-primary">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === `proj_thumb_${idx}`
                      ? "Uploading..."
                      : proj.thumbnail_key
                        ? "Replace Thumbnail"
                        : "Upload Project Thumbnail"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleUpload(
                            f,
                            "project_thumbnail",
                            `proj_thumb_${idx}`,
                            ({ objectKey }) => {
                              setForm((prev) => {
                                const next = [...prev.projects];
                                next[idx] = { ...next[idx], thumbnail_key: objectKey };
                                return { ...prev, projects: next };
                              });
                            },
                          );
                        }
                      }}
                    />
                  </label>
                  {proj.thumbnail_key && (
                    <span className="text-xs text-muted">Thumbnail attached.</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-8">
            {/* Certifications */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    Certifications
                  </h2>
                  <p className="text-xs text-muted">Optional verified courses or badges.</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    markDirty();
                    setForm({
                      ...form,
                      certifications: [
                        ...form.certifications,
                        {
                          name: "",
                          issuing_organization: "",
                          issue_date: "",
                          credential_url: "",
                          certificate_file_key: null,
                        },
                      ],
                    });
                  }}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Certificate
                </Button>
              </div>

              {form.certifications.map((cert, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border bg-background p-4 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-muted">
                      Certificate #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        markDirty();
                        setForm({
                          ...form,
                          certifications: form.certifications.filter((_, i) => i !== idx),
                        });
                      }}
                      className="text-xs text-destructive hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      placeholder="Certificate Name"
                      value={cert.name}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.certifications];
                        next[idx] = { ...cert, name: e.target.value };
                        setForm({ ...form, certifications: next });
                      }}
                    />
                    <Input
                      placeholder="Issuing Organization"
                      value={cert.issuing_organization}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.certifications];
                        next[idx] = { ...cert, issuing_organization: e.target.value };
                        setForm({ ...form, certifications: next });
                      }}
                    />
                    <Input
                      placeholder="Issue Date (e.g., May 2026)"
                      value={cert.issue_date}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.certifications];
                        next[idx] = { ...cert, issue_date: e.target.value };
                        setForm({ ...form, certifications: next });
                      }}
                    />
                    <Input
                      placeholder="Credential URL (optional)"
                      value={cert.credential_url}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.certifications];
                        next[idx] = { ...cert, credential_url: e.target.value };
                        setForm({ ...form, certifications: next });
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-foreground cursor-pointer hover:border-primary">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingField === `cert_${idx}`
                        ? "Uploading..."
                        : cert.certificate_file_key
                          ? "Replace File"
                          : "Upload Certificate (PDF/Image)"}
                      <input
                        type="file"
                        accept="application/pdf,image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleUpload(f, "certificate", `cert_${idx}`, ({ objectKey }) => {
                              setForm((prev) => {
                                const next = [...prev.certifications];
                                next[idx] = { ...next[idx], certificate_file_key: objectKey };
                                return { ...prev, certifications: next };
                              });
                            });
                          }
                        }}
                      />
                    </label>
                    {cert.certificate_file_key && (
                      <span className="text-xs text-muted">Private document attached.</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Experience */}
            <div className="space-y-3 border-t border-border pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Experience</h2>
                  <p className="text-xs text-muted">Internships, research, or freelance roles.</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    markDirty();
                    setForm({
                      ...form,
                      experience: [
                        ...form.experience,
                        {
                          organization: "",
                          role: "",
                          start_date: "",
                          end_date: "",
                          description: "",
                        },
                      ],
                    });
                  }}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Experience
                </Button>
              </div>

              {form.experience.map((exp, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border bg-background p-4 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-muted">
                      Experience #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        markDirty();
                        setForm({
                          ...form,
                          experience: form.experience.filter((_, i) => i !== idx),
                        });
                      }}
                      className="text-xs text-destructive hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      placeholder="Organization"
                      value={exp.organization}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.experience];
                        next[idx] = { ...exp, organization: e.target.value };
                        setForm({ ...form, experience: next });
                      }}
                    />
                    <Input
                      placeholder="Role / Title"
                      value={exp.role}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.experience];
                        next[idx] = { ...exp, role: e.target.value };
                        setForm({ ...form, experience: next });
                      }}
                    />
                    <Input
                      placeholder="Start Date"
                      value={exp.start_date}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.experience];
                        next[idx] = { ...exp, start_date: e.target.value };
                        setForm({ ...form, experience: next });
                      }}
                    />
                    <Input
                      placeholder="End Date (or Present)"
                      value={exp.end_date}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.experience];
                        next[idx] = { ...exp, end_date: e.target.value };
                        setForm({ ...form, experience: next });
                      }}
                    />
                  </div>
                  <Textarea
                    placeholder="Key responsibilities and outcomes"
                    value={exp.description}
                    onChange={(e) => {
                      markDirty();
                      const next = [...form.experience];
                      next[idx] = { ...exp, description: e.target.value };
                      setForm({ ...form, experience: next });
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Achievements */}
            <div className="space-y-3 border-t border-border pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Achievements</h2>
                  <p className="text-xs text-muted">Hackathons, scholarships, or awards.</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    markDirty();
                    setForm({
                      ...form,
                      achievements: [
                        ...form.achievements,
                        { title: "", description: "", achievement_date: "" },
                      ],
                    });
                  }}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Achievement
                </Button>
              </div>

              {form.achievements.map((ach, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border bg-background p-4 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-muted">
                      Achievement #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        markDirty();
                        setForm({
                          ...form,
                          achievements: form.achievements.filter((_, i) => i !== idx),
                        });
                      }}
                      className="text-xs text-destructive hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      placeholder="Achievement Title"
                      value={ach.title}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.achievements];
                        next[idx] = { ...ach, title: e.target.value };
                        setForm({ ...form, achievements: next });
                      }}
                    />
                    <Input
                      placeholder="Date (e.g., Oct 2026)"
                      value={ach.achievement_date}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.achievements];
                        next[idx] = { ...ach, achievement_date: e.target.value };
                        setForm({ ...form, achievements: next });
                      }}
                    />
                  </div>
                  <Textarea
                    placeholder="Short description"
                    value={ach.description}
                    onChange={(e) => {
                      markDirty();
                      const next = [...form.achievements];
                      next[idx] = { ...ach, description: e.target.value };
                      setForm({ ...form, achievements: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-foreground">
              Resume &amp; Professional Links
            </h2>

            <div className="rounded-xl border border-border bg-background p-5 space-y-2">
              <label className="block text-xs font-medium text-foreground">
                Upload Resume (PDF only • Max 10 MB • Stored privately)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs text-white cursor-pointer hover:bg-primary-hover transition-colors">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === "resume"
                    ? "Uploading..."
                    : form.resumeFileKey
                      ? "Replace Resume PDF"
                      : "Upload Resume PDF"}
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleUpload(f, "resume", "resume", ({ objectKey, fileName }) => {
                          setForm((prev) => ({
                            ...prev,
                            resumeFileKey: objectKey,
                            resumeFileName: fileName,
                          }));
                        });
                      }
                    }}
                  />
                </label>
                {form.resumeFileName && (
                  <span className="text-xs text-muted">
                    Attached: <strong className="text-foreground">{form.resumeFileName}</strong>
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">GitHub URL</label>
                <Input
                  placeholder="https://github.com/username"
                  value={form.links.github}
                  onChange={(e) => {
                    markDirty();
                    setForm({ ...form, links: { ...form.links, github: e.target.value } });
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">LinkedIn URL</label>
                <Input
                  placeholder="https://linkedin.com/in/username"
                  value={form.links.linkedin}
                  onChange={(e) => {
                    markDirty();
                    setForm({ ...form, links: { ...form.links, linkedin: e.target.value } });
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Instagram URL</label>
                <Input
                  placeholder="https://instagram.com/username"
                  value={form.links.instagram}
                  onChange={(e) => {
                    markDirty();
                    setForm({ ...form, links: { ...form.links, instagram: e.target.value } });
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Personal Blog / Website</label>
                <Input
                  placeholder="https://blog.example.com"
                  value={form.links.blog}
                  onChange={(e) => {
                    markDirty();
                    setForm({ ...form, links: { ...form.links, blog: e.target.value } });
                  }}
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">Other Relevant Links</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    markDirty();
                    setForm({
                      ...form,
                      links: {
                        ...form.links,
                        other: [...form.links.other, { label: "", url: "" }],
                      },
                    });
                  }}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Link
                </Button>
              </div>
              {form.links.other.map((link, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
                  <div className="sm:col-span-2">
                    <Input
                      placeholder="Label (e.g., LeetCode)"
                      value={link.label}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.links.other];
                        next[idx] = { ...link, label: e.target.value };
                        setForm({ ...form, links: { ...form.links, other: next } });
                      }}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      placeholder="https://..."
                      value={link.url}
                      onChange={(e) => {
                        markDirty();
                        const next = [...form.links.other];
                        next[idx] = { ...link, url: e.target.value };
                        setForm({ ...form, links: { ...form.links, other: next } });
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      markDirty();
                      setForm({
                        ...form,
                        links: {
                          ...form.links,
                          other: form.links.other.filter((_, i) => i !== idx),
                        },
                      });
                    }}
                    className="text-xs text-destructive hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-foreground">
              Design Preferences
            </h2>
            <p className="text-xs text-muted">
              Choose your preferred starting template and style direction.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {templates.map((tpl) => {
                const selected = form.preferences.preferredTemplateSlug === tpl.slug;
                return (
                  <button
                    key={tpl.slug}
                    type="button"
                    onClick={() => {
                      markDirty();
                      setForm({
                        ...form,
                        preferences: {
                          ...form.preferences,
                          preferredTemplateSlug: tpl.slug,
                        },
                      });
                    }}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border bg-background hover:border-primary/40"
                    }`}
                  >
                    <p className="text-xs uppercase tracking-wider text-primary font-medium">
                      {tpl.theme_mode}
                    </p>
                    <p className="text-base font-semibold text-foreground mt-1">
                      {tpl.name}
                    </p>
                    <p className="text-xs text-muted mt-1.5 leading-relaxed">
                      {tpl.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Theme Preference
                </label>
                <div className="flex gap-2">
                  {(["light", "dark", "auto"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        markDirty();
                        setForm({
                          ...form,
                          preferences: { ...form.preferences, themePreference: t },
                        });
                      }}
                      className={`px-4 py-2 rounded-full text-xs capitalize border ${
                        form.preferences.themePreference === t
                          ? "bg-primary text-white border-primary"
                          : "bg-background text-foreground border-border"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Accent Color Preference
                </label>
                <Input
                  placeholder="e.g., #0071e3 or Emerald"
                  value={form.preferences.accentPreference}
                  onChange={(e) => {
                    markDirty();
                    setForm({
                      ...form,
                      preferences: {
                        ...form.preferences,
                        accentPreference: e.target.value,
                      },
                    });
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                Additional Requirements / Notes for Designer
              </label>
              <Textarea
                placeholder="Any specific sections, ordering, or design notes..."
                value={form.preferences.additionalRequirements}
                onChange={(e) => {
                  markDirty();
                  setForm({
                    ...form,
                    preferences: {
                      ...form.preferences,
                      additionalRequirements: e.target.value,
                    },
                  });
                }}
              />
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
          <Button
            type="button"
            variant="outline"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </Button>

          <div className="flex items-center gap-3">
            {step < STEPS.length - 1 ? (
              <Button
                type="button"
                variant="default"
                onClick={() => {
                  if (validateCurrentStep()) {
                    setStep((s) => Math.min(STEPS.length - 1, s + 1));
                  }
                }}
                className="inline-flex items-center gap-1"
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="button"
                variant="default"
                disabled={saving}
                onClick={() => saveToServer("submit")}
              >
                {saving ? "Submitting..." : "Submit Final Details"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
