import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { CategoryCard, ToolCard } from "@/components/Cards";
import { Breadcrumbs, FaqSection, JsonLd } from "@/components/Seo";
import { RecordRecent } from "@/components/RecordRecent";
import { ToolWorkspace } from "@/components/tools/loader";
import { categoryMap } from "@/lib/categories";
import { getRelatedCategories, getRelatedTools, getToolsByCategory, getTool, tools } from "@/lib/registry";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import type { CategorySlug } from "@/lib/types";

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  const url = `/tool/${tool.slug}`;
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    keywords: tool.keywords,
    alternates: { canonical: url },
    openGraph: { type: "website", title: `${tool.seoTitle} | ${SITE_NAME}`, description: tool.seoDescription, url, siteName: SITE_NAME },
    twitter: { card: "summary_large_image", title: `${tool.seoTitle} | ${SITE_NAME}`, description: tool.seoDescription },
  };
}

const HOW: Record<CategorySlug, string> = {
  "pdf-tools": "This tool reads your PDF with open-source JavaScript libraries (pdf-lib and PDF.js) inside your browser tab. The file is loaded into memory, processed on your device and offered back as a download. Nothing is uploaded to a server.",
  "image-tools": "The image is decoded by your browser and drawn onto an HTML canvas, where it is resized, filtered or re-encoded using the Canvas API. The result is created locally and downloaded as a new file, so your original picture never leaves your device.",
  "text-tools": "Your text is processed by JavaScript running in the page. Results are recalculated as you type and nothing you enter is stored or sent to a server.",
  calculators: "The calculator applies a standard published formula to the values you enter, validates each input, and shows the result instantly. All maths runs in your browser.",
  "unit-converters": "Each value is converted to a base unit using internationally defined factors and then to your target unit, so every unit pair uses the same consistent reference.",
  "color-tools": "Colors are converted and analyzed with standard color-space formulas in your browser, with live previews and copy-ready CSS output.",
  "developer-tools": "The tool uses your browser's built-in JavaScript engine (for example JSON.parse and RegExp), so results match what you'd get in your own code and nothing is transmitted.",
  generators: "Values are generated in your browser, using the Web Crypto API wherever randomness matters. The output exists only on this page until you copy or download it.",
  "social-seo": "The tool assembles standards-based markup or links from the fields you fill in. It runs locally and outputs text you can paste into your site or campaign.",
  "ai-tools": "These analyses use classic algorithms such as word-frequency scoring and the Flesch formulas, running on your device. They do not call an external AI service and don't generate new text.",
};

const BENEFITS: Record<CategorySlug, string[]> = {
  "pdf-tools": ["Files stay on your device while they're processed", "No watermarks and no sign-up", "Works on desktop and mobile browsers"],
  "image-tools": ["Instant before-and-after feedback", "No uploads, so photos stay private", "Output ready to download in one click"],
  "text-tools": ["Live results as you type", "Handles Unicode text", "Nothing you paste is stored"],
  calculators: ["Inputs are validated as you type", "Clear breakdown of every result", "Standard formulas, shown on the page"],
  "unit-converters": ["Exact, internationally defined factors", "All units shown at once in a table", "Works offline once the page has loaded"],
  "color-tools": ["Copy-ready CSS values", "Instant visual preview", "Accessible-design friendly"],
  "developer-tools": ["Safe for quick debugging of snippets", "Uses native browser engines", "No installation or CLI required"],
  generators: ["Cryptographically secure randomness where it matters", "Generated locally and never transmitted", "Copy or download with one click"],
  "social-seo": ["Standards-based output", "Live length and preview feedback", "Paste straight into your site"],
  "ai-tools": ["Private, on-device analysis", "No account or API key", "Fast results on long text"],
};

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const cat = categoryMap[tool.category];
  const related = getRelatedTools(tool, 4);
  const sameCat = getToolsByCategory(tool.category).filter((t) => t.id !== tool.id && !related.some((r) => r.id === t.id)).slice(0, 4);
  const relCats = getRelatedCategories(tool.category, 3);

  const ld = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    url: absoluteUrl(`/tool/${tool.slug}`),
    description: tool.description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    inLanguage: "en",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="container enter" style={{ ["--c" as string]: cat.color }}>
      <JsonLd data={ld} />
      <RecordRecent id={tool.id} />
      <div className="page-head">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: cat.name, href: `/category/${cat.slug}` }, { name: tool.name }]} />
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginTop: 20 }}>
          <span className="nav-icon" style={{ width: 56, height: 56, borderRadius: 16, flex: "none" }}><Icon name={tool.icon} size={28} /></span>
          <div>
            <h1>{tool.name}</h1>
            <p style={{ marginTop: 8, maxWidth: 720, fontSize: 16.5 }}>{tool.description}</p>
            <Link href={`/category/${cat.slug}`} className="cat-label" style={{ display: "inline-block", marginTop: 12 }}>{cat.name}</Link>
          </div>
        </div>
      </div>

      <section aria-label={`${tool.name} workspace`} style={{ marginTop: 22 }}>
        <div className="card workspace">
          <ToolWorkspace impl={tool.impl} name={tool.name} />
          <noscript><p className="error-box">This tool needs JavaScript to run in your browser.</p></noscript>
        </div>
      </section>

      <div style={{ display: "grid", gap: 40, marginTop: 20 }}>
        <article className="prose" aria-label={`About ${tool.name}`}>
          <h2>What is {tool.name}?</h2>
          <p>{tool.what}</p>

          <h2>How does {tool.name} work?</h2>
          <p>{HOW[tool.category]}</p>

          <h2>How to use {tool.name}</h2>
          <ol className="steps">
            {tool.steps.map((s) => <li key={s}><span>{s}</span></li>)}
          </ol>

          <h2>Benefits</h2>
          <ul>
            {BENEFITS[tool.category].map((b) => <li key={b}>{b}</li>)}
            <li>Free to use with no registration</li>
          </ul>
        </article>

        <FaqSection faqs={tool.faqs} title={`${tool.name} FAQ`} />
      </div>

      <section className="section" aria-labelledby="related-tools">
        <div className="section-head"><h2 id="related-tools">Related tools</h2></div>
        <div className="grid-tools">{related.map((t) => <ToolCard key={t.id} tool={t} />)}</div>
      </section>

      {sameCat.length > 0 && (
        <section className="section" aria-labelledby="more-cat">
          <div className="section-head">
            <h2 id="more-cat">More {cat.name}</h2>
            <Link href={`/category/${cat.slug}`} className="link-more">View all <Icon name="arrowright" size={15} /></Link>
          </div>
          <div className="grid-tools">{sameCat.map((t) => <ToolCard key={t.id} tool={t} />)}</div>
        </section>
      )}

      <section className="section" aria-labelledby="rel-cats">
        <div className="section-head"><h2 id="rel-cats">Related categories</h2></div>
        <div className="grid-cats">
          {relCats.map((c) => <CategoryCard key={c.slug} category={c} count={getToolsByCategory(c.slug).length} />)}
        </div>
      </section>
    </div>
  );
}
