import type { PortfolioRenderData, TemplateSlug } from "@/lib/db/types";

export function getTemplatePreviewSampleData(slug: TemplateSlug): PortfolioRenderData {
  return {
    slug: `preview-${slug}`,
    templateSlug: slug,
    themePreference: slug === "developer-pro" ? "dark" : "light",
    accentPreference: "#0071e3",
    personal: {
      fullName: "Aarav Sharma",
      headline:
        slug === "creative-professional"
          ? "Product Designer & Creative Technologist"
          : slug === "developer-pro"
            ? "Full-Stack Developer & Systems Builder"
            : "B.Tech Computer Science Student & AI Researcher",
      aboutMe:
        "Previewing the live reusable template structure. Generated student portfolios strictly render the verified details submitted by each student.",
      profilePhotoUrl: "/placeholder-photo.svg",
      city: "Bengaluru",
      country: "India",
      email: "aarav@example.com",
      phone: "",
    },
    education: [
      {
        institution: "National Institute of Technology",
        degree: "B.Tech",
        specialization: "Computer Science & Engineering",
        year_or_graduation: "2026",
        academic_details: "CGPA 9.1 / 10 • Dean's Merit List",
      },
    ],
    skills: {
      languages: ["TypeScript", "Python", "SQL"],
      frameworks: ["Next.js", "React", "Tailwind CSS"],
      technical: ["System Design", "REST APIs", "UI Engineering"],
      tools: ["Git", "PostgreSQL", "Docker"],
      other: [],
    },
    projects: [
      {
        title: "TaskFlow Workspace",
        description:
          "Collaborative project planner built with Next.js App Router, optimistic state sync, and keyboard-first navigation.",
        technologies: ["Next.js", "TypeScript", "PostgreSQL"],
        github_url: "https://github.com/folioforge",
        live_url: "https://folioforge.in",
        thumbnail_key: null,
        thumbnail_url: null,
        highlights: ["Sub-100ms route transitions", "WCAG AA accessible"],
      },
      {
        title: "PulseML Benchmarks",
        description:
          "Lightweight evaluation harness comparing inference latency across quantized transformer checkpoints.",
        technologies: ["Python", "PyTorch", "FastAPI"],
        github_url: "https://github.com/folioforge",
        live_url: "",
        thumbnail_key: null,
        thumbnail_url: null,
        highlights: ["38% memory reduction in benchmark runs"],
      },
    ],
    certifications: [
      {
        name: "AWS Certified Cloud Practitioner",
        issuing_organization: "Amazon Web Services",
        issue_date: "2026",
        credential_url: "https://aws.amazon.com/certification/",
        certificate_file_key: null,
      },
    ],
    experience: [
      {
        organization: "Acme Cloud Labs",
        role: "Software Engineering Intern",
        start_date: "May 2026",
        end_date: "Aug 2026",
        description:
          "Built internal observability dashboards and automated deployment health checks.",
      },
    ],
    achievements: [
      {
        title: "National Smart India Hackathon Finalist",
        description: "Selected among top 5 teams nationwide in the developer tools track.",
        achievement_date: "2026",
      },
    ],
    links: {
      github: "https://github.com/folioforge",
      linkedin: "https://linkedin.com",
      instagram: "",
      blog: "https://folioforge.in",
      other: [],
    },
    resumeUrl: null,
    resumeFileName: null,
  };
}
