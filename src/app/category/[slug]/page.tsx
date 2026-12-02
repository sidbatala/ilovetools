import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { CategoryCard, ToolCard } from "@/components/Cards";
import { CategoryToolGrid } from "@/components/CategoryToolGrid";
import { Breadcrumbs, FaqSection, JsonLd } from "@/components/Seo";
import { categories, categoryMap } from "@/lib/categories";
import { getCategoryCount, getPopularTools, getRelatedCategories, getToolsByCategory, toSearchItem } from "@/lib/registry";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import type { CategorySlug } from "@/lib/types";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = categoryMap[slug as CategorySlug];
  if (!cat) return {};
  const url = `/category/${cat.slug}`;
  return {
    title: cat.seoTitle,
    description: cat.seoDescription,
    alternates: { canonical: url },
    openGraph: { type: "website", title: cat.seoTitle, description: cat.seoDescription, url, siteName: SITE_NAME },
    twitter: { card: "summary_large_image", title: cat.seoTitle, description: cat.seoDescription },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = categoryMap[slug as CategorySlug];
  if (!cat) notFound();

  const list = getToolsByCategory(cat.slug);
  const inCategoryPopular = list.filter((t) => t.popular).sort((a, b) => a.popularRank - b.popularRank);
  const popular = (inCategoryPopular.length ? inCategoryPopular : list).slice(0, 4);
  const related = getRelatedCategories(cat.slug);
  const globalPopular = getPopularTools(5).filter((t) => t.category !== cat.slug).slice(0, 4);

  const ld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cat.name,
    description: cat.seoDescription,
    url: absoluteUrl(`/category/${cat.slug}`),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: list.length,
      itemListElement: list.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: absoluteUrl(`/tool/${t.slug}`) })),
    },
  };

  return (
    <div className="container enter" style={{ ["--c" as string]: cat.color }}>
      <JsonLd data={ld} />
      <div className="page-head">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: cat.name }]} />
        <div style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 20 }}>
          <span className="nav-icon" style={{ width: 56, height: 56, borderRadius: 16 }}><Icon name={cat.icon} size={28} /></span>
          <div>
            <h1>{cat.name}</h1>
            <p style={{ color: "var(--muted)", fontWeight: 600, marginTop: 4 }}>{list.length} free tools</p>
          </div>
        </div>
        <div className="prose" style={{ marginTop: 18 }}>
          <p>{cat.intro}</p>
          <p>{cat.details}</p>
        </div>
      </div>

      <section className="section" aria-labelledby="all-tools">
        <div className="section-head"><h2 id="all-tools">All {cat.name}</h2></div>
        <CategoryToolGrid items={list.map(toSearchItem)} color={cat.color} categoryName={cat.name} />
      </section>

      <section className="section" aria-labelledby="pop-tools">
        <div className="section-head"><h2 id="pop-tools">Popular in {cat.name}</h2></div>
        <div className="grid-tools">{popular.map((t) => <ToolCard key={t.id} tool={t} />)}</div>
      </section>

      <section className="section" aria-labelledby="rel-cats">
        <div className="section-head"><h2 id="rel-cats">Related categories</h2></div>
        <div className="grid-cats">
          {related.map((c) => <CategoryCard key={c.slug} category={c} count={getCategoryCount(c.slug)} />)}
        </div>
      </section>

      <div style={{ marginTop: 48 }}>
        <FaqSection faqs={cat.faqs} title={`${cat.name} FAQ`} />
      </div>

      <section className="prose" style={{ marginTop: 40 }} aria-labelledby="useful-links">
        <h2 id="useful-links" style={{ marginTop: 0 }}>Useful links</h2>
        <ul>
          {globalPopular.map((t) => (
            <li key={t.id}><Link href={`/tool/${t.slug}`}>{t.name}</Link> – {t.description}</li>
          ))}
          <li><Link href="/">Browse all categories on the {SITE_NAME} homepage</Link></li>
        </ul>
      </section>
    </div>
  );
}
