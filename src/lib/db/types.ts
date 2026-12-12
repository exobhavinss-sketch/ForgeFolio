export type PackageId = "starter" | "professional" | "premium";

export type PaymentStatus =
  | "Unpaid"
  | "Payment Pending"
  | "Paid"
  | "Refunded";

export type OrderStatus =
  | "New Order"
  | "Awaiting Information"
  | "Information Received"
  | "In Production"
  | "Under Review"
  | "Awaiting Customer Approval"
  | "Revision Requested"
  | "Ready for Delivery"
  | "Delivered"
  | "Cancelled";

export type ProductionStatus =
  | "draft"
  | "generated"
  | "under_review"
  | "awaiting_customer_approval"
  | "revision_requested"
  | "approved"
  | "ready_for_delivery"
  | "delivered";

export type TemplateSlug =
  | "developer-pro"
  | "minimal-student"
  | "creative-professional";

export type AssetKind =
  | "profile_photo"
  | "project_thumbnail"
  | "resume"
  | "certificate";

export type SkillCategory =
  | "technical"
  | "languages"
  | "frameworks"
  | "tools"
  | "other";

export interface PortfolioEducationItem {
  id?: number;
  institution: string;
  degree: string;
  specialization: string;
  year_or_graduation: string;
  academic_details: string;
}

export interface PortfolioSkillItem {
  id?: number;
  category: SkillCategory;
  name: string;
}

export interface PortfolioProjectItem {
  id?: number;
  title: string;
  description: string;
  technologies: string[];
  github_url: string;
  live_url: string;
  thumbnail_key: string | null;
  thumbnail_url?: string | null;
  highlights: string[];
}

export interface PortfolioCertificationItem {
  id?: number;
  name: string;
  issuing_organization: string;
  issue_date: string;
  credential_url: string;
  certificate_file_key: string | null;
  certificate_url?: string | null;
}

export interface PortfolioExperienceItem {
  id?: number;
  organization: string;
  role: string;
  start_date: string;
  end_date: string;
  description: string;
}

export interface PortfolioAchievementItem {
  id?: number;
  title: string;
  description: string;
  achievement_date: string;
}

export interface PortfolioOtherLink {
  label: string;
  url: string;
}

export interface PortfolioRenderData {
  slug: string;
  templateSlug: TemplateSlug;
  themePreference: "light" | "dark" | "auto";
  accentPreference: string;
  personal: {
    fullName: string;
    headline: string;
    aboutMe: string;
    profilePhotoUrl: string | null;
    city: string;
    country: string;
    email: string;
    phone: string;
  };
  education: PortfolioEducationItem[];
  skills: {
    technical: string[];
    languages: string[];
    frameworks: string[];
    tools: string[];
    other: string[];
  };
  projects: PortfolioProjectItem[];
  certifications: PortfolioCertificationItem[];
  experience: PortfolioExperienceItem[];
  achievements: PortfolioAchievementItem[];
  links: {
    github: string;
    linkedin: string;
    instagram: string;
    blog: string;
    other: PortfolioOtherLink[];
  };
  resumeUrl: string | null;
  resumeFileName: string | null;
}
