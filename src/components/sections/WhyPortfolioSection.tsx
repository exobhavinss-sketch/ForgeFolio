"use client";

import Link from "next/link";
import { Briefcase, Globe, Share2, Zap } from "lucide-react";
import { whyChooseData } from "@/lib/config";
import { Button } from "@/components/ui/Button";

const iconMap = {
  Briefcase,
  Globe,
  Zap,
  Share: Share2,
} as const;

export const WhyPortfolioSection = () => {
  return (
    <section className="bg-background py-20 lg:py-24 text-foreground border-t border-border">
      <div className="ff-container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl xl:text-[46px] font-semibold tracking-[-0.025em] leading-[1.08] text-foreground">
              {whyChooseData.heading}
            </h2>
            <p className="mt-3 text-muted text-lg font-normal leading-relaxed">
              {whyChooseData.subheading}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button asChild variant="default" size="default">
              <Link href="/features">Explore Features</Link>
            </Button>
            <Button asChild variant="outline" size="default">
              <Link href="/pricing">View Pricing</Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {whyChooseData.cards.map((card) => {
            const Icon = iconMap[card.icon as keyof typeof iconMap] ?? Briefcase;

            return (
              <div
                key={card.id}
                className="bg-surface rounded-2xl p-7 border border-border flex flex-col justify-between gap-5 transition-colors hover:border-primary/40 h-full"
              >
                <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2 text-foreground tracking-tight">
                    {card.title}
                  </h3>
                  <p className="text-muted text-sm leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
