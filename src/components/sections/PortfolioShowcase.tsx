"use client";

import * as React from "react";
import Link from "next/link";
import { DemoCard } from "@/components/portfolio/DemoCard";
import { Button } from "@/components/ui/Button";
import { brand, ctaData } from "@/lib/config";

export const PortfolioShowcase = () => {
  return (
    <section className="bg-background py-20 lg:py-24 border-t border-border">
      <div className="ff-container">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl xl:text-[46px] font-semibold tracking-[-0.025em] leading-[1.08] text-foreground">
            Portfolio Examples
          </h2>
          <p className="mt-3 text-muted text-lg leading-relaxed">
            Explore reusable portfolio layouts crafted for developers, AI/ML
            students, and creative professionals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
          <DemoCard demoId="developer" wide className="xl:col-span-7" />
          <DemoCard demoId="aiml" className="xl:col-span-5" />
          <DemoCard demoId="creative" className="xl:col-span-5" />

          {/* 4th Asymmetric Custom Order Card */}
          <div className="xl:col-span-7 relative flex flex-col justify-between p-8 lg:p-10 min-h-[440px] rounded-2xl border border-border bg-surface text-foreground">
            <div className="max-w-xl space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-accent">
                Starting at ₹{brand.startingPrice}
              </p>
              <h3 className="text-2xl sm:text-3xl xl:text-[34px] font-semibold tracking-[-0.02em] leading-[1.12]">
                Tailored to Your Story
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-muted">
                {ctaData.description} Every portfolio is built around your real
                projects, resume, skills, and career goals.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Button asChild variant="default" size="sm">
                  <Link href="/contact">Get Started</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/pricing">Compare Plans</Link>
                </Button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { title: "Responsive First", detail: "Phone, tablet & desktop" },
                { title: "Resume & GitHub", detail: "Recruiter-ready links" },
                { title: "Full Ownership", detail: "Code & live deployment" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <p className="text-xs font-semibold text-foreground">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-muted mt-1">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
