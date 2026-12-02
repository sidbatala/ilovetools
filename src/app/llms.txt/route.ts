import { categories } from "@/lib/categories";
import { getToolsByCategory } from "@/lib/registry";
import { absoluteUrl, SITE_NAME, SITE_DESCRIPTION } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const sections = categories.map(category => {
    const links = getToolsByCategory(category.slug).map(tool =>
      `- [${tool.name}](${absoluteUrl("/tool/" + tool.slug)}): ${tool.description}`);
    return [`## ${category.name}`, "", ...links].join("\n");
  });
  const body = [`# ${SITE_NAME}`, `> ${SITE_DESCRIPTION}`, ...sections,
    `## Site information\n\n- [About](${absoluteUrl("/about")})\n- [Sitemap](${absoluteUrl("/sitemap.xml")})`];
  return new Response(body.join("\n\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
