"use client";

import * as React from "react";
import { Suspense } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { brand } from "@/lib/config";
import { buildWhatsAppUrl, getWhatsAppNumber } from "@/lib/utils";

export const ContactSection = () => {
  const whatsappNumber = getWhatsAppNumber(brand.businessPhone);

  return (
    <section className="bg-background py-20 lg:py-24 text-foreground">
      <div className="ff-container">
        <div className="max-w-2xl mb-12">
          <h1 className="text-3xl sm:text-4xl xl:text-[48px] font-semibold tracking-[-0.025em] leading-[1.08]">
            Ready to build your professional identity?
          </h1>
          <p className="mt-3 text-muted text-lg leading-relaxed">
            Your projects, skills and achievements deserve a place of their own.
            Let&apos;s create it.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-start">
          <div className="lg:col-span-7 xl:col-span-8 rounded-2xl border border-border bg-surface p-6 sm:p-8 lg:p-10">
            <Suspense
              fallback={
                <div className="p-4 text-sm text-muted">
                  Loading enquiry form...
                </div>
              }
            >
              <ContactForm />
            </Suspense>
          </div>

          <div className="lg:col-span-5 xl:col-span-4 rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-semibold text-base mb-2.5 text-foreground">
                Contact Information
              </h2>
              <p className="text-muted text-sm mb-2">
                WhatsApp:{" "}
                {whatsappNumber ? (
                  <a
                    href={buildWhatsAppUrl(
                      whatsappNumber,
                      "Hello FolioForge team, I am interested in getting a portfolio website.",
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline"
                  >
                    +{whatsappNumber}
                  </a>
                ) : (
                  "Available via the enquiry form"
                )}
              </p>
              <p className="text-muted text-sm">
                Email:{" "}
                <a
                  href={`mailto:${brand.email}`}
                  className="text-accent hover:underline"
                >
                  {brand.email}
                </a>
              </p>
            </div>

            <div className="border-t border-border pt-5 space-y-2">
              <h2 className="font-semibold text-base text-foreground">
                What Happens Next
              </h2>
              <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-muted leading-relaxed">
                <li>Submit your enquiry and review your WhatsApp summary.</li>
                <li>Confirm your package and receive a secure portal link.</li>
                <li>Share your projects, resume, and design preferences.</li>
                <li>Preview, approve, and launch your live website.</li>
              </ol>
            </div>

            <div className="border-t border-border pt-5">
              <h2 className="font-semibold text-base mb-2.5 text-foreground">
                Follow Us
              </h2>
              <div className="flex gap-4 text-sm text-accent">
                <a
                  href={brand.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  Instagram
                </a>
                <a
                  href={brand.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
