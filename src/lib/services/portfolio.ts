import { z } from "zod";
import { getDb, withTransaction } from "@/lib/db/sqlite";
import type {
  PortfolioAchievementItem,
  PortfolioCertificationItem,
  PortfolioEducationItem,
  PortfolioExperienceItem,
  PortfolioOtherLink,
  PortfolioProjectItem,
  PortfolioRenderData,
  SkillCategory,
  TemplateSlug,
} from "@/lib/db/types";
import {
  getPrivateAssetSignedUrl,
  getPublicAssetUrl,
} from "@/lib/storage";

export const studentSubmissionPayloadSchema = z.object({
  mode: z.enum(["draft", "submit"]).default("submit"),
  personal: z.object({
    fullName: z.string().trim().max(120).default(""),
    headline: z.string().trim().max(180).default(""),
    aboutMe: z.string().trim().max(3000).default(""),
    profilePhotoKey: z.string().trim().max(300).nullable().optional(),
    city: z.string().trim().max(80).default(""),
    country: z.string().trim().max(80).default(""),
    email: z.string().trim().max(150).default(""),
    phone: z.string().trim().max(40).default(""),
  }),
  education: z
    .array(
      z.object({
        institution: z.string().trim().max(160).default(""),
        degree: z.string().trim().max(120).default(""),
        specialization: z.string().trim().max(120).default(""),
        year_or_graduation: z.string().trim().max(60).default(""),
        academic_details: z.string().trim().max(500).default(""),
      }),
    )
    .max(10)
    .default([]),
  skills: z.object({
    technical: z.array(z.string().trim().max(60)).max(30).default([]),
    languages: z.array(z.string().trim().max(60)).max(30).default([]),
    frameworks: z.array(z.string().trim().max(60)).max(30).default([]),
    tools: z.array(z.string().trim().max(60)).max(30).default([]),
    other: z.array(z.string().trim().max(60)).max(30).default([]),
  }),
  projects: z
    .array(
      z.object({
        title: z.string().trim().max(140).default(""),
        description: z.string().trim().max(1500).default(""),
        technologies: z.array(z.string().trim().max(60)).max(20).default([]),
        github_url: z.string().trim().max(300).default(""),
        live_url: z.string().trim().max(300).default(""),
        thumbnail_key: z.string().trim().max(300).nullable().optional(),
        highlights: z.array(z.string().trim().max(300)).max(10).default([]),
      }),
    )
    .max(20)
    .default([]),
  certifications: z
    .array(
      z.object({
        name: z.string().trim().max(160).default(""),
        issuing_organization: z.string().trim().max(140).default(""),
        issue_date: z.string().trim().max(50).default(""),
        credential_url: z.string().trim().max(300).default(""),
        certificate_file_key: z.string().trim().max(300).nullable().optional(),
      }),
    )
    .max(20)
    .default([]),
  experience: z
    .array(
      z.object({
        organization: z.string().trim().max(140).default(""),
        role: z.string().trim().max(140).default(""),
        start_date: z.string().trim().max(50).default(""),
        end_date: z.string().trim().max(50).default(""),
        description: z.string().trim().max(1200).default(""),
      }),
    )
    .max(20)
    .default([]),
  achievements: z
    .array(
      z.object({
        title: z.string().trim().max(160).default(""),
        description: z.string().trim().max(600).default(""),
        achievement_date: z.string().trim().max(50).default(""),
      }),
    )
    .max(20)
    .default([]),
  links: z.object({
    github: z.string().trim().max(300).default(""),
    linkedin: z.string().trim().max(300).default(""),
    instagram: z.string().trim().max(300).default(""),
    blog: z.string().trim().max(300).default(""),
    other: z
      .array(
        z.object({
          label: z.string().trim().max(60),
          url: z.string().trim().max(300),
        }),
      )
      .max(10)
      .default([]),
  }),
  resumeFileKey: z.string().trim().max(300).nullable().optional(),
  resumeFileName: z.string().trim().max(160).nullable().optional(),
  preferences: z.object({
    preferredTemplateSlug: z.string().trim().max(80).default("minimal-student"),
    themePreference: z.enum(["light", "dark", "auto"]).default("light"),
    accentPreference: z.string().trim().max(30).default("#0071e3"),
    additionalRequirements: z.string().trim().max(1000).default(""),
  }),
});

export type StudentSubmissionPayload = z.infer<typeof studentSubmissionPayloadSchema>;

