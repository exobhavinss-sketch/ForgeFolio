import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";

import { ctaData, demoData } from "@/lib/config";
import { Button } from "@/components/ui/Button";

interface DemoDetailProps {
  demoId: keyof typeof demoData;
}

export const DemoDetail = ({ demoId }: DemoDetailProps) => {
  const data = demoData[demoId];

  return (
    <section className="bg-background text-foreground py-20 lg:py-24">
      <div className="ff-container">
        <div className="mb-8">
          <Link
            href="/examples"
            className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            All Portfolio Examples
          </Link>
        </div>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
              {data.category}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-surface border border-border text-muted">
              {data.theme} Theme
            </span>
          </div>

          <h1 className="text-4xl md:text-[52px] font-semibold tracking-[-0.025em] leading-[1.08] text-foreground">
            {data.title}
          </h1>
          <p className="mt-3 text-muted text-lg leading-relaxed">
            {data.description}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3.5">
            <Button asChild variant="default" size="lg">
              <Link href="/contact">{ctaData.headline}</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/pricing">View Pricing</Link>
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-8">
          <h2 className="text-xl font-semibold text-foreground mb-5">
            Included Highlights
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.features.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-3 text-sm text-foreground bg-background rounded-xl px-4 py-3 border border-border"
              >
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
