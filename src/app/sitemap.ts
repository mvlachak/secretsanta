import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/env";
import { publicPages } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map(({ path }) => ({ url: `${appUrl}${path === "/" ? "" : path}` }));
}
