"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { faqData } from "@/lib/config";
import { Button } from "@/components/ui/Button";

export const FaqSection = () => {
  const [expanded, setExpanded] = React.useState<number | null>(faqData[0]?.id ?? null);

  return (
    <section className="bg-background py-20 lg:py-24 text-foreground">
      <div className="ff-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <h2 className="text-3xl sm:text-4xl xl:text-[44px] font-semibold tracking-[-0.025em] leading-[1.09]">
              Frequently Asked Questions
            </h2>
            <p className="text-muted text-base sm:text-lg leading-relaxed">
              Everything you need to know about ordering, customizing, and
              launching your personal portfolio website.
            </p>
            <div className="pt-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/contact">Still have questions? Contact us</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-border border-y border-border">
            {faqData.map((faq) => {
              const isOpen = expanded === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    className="w-full justify-between flex items-center py-5 text-left cursor-pointer select-none group"
                    onClick={() => setExpanded(isOpen ? null : faq.id)}
                  >
                    <h3 className="font-semibold text-base md:text-lg text-foreground group-hover:text-primary transition-colors pr-4">
                      {faq.question}
                    </h3>
                    <ChevronDown
                      className={cn(
                        "w-5 h-5 shrink-0 text-muted transition-transform duration-200",
                        isOpen && "rotate-180 text-primary",
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 max-w-3xl">
                      <p className="text-sm sm:text-base text-muted leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
