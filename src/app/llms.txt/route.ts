import { appUrl } from "@/lib/env";
import { publicPages, site } from "@/lib/site";

export function GET() {
  const pages = publicPages.map((p) => `- [${p.title}](${appUrl}${p.path}): ${p.summary}`);
  return new Response([`# ${site.name}`, "", `> ${site.description}`, "", "## Pages", "", ...pages, ""].join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
