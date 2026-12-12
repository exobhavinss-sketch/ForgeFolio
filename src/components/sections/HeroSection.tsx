"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { heroData } from "@/lib/config";
import { Button } from "@/components/ui/Button";
import { HeroVisual } from "@/components/sections/HeroVisual";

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

          {/* Right Column: Art-Directed Hero Banner */}
          <div className="relative">
            <HeroVisual className="rounded-2xl border border-border/60 shadow-[0_24px_60px_rgba(0,0,0,0.08)]" />
          </div>
        </div>
      </div>
    </section>
  );
};
