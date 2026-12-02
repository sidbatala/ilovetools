export type CategorySlug =
  | "pdf-tools"
  | "image-tools"
  | "text-tools"
  | "calculators"
  | "unit-converters"
  | "color-tools"
  | "developer-tools"
  | "generators"
  | "social-seo"
  | "ai-tools";

export type FAQ = [question: string, answer: string];

export interface Category {
  slug: CategorySlug;
  name: string;
  /** Short label used in the sidebar */
  short: string;
  icon: string;
  color: string;
  /** One-line description used on cards */
  blurb: string;
  /** SEO introduction shown on the category page */
  intro: string;
  /** Second paragraph with extra context */
  details: string;
  seoTitle: string;
  seoDescription: string;
  faqs: FAQ[];
}

/** Compact definition used when authoring tools. */
export interface ToolDef {
  /** Unique id AND URL slug */
  id: string;
  name: string;
  icon: string;
  desc: string;
  /** Comma separated search keywords */
  kw: string;
  /** Implementation reference, resolved in components/tools/loader.tsx */
  impl: string;
  /** Popularity rank (1 = most popular). Omit if not popular. */
  pop?: number;
  feat?: boolean;
  isNew?: boolean;
  what: string;
  steps: string[];
  faqs: FAQ[];
  /** Optional SEO overrides */
  title?: string;
  metaDesc?: string;
}

export interface Tool {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  description: string;
  icon: string;
  keywords: string[];
  popular: boolean;
  popularRank: number;
  featured: boolean;
  isNew: boolean;
  seoTitle: string;
  seoDescription: string;
  impl: string;
  what: string;
  steps: string[];
  faqs: FAQ[];
}

/** Light-weight shape served to the client-side search. */
export interface SearchItem {
  id: string;
  name: string;
  category: CategorySlug;
  categoryName: string;
  description: string;
  icon: string;
  keywords: string[];
  popular: boolean;
}
