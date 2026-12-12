"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { brand, navLinks } from "@/lib/config";
import { cn } from "@/lib/utils";

export const Nav = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    const handleScroll = () => setIsMenuOpen(false);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleMenuClose = () => setIsMenuOpen(false);

  return (
    <nav
      aria-label="Global"
      className="fixed top-0 left-0 right-0 z-50 bg-[var(--nav-bg)] backdrop-blur-xl backdrop-saturate-180 border-b border-border/60"
    >
      <div className="w-full px-5 md:px-8 xl:px-12 2xl:px-16 h-14 flex items-center justify-between gap-6">
        <Link
          href="/"
          aria-label={brand.name}
          className="inline-flex items-center gap-2 text-foreground/95 hover:text-foreground transition-colors shrink-0"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-primary"
            aria-hidden="true"
          >
            <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
            <polyline points="21 7 12 12 3 7" />
            <line x1="12" y1="22" x2="12" y2="12" />
          </svg>
          <span className="text-sm font-semibold tracking-tight">{brand.name}</span>
        </Link>

        <div className="hidden md:flex items-center justify-center gap-6 lg:gap-9 xl:gap-11">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-xs lg:text-[13px] font-normal tracking-[-0.01em] transition-colors whitespace-nowrap",
                  isActive
                    ? "text-foreground font-medium"
                    : "text-foreground/75 hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <Link
            href="/contact"
            className="rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-white hover:bg-primary-hover transition-colors whitespace-nowrap"
          >
            Order Now
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          className="md:hidden p-1.5 rounded-md text-foreground/85 hover:text-foreground transition-colors"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {isMenuOpen && (
        <div
          className="fixed inset-0 top-14 bg-[var(--nav-bg)] backdrop-blur-2xl z-40 px-8 py-10 md:hidden"
          onClick={handleMenuClose}
        >
          <ul
            className="flex flex-col gap-4 max-w-md mx-auto"
            role="menu"
            onClick={(e) => e.stopPropagation()}
          >
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href} role="none">
                  <Link
                    href={link.href}
                    role="menuitem"
                    className={cn(
                      "block text-2xl font-semibold tracking-tight transition-colors hover:text-primary",
                      isActive ? "text-primary" : "text-foreground",
                    )}
                    onClick={handleMenuClose}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </nav>
  );
};
