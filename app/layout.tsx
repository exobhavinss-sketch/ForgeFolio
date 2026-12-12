import "./globals.css";
import { Suspense } from "react";
import { Metadata } from "next";

import { Geist, Geist_Mono } from "next/font/google";
import { ChromeFooter, ChromeHeader } from "@/components/layout/SiteChrome";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "FolioForge | Personal Portfolio Websites for Students",
  description:
    "Get a professional personal portfolio website designed for students, developers and freshers. Packages starting at ₹999.",
  openGraph: {
    title: "FolioForge | Personal Portfolio Websites for Students",
    description:
      "Get a professional personal portfolio website designed for students, developers and freshers. Packages starting at ₹999.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Suspense fallback={<div className="h-14 shrink-0" aria-hidden="true" />}>
          <ChromeHeader />
        </Suspense>
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Suspense fallback={null}>
          <ChromeFooter />
        </Suspense>
      </body>
    </html>
  );
}
