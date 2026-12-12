"use client";

import * as React from "react";
import { PricingCard } from "@/components/pricing/PricingCard";

export const PricingSection = () => {
  return (
    <section className="bg-background py-20 lg:py-24 text-foreground">
      <div className="ff-container">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl xl:text-[48px] font-semibold tracking-[-0.025em] leading-[1.08]">
            Invest in your online presence.
          </h2>
          <p className="mt-3 text-muted text-lg">
            Transparent packages designed to fit a student&apos;s budget.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 xl:gap-8 items-stretch">
          <PricingCard packageId="starter" />
          <PricingCard packageId="professional" />
          <PricingCard packageId="premium" />
        </div>

        <div className="mt-10 text-center">
          <p className="text-muted text-xs">
            Custom domain registration and paid third-party services may cost extra.
          </p>
        </div>
      </div>
    </section>
  );
};
