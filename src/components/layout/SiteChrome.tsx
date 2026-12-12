"use client";

import { usePathname } from "next/navigation";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";

function isStandaloneRoute(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/portfolio/") ||
    pathname.startsWith("/review/")
  );
}

export function ChromeHeader() {
  const pathname = usePathname();
  if (isStandaloneRoute(pathname)) return null;
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Nav />
      <div className="h-14 shrink-0" aria-hidden="true" />
    </>
  );
}

export function ChromeFooter() {
  const pathname = usePathname();
  if (isStandaloneRoute(pathname)) return null;
  return <Footer />;
}
