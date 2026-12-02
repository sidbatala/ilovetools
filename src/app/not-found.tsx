import Link from "next/link";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { ToolCard } from "@/components/Cards";
import { getPopularTools } from "@/lib/registry";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for doesn't exist. Browse our free online tools instead.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const popular = getPopularTools(4);
  return (
    <div className="container enter" style={{ textAlign: "center", paddingTop: 72 }}>
      <p style={{ fontSize: 72, fontWeight: 800, lineHeight: 1 }} className="grad-text">404</p>
      <h1 style={{ marginTop: 12, fontSize: "clamp(1.6rem,3vw,2.2rem)" }}>This page could not be found</h1>
      <p style={{ marginTop: 10 }}>The link may be outdated or the tool may have moved. Try the search box above or pick a popular tool below.</p>
      <div className="actions" style={{ justifyContent: "center", marginTop: 22 }}>
        <Link href="/" className="btn btn-primary"><Icon name="home" size={17} /> Back to home</Link>
        <Link href="/category/pdf-tools" className="btn btn-ghost">Browse PDF tools</Link>
      </div>
      <div className="grid-tools" style={{ marginTop: 48, textAlign: "left" }}>
        {popular.map((t) => <ToolCard key={t.id} tool={t} />)}
      </div>
    </div>
  );
}
