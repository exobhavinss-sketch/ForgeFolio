"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export const AboutSection = () => {
  return (
    <section className="bg-background py-20 lg:py-24 text-foreground border-t border-border">
      <div className="ff-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-4 max-w-2xl">
            <h2 className="text-3xl sm:text-4xl xl:text-[46px] font-semibold tracking-[-0.025em] leading-[1.09] text-foreground">
              Every student has a story worth showcasing.
            </h2>
            <p className="text-foreground/80 text-base md:text-lg leading-relaxed">
              At FolioForge, we believe every student has something worth showcasing.
              Whether you&apos;re an engineering student, developer, designer, or
              recent graduate, your work deserves a calm, professional home online.
            </p>
            <p className="text-muted text-sm sm:text-base leading-relaxed">
              We make personalized portfolio websites accessible and affordable for
              students through thoughtful typography, responsive engineering, and
              clean design.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-border bg-surface p-8 space-y-4">
            <h3 className="text-xl font-semibold text-foreground">
              Built for students, by builders
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              From B.Tech and BCA/MCA students to AI/ML researchers and creative
              designers, we turn resumes and GitHub repos into fast,
              recruiter-ready websites.
            </p>
            <div className="pt-2">
              <Button asChild variant="default" size="default">
                <Link href="/pricing">View Packages</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
