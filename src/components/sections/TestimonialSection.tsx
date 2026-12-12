"use client";

import * as React from "react";
import { testimonialPlaceholder } from "@/lib/config";

export const TestimonialSection = () => {
  const placeholders = [1, 2, 3];

  return (
    <section className="py-20 lg:py-24 bg-background text-foreground border-t border-border">
      <div className="ff-container">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl xl:text-[44px] font-semibold tracking-[-0.025em] leading-[1.09]">
            Testimonials
          </h2>
          <p className="mt-2 text-muted text-lg">
            Real student experiences will be featured here.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {placeholders.map((item) => (
            <div
              key={item}
              className="bg-surface rounded-2xl p-8 border border-border text-center"
            >
              <p className="text-foreground font-medium text-sm sm:text-base">
                {testimonialPlaceholder.comment}
              </p>
              <p className="text-muted text-xs mt-2">
                Real student reviews will appear here.
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
