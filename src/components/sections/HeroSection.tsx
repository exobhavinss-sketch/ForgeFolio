"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, FileText } from "lucide-react";

import { cn } from "@/lib/utils";
import { heroData } from "@/lib/config";
import { Button } from "@/components/ui/Button";

interface HeroSectionProps {
  className?: string;
}

export const HeroSection = ({ className }: HeroSectionProps) => {
  return (
    <section
      className={cn(
        "relative overflow-hidden bg-background text-foreground py-12 md:py-16 xl:py-24",
        className,
      )}
    >
      <div className="ff-container">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-12 xl:gap-16 items-center">
          {/* Left Column: Headline, Subheading, CTAs, Pricing & Trust */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-foreground/85 mb-6">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
              <span>{heroData.pricing}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[58px] 2xl:text-[64px] font-semibold tracking-[-0.028em] leading-[1.06] text-foreground">
              {heroData.headline}
            </h1>

            <p className="mt-5 text-lg sm:text-xl xl:text-[22px] font-normal tracking-[-0.01em] leading-[1.4] text-muted max-w-xl mx-auto lg:mx-0">
              {heroData.subheading}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <Button asChild variant="default" size="lg" className="w-full sm:w-auto">
                <Link href="/contact">{heroData.ctaPrimary}</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/examples">{heroData.ctaSecondary}</Link>
              </Button>
            </div>

            <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-2.5 max-w-lg mx-auto lg:mx-0 text-left">
              {heroData.trustPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2 text-xs sm:text-sm text-foreground/80"
                >
                  <Check className="h-4 w-4 text-primary shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: Wide Desktop Browser + Mobile Preview Mockup */}
          <div className="relative pb-6 sm:pb-16 sm:pr-6">
            <div className="relative w-full rounded-2xl border border-border bg-background shadow-[0_24px_60px_rgba(0,0,0,0.08)] overflow-hidden transition-transform duration-500 hover:-translate-y-1">
              {/* Browser Chrome */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-surface">
                <div className="flex gap-1.5" aria-hidden="true">
                  <div className="w-2.5 h-2.5 rounded-full bg-foreground/15" />
                  <div className="w-2.5 h-2.5 rounded-full bg-foreground/15" />
                  <div className="w-2.5 h-2.5 rounded-full bg-foreground/15" />
                </div>
                <span className="text-[11px] font-medium text-muted tracking-tight">
                  alexjohnson.folioforge.in
                </span>
                <span className="text-[11px] text-primary font-medium">Live</span>
              </div>

              {/* Desktop Portfolio Interface Preview */}
              <div className="p-6 sm:p-8 xl:p-10 sm:pb-14 space-y-6 text-left">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <Image
                      className="w-12 h-12 rounded-full object-cover border border-border"
                      src="/placeholder-photo.svg"
                      width={48}
                      height={48}
                      alt="Profile photo"
                      unoptimized
                    />
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Alex Johnson
                      </p>
                      <p className="text-xs text-muted">
                        B.Tech CSE • Full-Stack &amp; AI/ML Developer
                      </p>
                    </div>
                  </div>
                  <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-medium text-foreground">
                    <FileText className="h-3 w-3 text-primary" />
                    Resume PDF
                  </span>
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground leading-snug">
                    Crafting fast web applications and intelligent developer tools.
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
                    Final-year Computer Science student building full-stack products
                    with Next.js, TypeScript, and Python.
                  </p>
                </div>

                {/* Skills */}
                <div className="flex flex-wrap gap-2">
                  {["TypeScript", "Next.js", "React", "Python", "PostgreSQL"].map(
                    (skill) => (
                      <span
                        key={skill}
                        className="text-xs px-3 py-1 rounded-full bg-surface text-foreground/85 border border-border"
                      >
                        {skill}
                      </span>
                    ),
                  )}
                </div>

                {/* Project Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { name: "Taskify", tag: "Productivity App", stack: "Next.js" },
                    { name: "PortfolioX", tag: "Design System", stack: "TypeScript" },
                    { name: "NoteWorthy", tag: "AI Study Notes", stack: "Python" },
                  ].map((project) => (
                    <div
                      key={project.name}
                      className="rounded-xl border border-border bg-surface/70 p-3.5 flex flex-col justify-between space-y-2"
                    >
                      <div>
                        <p className="text-xs font-semibold text-foreground">
                          {project.name}
                        </p>
                        <p className="text-[11px] text-muted mt-0.5">{project.tag}</p>
                      </div>
                      <span className="text-[10px] font-medium text-primary">
                        {project.stack} &rsaquo;
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 pb-2 border-t border-border flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted sm:pr-52">
                  <span>hello@folioforge.in • github.com/folioforge</span>
                  <Link
                    href="/demo/developer"
                    className="text-accent hover:underline font-medium"
                  >
                    Preview Live Demo &rsaquo;
                  </Link>
                </div>
              </div>
            </div>

            {/* Overlapping Mobile Preview */}
            <div className="hidden sm:block sm:absolute sm:bottom-0 sm:right-0 w-52 xl:w-56 rounded-2xl border border-border bg-background p-4 shadow-xl transition-transform duration-500 hover:-translate-y-1">
              <div className="flex items-center justify-between text-[10px] text-muted mb-2">
                <span className="font-semibold text-foreground">Mobile View</span>
                <span className="text-primary">Responsive</span>
              </div>
              <p className="text-xs font-semibold text-foreground">
                Alex Johnson
              </p>
              <p className="text-[11px] text-muted mt-1 leading-relaxed">
                Projects, skills &amp; resume ready on any phone screen.
              </p>
              <div className="mt-3 pt-2.5 border-t border-border flex gap-1.5">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface border border-border text-foreground/80">
                  React
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface border border-border text-foreground/80">
                  Python
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
