"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { featuresData } from "@/lib/config";

export const FeaturesSection = () => {
  return (
    <section className="py-20 lg:py-24 bg-background text-foreground border-t border-border">
      <div className="ff-container">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl xl:text-[46px] font-semibold tracking-[-0.025em] leading-[1.09]">
            {featuresData.heading}
          </h2>
          <p className="mt-3 text-muted text-lg">
            Every detail thoughtfully built for students, developers, and freshers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 lg:gap-5">
          {featuresData.features.map((feature) => (
            <div
              key={feature}
              className="bg-surface rounded-2xl p-6 border border-border flex items-start gap-3.5 transition-colors hover:border-primary/40 h-full"
            >
              <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-sm sm:text-base text-foreground">
                  {feature}
                </h3>
                <p className="text-muted text-xs sm:text-sm mt-1 leading-relaxed">
                  Tailored cleanly to present your academic and technical story.
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