export function computeCompleteness(payload: {
  fullName: string;
  headline: string;
  aboutMe: string;
  email: string;
  city: string;
  educationCount: number;
  skillsCount: number;
  projectsCount: number;
  resumeKey: string | null;
  linksCount: number;
}): { score: number; missingFields: string[] } {
  const checks: { label: string; ok: boolean; weight: number }[] = [
    { label: "Full name", ok: payload.fullName.trim().length >= 2, weight: 10 },
    { label: "Professional headline", ok: payload.headline.trim().length >= 3, weight: 10 },
    { label: "About me bio", ok: payload.aboutMe.trim().length >= 20, weight: 15 },
    { label: "Contact email", ok: payload.email.trim().length >= 4, weight: 10 },
    { label: "City", ok: payload.city.trim().length >= 2, weight: 5 },
    { label: "Education details", ok: payload.educationCount > 0, weight: 15 },
    { label: "Skills", ok: payload.skillsCount > 0, weight: 10 },
    { label: "Projects", ok: payload.projectsCount > 0, weight: 15 },
    { label: "Resume PDF", ok: Boolean(payload.resumeKey), weight: 5 },
    { label: "Professional links", ok: payload.linksCount > 0, weight: 5 },
  ];

  let score = 0;
  const missingFields: string[] = [];
  for (const c of checks) {
    if (c.ok) score += c.weight;
    else missingFields.push(c.label);
  }
  return { score, missingFields };
}

export function slugifyPortfolioName(name: string, orderCode: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const suffix = orderCode.toLowerCase().replace(/[^a-z0-9]+/g, "");
  return base ? `${base}-${suffix}` : `portfolio-${suffix}`;
}

export function getDraftSubmissionForOrder(orderId: number): StudentSubmissionPayload | null {
  const db = getDb();
  const profile = db
    .prepare("SELECT * FROM student_portfolio_profiles WHERE order_id = ?")
    .get(orderId) as Record<string, unknown> | undefined;

  if (!profile) return null;

  const profileId = profile.id as number;
  const education = db
    .prepare(
      "SELECT institution, degree, specialization, year_or_graduation, academic_details FROM portfolio_education WHERE profile_id = ? ORDER BY sort_order ASC",
    )
    .all(profileId) as PortfolioEducationItem[];

  const skillRows = db
    .prepare(
      "SELECT category, name FROM portfolio_skills WHERE profile_id = ? ORDER BY sort_order ASC",
    )
    .all(profileId) as { category: SkillCategory; name: string }[];

  const skills: StudentSubmissionPayload["skills"] = {
    technical: [],
    languages: [],
    frameworks: [],
    tools: [],
    other: [],
  };
  for (const s of skillRows) {
    skills[s.category].push(s.name);
  }

  const projectRows = db
    .prepare(
      "SELECT title, description, technologies_json, github_url, live_url, thumbnail_key, highlights_json FROM portfolio_projects WHERE profile_id = ? ORDER BY sort_order ASC",
    )
    .all(profileId) as {
    title: string;
    description: string;
    technologies_json: string;
    github_url: string;
    live_url: string;
    thumbnail_key: string | null;
    highlights_json: string;
  }[];

  const projects = projectRows.map((p) => ({
    title: p.title,
    description: p.description,
    technologies: JSON.parse(p.technologies_json || "[]") as string[],
    github_url: p.github_url,
    live_url: p.live_url,
    thumbnail_key: p.thumbnail_key,
    highlights: JSON.parse(p.highlights_json || "[]") as string[],
  }));

  const certifications = db
    .prepare(
      "SELECT name, issuing_organization, issue_date, credential_url, certificate_file_key FROM portfolio_certifications WHERE profile_id = ? ORDER BY sort_order ASC",
    )
    .all(profileId) as PortfolioCertificationItem[];

  const experience = db
    .prepare(
      "SELECT organization, role, start_date, end_date, description FROM portfolio_experience WHERE profile_id = ? ORDER BY sort_order ASC",
    )
    .all(profileId) as PortfolioExperienceItem[];

  const achievements = db
    .prepare(
      "SELECT title, description, achievement_date FROM portfolio_achievements WHERE profile_id = ? ORDER BY sort_order ASC",
    )
    .all(profileId) as PortfolioAchievementItem[];

  return {
    mode: (profile.is_draft as number) === 1 ? "draft" : "submit",
    personal: {
      fullName: String(profile.full_name || ""),
      headline: String(profile.headline || ""),
      aboutMe: String(profile.about_me || ""),
      profilePhotoKey: (profile.profile_photo_key as string | null) ?? null,
      city: String(profile.city || ""),
      country: String(profile.country || ""),
      email: String(profile.email || ""),
      phone: String(profile.phone || ""),
    },
    education,
    skills,
    projects,
    certifications,
    experience,
    achievements,
    links: {
      github: String(profile.github_url || ""),
      linkedin: String(profile.linkedin_url || ""),
      instagram: String(profile.instagram_url || ""),
      blog: String(profile.blog_url || ""),
      other: JSON.parse(String(profile.other_links_json || "[]")) as PortfolioOtherLink[],
    },
    resumeFileKey: (profile.resume_file_key as string | null) ?? null,
    resumeFileName: (profile.resume_file_name as string | null) ?? null,
    preferences: {
      preferredTemplateSlug: String(profile.preferred_template_slug || "minimal-student"),
      themePreference: (profile.theme_preference as "light" | "dark" | "auto") || "light",
      accentPreference: String(profile.accent_preference || "#0071e3"),
      additionalRequirements: String(profile.additional_requirements || ""),
    },
  };
}

