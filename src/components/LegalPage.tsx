import type { ReactNode } from "react";
import { Breadcrumbs } from "./Seo";

export function LegalPage({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="container enter" style={{ maxWidth: 860 }}>
      <div className="page-head">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: title }]} />
        <h1 style={{ marginTop: 20 }}>{title}</h1>
        {intro && <p style={{ marginTop: 10, fontSize: 16.5 }}>{intro}</p>}
      </div>
      <div className="prose" style={{ marginTop: 12 }}>{children}</div>
    </div>
  );
}
