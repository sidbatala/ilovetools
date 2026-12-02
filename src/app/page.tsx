import Link from "next/link";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { SearchBox } from "@/components/SearchBox";
import { CategoryCard, ToolCard } from "@/components/Cards";
import { JsonLd } from "@/components/Seo";
import { categories } from "@/lib/categories";
import { getCategoryCount, getFeaturedTools, getPopularTools, toolCount } from "@/lib/registry";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} – ${SITE_TAGLINE}` },
  alternates: { canonical: "/" },
};

const benefits = [
  { icon: "zap", title: "Free to use", text: "Every tool is free. There are no accounts, subscriptions or watermarks added to your results." },
  { icon: "user", title: "No registration required", text: "Open a tool and start working. You never need to sign up or install software." },
  { icon: "bolt", title: "Fast processing", text: "Work happens on your own device, so there's no upload or download wait for your files." },
  { icon: "shield", title: "Privacy-focused", text: "PDF, image, text and calculator tools run in your browser. Your files and text are not sent to our servers." },
  { icon: "globe", title: "Browser-based", text: "Tools use standard web technology such as the Canvas API, Web Crypto and open-source PDF libraries." },
  { icon: "phone", title: "Mobile-friendly", text: "Responsive layouts and touch-friendly controls let you use every tool on a phone or tablet." },
];

export default function HomePage() {
  const popular = getPopularTools(8);
  const featured = getFeaturedTools(8);

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: absoluteUrl("/"),
      description: SITE_DESCRIPTION,
      inLanguage: "en",
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      logo: absoluteUrl("/brand.webp"),
      name: SITE_NAME,
      url: absoluteUrl("/"),
      description: SITE_DESCRIPTION,
    },
  ];

  return (
    <>
      <JsonLd data={ld} />
      <section className="hero" aria-labelledby="hero-title">
        <div className="container enter">
          <span className="badge"><span className="dot" /> {toolCount} Free Tools and Growing</span>
          <h1 id="hero-title">
            Free <span className="grad-text">Online Tools</span> for PDFs, Images, Text and More
          </h1>
          <p className="lead">
            Free, fast and private online tools for your everyday tasks. Convert, calculate, edit and create directly in your browser.
          </p>
          <p className="sub">
            No registration and no software to install. Files you open in our PDF, image and text tools are processed on your device and are not uploaded.
          </p>
          <div className="hero-search">
            <SearchBox variant="hero" placeholder={`Search ${toolCount} online tools...`} />
          </div>
          <div className="actions" style={{ justifyContent: "center", marginTop: 20 }}>
            {categories.slice(0, 5).map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`} className="chip">
                <Icon name={c.icon} size={14} /> {c.short}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container">
        <section className="section" aria-labelledby="popular-title">
          <div className="section-head">
            <div>
              <h2 id="popular-title">Popular Tools</h2>
              <p>The tools our visitors reach for most.</p>
            </div>
          </div>
          <div className="grid-tools">
            {popular.map((t) => <ToolCard key={t.id} tool={t} />)}
          </div>
        </section>

        <section className="section" id="categories" aria-labelledby="cats-title">
          <div className="section-head">
            <div>
              <h2 id="cats-title">Explore Categories</h2>
              <p>Browse {toolCount} tools organized into {categories.length} categories.</p>
            </div>
          </div>
          <div className="grid-cats">
            {categories.map((c) => <CategoryCard key={c.slug} category={c} count={getCategoryCount(c.slug)} />)}
          </div>
        </section>

        <section className="section" aria-labelledby="featured-title">
          <div className="section-head">
            <div>
              <h2 id="featured-title">Featured &amp; Recently Added</h2>
              <p>Recommended tools, plus the newest additions to the platform.</p>
            </div>
          </div>
          <div className="grid-tools">
            {featured.map((t) => <ToolCard key={t.id} tool={t} />)}
          </div>
        </section>

        <section className="section" aria-labelledby="why-title">
          <div className="section-head">
            <div>
              <h2 id="why-title">Why Use Our Tools?</h2>
              <p>Practical benefits that come from running tools directly in your browser.</p>
            </div>
          </div>
          <div className="grid-cats">
            {benefits.map((b) => (
              <div key={b.title} className="card benefit">
                <span className="nav-icon" style={{ width: 42, height: 42, borderRadius: 12 }}><Icon name={b.icon === "bolt" ? "zap" : b.icon} size={20} /></span>
                <div>
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section prose" aria-labelledby="seo-title" style={{ paddingBottom: 0 }}>
          <h2 id="seo-title" style={{ marginTop: 0 }}>Everything you need from a free online toolbox</h2>

          <h3>What are online tools?</h3>
          <p>
            Online tools are small web applications that do one job well: merging PDF files, compressing a photo, counting words or working out a loan repayment. Instead of installing separate programs, you open a page in your browser, give it your input and get a result in seconds.
          </p>

          <h3>How do browser-based utilities work?</h3>
          <p>
            Modern browsers can run powerful code locally. {SITE_NAME} uses technologies such as the <strong>Canvas API</strong> for images, the <strong>Web Crypto API</strong> for hashes and passwords, and open-source libraries like <strong>pdf-lib</strong> and <strong>PDF.js</strong> for documents. Because processing happens on your device, the tools stay fast and your files are not uploaded to our servers.
          </p>

          <h3>Benefits of online PDF and image tools</h3>
          <ul>
            <li><strong>No installation:</strong> use <Link href="/category/pdf-tools">PDF tools</Link> and <Link href="/category/image-tools">image tools</Link> on any device with a modern browser.</li>
            <li><strong>Privacy by design:</strong> documents and photos stay on your device while you work.</li>
            <li><strong>Instant results:</strong> no queue, no upload progress bar, no waiting for an email.</li>
            <li><strong>Practical formats:</strong> convert between JPG, PNG, WebP and PDF, or shrink files to fit upload limits.</li>
          </ul>

          <h3>How does {SITE_NAME} help you save time?</h3>
          <p>
            A single search finds the right utility, every page follows the same layout, and results can be copied or downloaded with one click. From <Link href="/tool/merge-pdf">merging PDFs</Link> to <Link href="/tool/emi-calculator">planning a loan</Link> or <Link href="/tool/qr-code-generator">creating a QR code</Link>, the common jobs take a minute instead of an afternoon.
          </p>
        </section>
      </div>
    </>
  );
}
