import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Pixelify_Sans } from "next/font/google";
import { appUrl } from "@/lib/env";
import { previewCard } from "@/lib/preview-card";
import { site } from "@/lib/site";
import "./globals.css";

const body = Atkinson_Hyperlegible_Next({ variable: "--font-body", subsets: ["latin", "latin-ext"] });
const pixel = Pixelify_Sans({ variable: "--font-pixel", subsets: ["latin", "latin-ext", "cyrillic"] });

// Hidden from search unless a page says otherwise. Only the front page,
// privacy and terms do.
export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  robots: { index: false, follow: false },
  openGraph: { title: site.name, description: site.description, siteName: site.name, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: previewCard.background };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${body.variable} ${pixel.variable}`}>
      <body className="snow flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
