"use client";

import * as React from "react";
import { MessageCircle, Paintbrush, Rocket, User } from "lucide-react";

const steps = [
  {
    id: 1,
    title: "Share Your Details",
    description:
      "Send your education, skills, projects, resume, and design preferences.",
    icon: User,
  },
  {
    id: 2,
    title: "We Design Your Site",
    description:
      "Our team crafts a clean, personalized portfolio built around your work.",
    icon: Paintbrush,
  },
  {
    id: 3,
    title: "Review & Refine",
    description:
      "Preview your draft site and request changes within your revision rounds.",
    icon: MessageCircle,
  },
  {
    id: 4,
    title: "Launch Online",
    description:
      "We deploy your website and hand over your live link and full ownership.",
    icon: Rocket,
  },
];

export const HowItWorksSection = () => {
  return (
    <section className="py-20 lg:py-24 bg-background text-foreground border-t border-border">
      <div className="ff-container">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl xl:text-[46px] font-semibold tracking-[-0.025em] leading-[1.09]">
            From idea to online in four steps.
          </h2>
          <p className="mt-3 text-muted text-lg">
            Getting your professional portfolio website is simple and fast.
          </p>
        </div>

        <div className="relative">
          {/* Desktop horizontal timeline connector line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-11 left-[12.5%] right-[12.5%] h-px bg-border"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.id}
                  className="bg-surface rounded-2xl border border-border p-6 lg:p-7 text-left transition-transform duration-300 hover:-translate-y-0.5 flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-11 h-11 rounded-full bg-background border border-border text-primary flex items-center justify-center relative z-10 shadow-xs">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-primary">
                        0{step.id}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      {step.title}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
