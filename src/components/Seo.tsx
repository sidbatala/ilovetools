import Link from "next/link";
import { Icon } from "./Icon";
import { absoluteUrl } from "@/lib/site";
import type { FAQ } from "@/lib/types";

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export interface Crumb { name: string; href?: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.href ? { item: absoluteUrl(c.href) } : {}),
    })),
  };
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <JsonLd data={ld} />
      <ol>
        {items.map((c, i) => (
          <li key={c.name}>
            {c.href ? <Link href={c.href}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
            {i < items.length - 1 && <Icon name="chevronright" size={14} />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function FaqSection({ faqs, title = "Frequently asked questions", withSchema = true }: { faqs: FAQ[]; title?: string; withSchema?: boolean }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <section className="faq" aria-labelledby="faq-title">
      {withSchema && <JsonLd data={ld} />}
      <h2 id="faq-title" style={{ fontSize: "1.4rem", marginBottom: 16 }}>{title}</h2>
      {faqs.map(([q, a]) => (
        <details key={q}>
          <summary><h3 style={{ fontSize: 15.5, fontWeight: 700 }}>{q}</h3></summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
