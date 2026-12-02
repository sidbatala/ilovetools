"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

export interface ToolProps {
  impl: string;
}

function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading tool" className="stack">
      <div className="skeleton" style={{ height: 24, width: "40%" }} />
      <div className="skeleton" style={{ height: 180 }} />
      <div className="skeleton" style={{ height: 44, width: 180 }} />
    </div>
  );
}

// Each group is code-split: heavy libraries (pdf-lib, pdf.js, qrcode, jszip) are only fetched
// when a tool that needs them is opened. (next/dynamic options must be inline literals.)
const groups: Record<string, ComponentType<ToolProps>> = {
  pdf: dynamic(() => import("./PdfTools"), { ssr: false, loading: Loading }),
  img: dynamic(() => import("./ImageTools"), { ssr: false, loading: Loading }),
  text: dynamic(() => import("./TextTools"), { ssr: false, loading: Loading }),
  calc: dynamic(() => import("./Calculators"), { ssr: false, loading: Loading }),
  unit: dynamic(() => import("./UnitConverters"), { ssr: false, loading: Loading }),
  color: dynamic(() => import("./ColorTools"), { ssr: false, loading: Loading }),
  gen: dynamic(() => import("./Generators"), { ssr: false, loading: Loading }),
  dev: dynamic(() => import("./DevTools"), { ssr: false, loading: Loading }),
  seo: dynamic(() => import("./SeoTools"), { ssr: false, loading: Loading }),
};

export function groupOf(impl: string): string {
  if (impl.startsWith("pdf-") || impl === "jpg-to-pdf") return "pdf";
  if (impl.startsWith("img-")) return "img";
  return impl.split(":")[0];
}

export function ToolWorkspace({ impl, name }: { impl: string; name: string }) {
  const Cmp = groups[groupOf(impl)];
  if (!Cmp) {
    return <div className="error-box" role="alert">The “{name}” workspace is not available.</div>;
  }
  return <Cmp key={impl} impl={impl} />;
}
