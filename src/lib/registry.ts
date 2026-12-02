import { categories, categoryMap } from "./categories";
import { SITE_NAME } from "./site";
import type { CategorySlug, SearchItem, Tool, ToolDef } from "./types";
import { pdfTools } from "./tools/pdf";
import { imageTools } from "./tools/image";
import { textTools } from "./tools/text";
import { calcTools } from "./tools/calc";
import { unitTools } from "./tools/units";
import { colorTools } from "./tools/color";
import { devTools } from "./tools/dev";
import { generatorTools, seoTools, aiTools } from "./tools/misc";

/**
 * CENTRAL TOOL REGISTRY
 * ---------------------
 * To add a tool: add a ToolDef to the matching file in ./tools, make sure its
 * `impl` key exists in components/tools/loader.tsx, and you're done. Homepage,
 * category pages, search, related tools, sitemap and metadata are all generated.
 */
const sources: [CategorySlug, ToolDef[]][] = [
  ["pdf-tools", pdfTools],
  ["image-tools", imageTools],
  ["text-tools", textTools],
  ["calculators", calcTools],
  ["unit-converters", unitTools],
  ["color-tools", colorTools],
  ["developer-tools", devTools],
  ["generators", generatorTools],
  ["social-seo", seoTools],
  ["ai-tools", aiTools],
];

function build(category: CategorySlug, d: ToolDef): Tool {
  const cat = categoryMap[category];
  return {
    id: d.id,
    slug: d.id,
    name: d.name,
    category,
    description: d.desc,
    icon: d.icon,
    keywords: d.kw.split(",").map((k) => k.trim()).filter(Boolean),
    popular: d.pop !== undefined,
    popularRank: d.pop ?? 999,
    featured: !!d.feat,
    isNew: !!d.isNew,
    seoTitle: d.title ?? `${d.name} – Free Online ${cat.name.replace(/ Tools$/, "")} Tool`,
    seoDescription:
      d.metaDesc ?? `${d.desc} Free, no sign-up, and it runs in your browser with ${SITE_NAME}.`,
    impl: d.impl,
    what: d.what,
    steps: d.steps,
    faqs: d.faqs,
  };
}

export const tools: Tool[] = sources.flatMap(([cat, list]) => list.map((d) => build(cat, d)));

const toolById = new Map(tools.map((t) => [t.id, t]));

export function getTool(slug: string): Tool | undefined {
  return toolById.get(slug);
}

export function getToolsByCategory(slug: CategorySlug): Tool[] {
  return tools.filter((t) => t.category === slug);
}

export function getPopularTools(limit?: number): Tool[] {
  const list = tools.filter((t) => t.popular).sort((a, b) => a.popularRank - b.popularRank);
  return limit ? list.slice(0, limit) : list;
}

export function getFeaturedTools(limit?: number): Tool[] {
  const list = tools.filter((t) => t.featured || t.isNew);
  return limit ? list.slice(0, limit) : list;
}

export function getNewTools(): Tool[] {
  return tools.filter((t) => t.isNew);
}

export function getCategoryCount(slug: CategorySlug): number {
  return tools.filter((t) => t.category === slug).length;
}

/** Related tools: same category first, then overlapping keywords elsewhere. */
export function getRelatedTools(tool: Tool, limit = 4): Tool[] {
  const kw = new Set(tool.keywords.flatMap((k) => k.toLowerCase().split(/\s+/)));
  return tools
    .filter((t) => t.id !== tool.id)
    .map((t) => {
      let score = t.category === tool.category ? 5 : 0;
      for (const k of t.keywords) for (const w of k.toLowerCase().split(/\s+/)) if (kw.has(w)) score += 1;
      if (t.popular) score += 0.5;
      return { t, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.t);
}

export function getRelatedCategories(slug: CategorySlug, limit = 4) {
  const order: Record<CategorySlug, CategorySlug[]> = {
    "pdf-tools": ["image-tools", "text-tools", "developer-tools", "generators"],
    "image-tools": ["pdf-tools", "color-tools", "generators", "developer-tools"],
    "text-tools": ["ai-tools", "social-seo", "developer-tools", "generators"],
    calculators: ["unit-converters", "generators", "text-tools", "developer-tools"],
    "unit-converters": ["calculators", "developer-tools", "generators", "text-tools"],
    "color-tools": ["image-tools", "developer-tools", "generators", "social-seo"],
    "developer-tools": ["text-tools", "generators", "social-seo", "color-tools"],
    generators: ["developer-tools", "text-tools", "social-seo", "image-tools"],
    "social-seo": ["text-tools", "ai-tools", "developer-tools", "generators"],
    "ai-tools": ["text-tools", "social-seo", "developer-tools", "generators"],
  };
  return order[slug].slice(0, limit).map((s) => categoryMap[s]);
}

export function toSearchItem(t: Tool): SearchItem {
  return {
    id: t.id,
    name: t.name,
    category: t.category,
    categoryName: categoryMap[t.category].name,
    description: t.description,
    icon: t.icon,
    keywords: t.keywords,
    popular: t.popular,
  };
}

export const searchIndex: SearchItem[] = tools.map(toSearchItem);
export const toolCount = tools.length;
export { categories, categoryMap };
