"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { pricingPackages } from "@/lib/config";

interface PricingCardProps {
  packageId: keyof typeof pricingPackages;
  className?: string;
}

export const PricingCard = ({ packageId, className }: PricingCardProps) => {
  const packageData = pricingPackages[packageId];

  return (
    <div
      className={cn(
        "bg-surface border border-border rounded-2xl p-7 lg:p-8 flex flex-col justify-between transition-all h-full",
        packageData.popular && "bg-background border-primary ring-1 ring-primary shadow-lg",
        className,
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-semibold text-foreground">
                {packageData.name}
              </h3>
              {packageData.popular && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-primary/10 text-primary">
                  Popular
                </span>
              )}
            </div>
            <p className="text-3xl font-semibold tracking-tight text-foreground mt-2">
              {packageData.priceLabel}
            </p>
          </div>
        </div>

        <ul className="space-y-2.5 mb-7 text-sm text-foreground/85">
          {packageData.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-border pt-5">
        <Button
          asChild
          variant={packageData.popular ? "default" : "outline"}
          size="default"
          className="w-full"
        >
          <Link href={`/contact?package=${packageData.id}`}>
            {packageData.cta}
          </Link>
        </Button>
      </div>
    </div>
  );
};