export function saveStudentProfileSubmission(params: {
  orderId: number;
  customerId: number;
  payload: StudentSubmissionPayload;
  tokenId?: number;
  markOrderAsReceived?: boolean;
}): { profileId: number; completenessScore: number; missingFields: string[] } {
  const { orderId, customerId, payload, tokenId, markOrderAsReceived = true } = params;

  const cleanEducation = payload.education.filter((e) => e.institution.trim() || e.degree.trim());
  const cleanProjects = payload.projects.filter((p) => p.title.trim() || p.description.trim());
  const cleanCerts = payload.certifications.filter((c) => c.name.trim());
  const cleanExp = payload.experience.filter((e) => e.organization.trim() || e.role.trim());
  const cleanAch = payload.achievements.filter((a) => a.title.trim());

  const totalSkills =
    payload.skills.technical.filter(Boolean).length +
    payload.skills.languages.filter(Boolean).length +
    payload.skills.frameworks.filter(Boolean).length +
    payload.skills.tools.filter(Boolean).length +
    payload.skills.other.filter(Boolean).length;

  const linksCount =
    [
      payload.links.github,
      payload.links.linkedin,
      payload.links.instagram,
      payload.links.blog,
    ].filter((u) => u.trim().length > 0).length +
    payload.links.other.filter((l) => l.url.trim().length > 0).length;

  const completeness = computeCompleteness({
    fullName: payload.personal.fullName,
    headline: payload.personal.headline,
    aboutMe: payload.personal.aboutMe,
    email: payload.personal.email,
    city: payload.personal.city,
    educationCount: cleanEducation.length,
    skillsCount: totalSkills,
    projectsCount: cleanProjects.length,
    resumeKey: payload.resumeFileKey ?? null,
    linksCount,
  });

  const profileId = withTransaction((db) => {
    const existing = db
      .prepare("SELECT id FROM student_portfolio_profiles WHERE order_id = ?")
      .get(orderId) as { id: number } | undefined;

    const isDraftFlag = payload.mode === "draft" ? 1 : 0;
    const submittedAt = payload.mode === "submit" ? new Date().toISOString() : null;

    let currentProfileId: number;
    if (existing) {
      currentProfileId = existing.id;
      db.prepare(
        `UPDATE student_portfolio_profiles SET
          full_name = ?, headline = ?, about_me = ?, profile_photo_key = ?,
          city = ?, country = ?, email = ?, phone = ?,
          github_url = ?, linkedin_url = ?, instagram_url = ?, blog_url = ?, other_links_json = ?,
          resume_file_key = ?, resume_file_name = ?,
          preferred_template_slug = ?, theme_preference = ?, accent_preference = ?,
          additional_requirements = ?, is_draft = ?,
          submitted_at = COALESCE(?, submitted_at),
          updated_at = datetime('now')
         WHERE id = ?`,
      ).run(
        payload.personal.fullName,
        payload.personal.headline,
        payload.personal.aboutMe,
        payload.personal.profilePhotoKey ?? null,
        payload.personal.city,
        payload.personal.country,
        payload.personal.email,
        payload.personal.phone,
        payload.links.github,
        payload.links.linkedin,
        payload.links.instagram,
        payload.links.blog,
        JSON.stringify(payload.links.other.filter((l) => l.label.trim() && l.url.trim())),
        payload.resumeFileKey ?? null,
        payload.resumeFileName ?? null,
        payload.preferences.preferredTemplateSlug || "minimal-student",
        payload.preferences.themePreference,
        payload.preferences.accentPreference,
        payload.preferences.additionalRequirements,
        isDraftFlag,
        submittedAt,
        currentProfileId,
      );
    } else {
      const insertRes = db
        .prepare(
          `INSERT INTO student_portfolio_profiles (
            order_id, customer_id, full_name, headline, about_me, profile_photo_key,
            city, country, email, phone, github_url, linkedin_url, instagram_url, blog_url,
            other_links_json, resume_file_key, resume_file_name, preferred_template_slug,
            theme_preference, accent_preference, additional_requirements, is_draft, submitted_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          orderId,
          customerId,
          payload.personal.fullName,
          payload.personal.headline,
          payload.personal.aboutMe,
          payload.personal.profilePhotoKey ?? null,
          payload.personal.city,
          payload.personal.country,
          payload.personal.email,
          payload.personal.phone,
          payload.links.github,
          payload.links.linkedin,
          payload.links.instagram,
          payload.links.blog,
          JSON.stringify(payload.links.other.filter((l) => l.label.trim() && l.url.trim())),
          payload.resumeFileKey ?? null,
          payload.resumeFileName ?? null,
          payload.preferences.preferredTemplateSlug || "minimal-student",
          payload.preferences.themePreference,
          payload.preferences.accentPreference,
          payload.preferences.additionalRequirements,
          isDraftFlag,
          submittedAt,
        );
      currentProfileId = Number(insertRes.lastInsertRowid);
    }

    // Replace child rows inside transaction
    db.prepare("DELETE FROM portfolio_education WHERE profile_id = ?").run(currentProfileId);
    const eduStmt = db.prepare(
      "INSERT INTO portfolio_education (profile_id, institution, degree, specialization, year_or_graduation, academic_details, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    cleanEducation.forEach((e, idx) => {
      eduStmt.run(
        currentProfileId,
        e.institution,
        e.degree,
        e.specialization,
        e.year_or_graduation,
        e.academic_details,
        idx,
      );
    });

    db.prepare("DELETE FROM portfolio_skills WHERE profile_id = ?").run(currentProfileId);
    const skillStmt = db.prepare(
      "INSERT INTO portfolio_skills (profile_id, category, name, sort_order) VALUES (?, ?, ?, ?)",
    );
    let skillIdx = 0;
    for (const cat of ["technical", "languages", "frameworks", "tools", "other"] as SkillCategory[]) {
      for (const name of payload.skills[cat]) {
        if (name.trim()) {
          skillStmt.run(currentProfileId, cat, name.trim(), skillIdx++);
        }
      }
    }

    db.prepare("DELETE FROM portfolio_projects WHERE profile_id = ?").run(currentProfileId);
    const projStmt = db.prepare(
      "INSERT INTO portfolio_projects (profile_id, title, description, technologies_json, github_url, live_url, thumbnail_key, highlights_json, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    cleanProjects.forEach((p, idx) => {
      projStmt.run(
        currentProfileId,
        p.title,
        p.description,
        JSON.stringify(p.technologies.filter(Boolean)),
        p.github_url,
        p.live_url,
        p.thumbnail_key ?? null,
        JSON.stringify(p.highlights.filter(Boolean)),
        idx,
      );
    });

    db.prepare("DELETE FROM portfolio_certifications WHERE profile_id = ?").run(currentProfileId);
    const certStmt = db.prepare(
      "INSERT INTO portfolio_certifications (profile_id, name, issuing_organization, issue_date, credential_url, certificate_file_key, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    cleanCerts.forEach((c, idx) => {
      certStmt.run(
        currentProfileId,
        c.name,
        c.issuing_organization,
        c.issue_date,
        c.credential_url,
        c.certificate_file_key ?? null,
        idx,
      );
    });

    db.prepare("DELETE FROM portfolio_experience WHERE profile_id = ?").run(currentProfileId);
    const expStmt = db.prepare(
      "INSERT INTO portfolio_experience (profile_id, organization, role, start_date, end_date, description, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    cleanExp.forEach((e, idx) => {
      expStmt.run(
        currentProfileId,
        e.organization,
        e.role,
        e.start_date,
        e.end_date,
        e.description,
        idx,
      );
    });

    db.prepare("DELETE FROM portfolio_achievements WHERE profile_id = ?").run(currentProfileId);
    const achStmt = db.prepare(
      "INSERT INTO portfolio_achievements (profile_id, title, description, achievement_date, sort_order) VALUES (?, ?, ?, ?, ?)",
    );
    cleanAch.forEach((a, idx) => {
      achStmt.run(currentProfileId, a.title, a.description, a.achievement_date, idx);
    });

    // Update completeness on existing project management record if one exists
    db.prepare(
      "UPDATE portfolio_projects_management SET completeness_score = ?, missing_fields_json = ?, updated_at = datetime('now') WHERE order_id = ?",
    ).run(completeness.score, JSON.stringify(completeness.missingFields), orderId);

    if (payload.mode === "submit") {
      if (tokenId) {
        db.prepare(
          "UPDATE portfolio_submission_tokens SET used_at = datetime('now') WHERE id = ?",
        ).run(tokenId);
      }
      if (markOrderAsReceived) {
        db.prepare(
          "UPDATE orders SET order_status = 'Information Received', updated_at = datetime('now') WHERE id = ? AND order_status IN ('New Order', 'Awaiting Information')",
        ).run(orderId);
      }
    }

    return currentProfileId;
  });

  return {
    profileId,
    completenessScore: completeness.score,
    missingFields: completeness.missingFields,
  };
}

export async function buildRenderDataForOrder(
  orderId: number,
  options: { includePrivateResumeUrl?: boolean; templateSlugOverride?: TemplateSlug; slugOverride?: string } = {},
): Promise<PortfolioRenderData | null> {
  const db = getDb();
  const profile = db
    .prepare("SELECT * FROM student_portfolio_profiles WHERE order_id = ?")
    .get(orderId) as Record<string, unknown> | undefined;

  if (!profile) return null;

  const projectMgmt = db
    .prepare(
      `SELECT ppm.slug, t.slug as template_slug
       FROM portfolio_projects_management ppm
       LEFT JOIN portfolio_templates t ON t.id = ppm.template_id
       WHERE ppm.order_id = ?`,
    )
    .get(orderId) as { slug: string; template_slug: TemplateSlug | null } | undefined;

  const orderRow = db
    .prepare(
      `SELECT o.order_code, t.slug as assigned_template_slug
       FROM orders o
       LEFT JOIN portfolio_templates t ON t.id = o.assigned_template_id
       WHERE o.id = ?`,
    )
    .get(orderId) as { order_code: string; assigned_template_slug: TemplateSlug | null } | undefined;

  const profileId = profile.id as number;
  const draft = getDraftSubmissionForOrder(orderId);
  if (!draft) return null;

  const templateSlug =
    options.templateSlugOverride ||
    projectMgmt?.template_slug ||
    orderRow?.assigned_template_slug ||
    ((draft.preferences.preferredTemplateSlug as TemplateSlug) || "minimal-student");

  const slug =
    options.slugOverride ||
    projectMgmt?.slug ||
    slugifyPortfolioName(draft.personal.fullName, orderRow?.order_code || String(orderId));

  const projects: PortfolioProjectItem[] = draft.projects.map((p) => ({
    ...p,
    thumbnail_key: p.thumbnail_key ?? null,
    thumbnail_url: getPublicAssetUrl(p.thumbnail_key),
  }));

  const certifications: PortfolioCertificationItem[] = await Promise.all(
    draft.certifications.map(async (c) => ({
      ...c,
      certificate_file_key: c.certificate_file_key ?? null,
      certificate_url:
        options.includePrivateResumeUrl && c.certificate_file_key
          ? await getPrivateAssetSignedUrl(c.certificate_file_key, 900)
          : null,
    })),
  );

  const resumeUrl =
    options.includePrivateResumeUrl && draft.resumeFileKey
      ? await getPrivateAssetSignedUrl(draft.resumeFileKey, 900)
      : null;

  void profileId;
  return {
    slug,
    templateSlug,
    themePreference: draft.preferences.themePreference,
    accentPreference: draft.preferences.accentPreference,
    personal: {
      fullName: draft.personal.fullName,
      headline: draft.personal.headline,
      aboutMe: draft.personal.aboutMe,
      profilePhotoUrl: getPublicAssetUrl(draft.personal.profilePhotoKey),
      city: draft.personal.city,
      country: draft.personal.country,
      email: draft.personal.email,
      phone: options.includePrivateResumeUrl ? draft.personal.phone : "",
    },
    education: draft.education,
    skills: draft.skills,
    projects,
    certifications,
    experience: draft.experience,
    achievements: draft.achievements,
    links: draft.links,
    resumeUrl,
    resumeFileName: draft.resumeFileName ?? null,
  };
}
