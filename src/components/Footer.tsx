import Link from "next/link";
import { Logo } from "./AppShell";
import { categories } from "@/lib/categories";
import { getPopularTools } from "@/lib/registry";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export function Footer() {
  const popular = getPopularTools(6);
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="inline-flex items-center gap-[10px]" aria-label={`${SITE_NAME} home`}>
              <Logo />
            </Link>
            <p style={{ marginTop: 14, fontSize: 14, maxWidth: 340 }}>{SITE_DESCRIPTION}</p>
          </div>
          <nav aria-label="Popular tools">
            <h3>Popular tools</h3>
            {popular.map((t) => <Link key={t.id} href={`/tool/${t.slug}`}>{t.name}</Link>)}
          </nav>
          <nav aria-label="Categories">
            <h3>Categories</h3>
            {categories.slice(0, 6).map((c) => <Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}
          </nav>
          <nav aria-label="Company">
            <h3>Company</h3>
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-and-conditions">Terms and Conditions</Link>
          </nav>
        </div>
        <div style={{ borderTop: "1px solid var(--border)", padding: "20px 0 28px", fontSize: 13.5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <span>© {year} {SITE_NAME}. All rights reserved.</span>
          <span>Built for speed, privacy and everyday productivity.</span>
        </div>
      </div>
    </footer>
  );
}
