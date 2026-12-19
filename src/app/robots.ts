import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/env";

// Invite, sign-in and group pages stay crawlable on purpose: each carries a
// "noindex" tag, and a crawler has to open a page to see that.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${appUrl}/sitemap.xml` };
}
