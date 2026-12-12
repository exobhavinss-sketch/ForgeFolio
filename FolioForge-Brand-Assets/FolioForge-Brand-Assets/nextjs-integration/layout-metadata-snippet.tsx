import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "FolioForge — Portfolio websites for students",
  description: "Your Skills. Your Story. Your Portfolio. Personal portfolio websites for students.",
  manifest: "/site.webmanifest",
  // app/favicon.ico, app/icon.svg and app/apple-icon.png are picked up automatically.
  openGraph: {
    title: "FolioForge",
    description: "Personal portfolio websites for students. Starting at ₹999.",
    images: [{ url: "/social/instagram-post.png", width: 1080, height: 1350 }],
  },
};
export const viewport: Viewport = { themeColor: "#090909" };
