"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { demoData } from "@/lib/config";
import { Button } from "@/components/ui/Button";

interface DemoCardProps {
  demoId: "developer" | "aiml" | "creative";
  wide?: boolean;
  className?: string;
}

const previewLines: Record<
  DemoCardProps["demoId"],
  { label: string; headline: string; tags: string[]; metric: string }
> = {
  developer: {
    label: "github.com/dev-folio",
    headline: "Systems, APIs & Open Source Projects",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Docker"],
    metric: "14 Repositories • Live Demos",
  },
  aiml: {
    label: "research.aiml-folio",
    headline: "ML Benchmarks, Papers & Certifications",
    tags: ["PyTorch", "LLMs", "Computer Vision"],
    metric: "Model Cards & Colab Links",
  },
  creative: {
    label: "studio.creative-folio",
    headline: "Design Case Studies & Visual Storytelling",
    tags: ["UI/UX", "Editorial", "Prototyping"],
    metric: "Interactive Galleries",
  },
};

export const DemoCard = ({ demoId, wide = false, className }: DemoCardProps) => {
  const data = demoData[demoId];
  const preview = previewLines[demoId];

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between p-8 lg:p-10 min-h-[440px] overflow-hidden rounded-2xl border border-border bg-surface text-foreground",
        className,
      )}
    >
      <div className={cn("space-y-3", wide ? "max-w-xl" : "max-w-md")}>
        <p className="text-xs font-medium uppercase tracking-wider text-accent">
          {data.theme} Theme • {data.category}
        </p>
        <h3 className="text-2xl sm:text-3xl xl:text-[34px] font-semibold tracking-[-0.02em] leading-[1.12]">
          {data.title}
        </h3>
        <p className="text-sm sm:text-base leading-relaxed text-muted">
          {data.description}
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Button asChild variant="default" size="sm">
            <Link href={`/demo/${demoId}`}>Learn more</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/contact">Build similar</Link>
          </Button>
        </div>
      </div>

      {/* Browser Preview Frame */}
      <div className="mt-8 w-full rounded-xl border border-border bg-background overflow-hidden shadow-md transition-transform duration-500 hover:-translate-y-1">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-surface-elevated text-[11px] text-muted">
          <span className="font-mono">{preview.label}</span>
          <span>{preview.metric}</span>
        </div>
        <div className="p-5 space-y-3">
          <p className="text-sm font-semibold text-foreground">
            {preview.headline}
          </p>
          <div className="flex flex-wrap gap-2">
            {preview.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-3 py-1 rounded-full bg-surface text-foreground/85 border border-border"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
