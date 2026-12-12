"use client";

import * as React from "react";
import Link from "next/link";

import { brand } from "@/lib/config";
import { buildWhatsAppUrl, getWhatsAppNumber } from "@/lib/utils";

export const Footer = () => {
  const whatsappNumber = getWhatsAppNumber(brand.businessPhone);
  const whatsappHref = whatsappNumber
    ? buildWhatsAppUrl(
        whatsappNumber,
        "Hello FolioForge team, I am interested in your portfolio website package.",
      )
    : "/contact";

  const directoryColumns = [
    {
      title: "Explore",
      links: [
        { label: "Home", href: "/" },
        { label: "Features", href: "/features" },
        { label: "Portfolio Examples", href: "/examples" },
        { label: "FAQ", href: "/faq" },
      ],
    },
    {
      title: "Packages",
      links: [
        { label: "Starter — ₹999", href: "/contact?package=starter" },
        { label: "Professional — ₹1,499", href: "/contact?package=professional" },
        { label: "Premium — ₹2,499", href: "/contact?package=premium" },
        { label: "Compare Plans", href: "/pricing" },
      ],
    },
    {
      title: "Demos",
      links: [
        { label: "Developer Portfolio", href: "/demo/developer" },
        { label: "AI/ML Portfolio", href: "/demo/aiml" },
        { label: "Creative Portfolio", href: "/demo/creative" },
      ],
    },
    {
      title: "Connect",
      links: [
        { label: "Enquire Now", href: "/contact" },
        { label: "Instagram", href: brand.socials.instagram, external: true },
        { label: "LinkedIn", href: brand.socials.linkedin, external: true },
      ],
    },
  ];

  return (
    <footer className="bg-[var(--footer-bg)] text-muted text-xs mt-auto border-t border-border">
      <div className="ff-container pt-10 pb-8">
        {/* Footnotes / Disclaimers */}
        <div className="border-b border-border pb-5 space-y-1.5 text-[11px] leading-relaxed text-muted">
          <p>
            1. Turnaround times are typically 7–14 business days depending on package
            and customization requirements.
          </p>
          <p>
            2. Custom domain registration and paid third-party services may cost
            extra. Full source ownership is transferred on final delivery.
          </p>
        </div>

        {/* Brand Left + Multi-column Directory Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-8 border-b border-border">
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <FolioForgeLogo />
              <div>
                <p className="text-sm font-semibold text-foreground">{brand.name}</p>
                <p className="text-[11px] text-muted">{brand.tagline}</p>
              </div>
            </div>
            <p className="text-xs text-muted leading-relaxed max-w-sm">
              Personal portfolio websites crafted for students, developers, and
              freshers ready to stand out to recruiters.
            </p>
          </div>

          <nav
            aria-label="Footer Directory"
            className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6"
          >
            {directoryColumns.map((col) => (
              <div key={col.title}>
                <h3 className="font-semibold text-foreground/90 mb-3 text-xs">
                  {col.title}
                </h3>
                <ul className="space-y-2">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      {"external" in item && item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline hover:text-foreground transition-colors"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className="hover:underline hover:text-foreground transition-colors"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Mini shop / enquiry callout */}
        <div className="pt-4 pb-2 text-[11px]">
          More ways to order:{" "}
          {whatsappNumber ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline hover:text-accent-hover"
            >
              Chat on WhatsApp
            </a>
          ) : (
            <Link
              href="/contact"
              className="text-accent underline hover:text-accent-hover"
            >
              Submit an enquiry
            </Link>
          )}{" "}
          or email{" "}
          <a
            href={`mailto:${brand.email}`}
            className="text-accent underline hover:text-accent-hover"
          >
            {brand.email}
          </a>
          .
        </div>

        {/* Bottom Copyright & Legal Pipe Links */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] text-muted">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span>Copyright © 2026 {brand.name}. All rights reserved.</span>
            <div className="flex items-center gap-3">
              <Link href="/privacy" className="hover:underline hover:text-foreground">
                Privacy Policy
              </Link>
              <span aria-hidden="true" className="text-border">|</span>
              <Link href="/terms" className="hover:underline hover:text-foreground">
                Terms of Use
              </Link>
            </div>
          </div>
          <span>India</span>
        </div>
      </div>
    </footer>
  );
};

const FolioForgeLogo = () => {
  return (
    <div className="h-8 w-8 rounded-lg bg-primary text-white p-1.5 flex items-center justify-center shrink-0">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-full h-full"
      >
        <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
        <polyline points="22 8.5 12 15.5 2 8.5" />
      </svg>
    </div>
  );
};
