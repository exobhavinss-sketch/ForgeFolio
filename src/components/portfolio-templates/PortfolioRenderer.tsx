import type { PortfolioRenderData } from "@/lib/db/types";
import { DeveloperProTemplate } from "@/components/portfolio-templates/DeveloperProTemplate";
import { MinimalStudentTemplate } from "@/components/portfolio-templates/MinimalStudentTemplate";
import { CreativeProfessionalTemplate } from "@/components/portfolio-templates/CreativeProfessionalTemplate";

export function PortfolioRenderer({ data }: { data: PortfolioRenderData }) {
  switch (data.templateSlug) {
    case "developer-pro":
      return <DeveloperProTemplate data={data} />;
    case "creative-professional":
      return <CreativeProfessionalTemplate data={data} />;
    case "minimal-student":
    default:
      return <MinimalStudentTemplate data={data} />;
  }
}
