"use client";

import { useMemo, useState } from "react";
import { Icon } from "./Icon";
import { highlight } from "./SearchBox";
import Link from "next/link";
import type { SearchItem } from "@/lib/types";

const PAGE = 12;

/** Category tool grid with category-specific search and load-more. */
export function CategoryToolGrid({ items, color, categoryName }: { items: SearchItem[]; color: string; categoryName: string }) {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);

  const tokens = useMemo(() => q.trim().toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const filtered = useMemo(() => {
    if (!tokens.length) return items;
    return items.filter((it) => {
      const hay = `${it.name} ${it.description} ${it.keywords.join(" ")}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [items, tokens]);

  const visible = filtered.slice(0, shown);

  return (
    <div>
      <div className="search" style={{ maxWidth: 460, marginBottom: 20 }}>
        <div className="search-field">
          <Icon name="search" size={18} className="text-[var(--muted)]" />
          <input
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setShown(PAGE); }}
            placeholder={`Search ${categoryName.toLowerCase()}…`}
            aria-label={`Search within ${categoryName}`}
          />
          {q && (
            <button type="button" className="icon-btn" style={{ width: 30, height: 30, borderRadius: 9, border: 0 }} onClick={() => setQ("")} aria-label="Clear search">
              <Icon name="x" size={16} />
            </button>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{filtered.length} tools shown</p>

      {visible.length === 0 ? (
        <div className="card" style={{ padding: 32, textAlign: "center" }}>
          <p style={{ color: "var(--heading)", fontWeight: 700 }}>No tools match “{q}”</p>
          <p style={{ marginTop: 4 }}>Try a different keyword or clear the search to see all {items.length} tools.</p>
        </div>
      ) : (
        <div className="grid-tools">
          {visible.map((it) => (
            <Link key={it.id} href={`/tool/${it.id}`} className="card tool-card" style={{ ["--c" as string]: color }}>
              <span className="ico"><Icon name={it.icon} size={22} /></span>
              <h3>{highlight(it.name, tokens)}</h3>
              <p>{it.description}</p>
              <span className="foot">
                <span className="cat-label">{it.categoryName.replace(/ Tools$/, "")}</span>
                <Icon name="arrowright" size={17} className="arrow" />
              </span>
            </Link>
          ))}
        </div>
      )}

      {filtered.length > shown && (
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <button type="button" className="btn btn-ghost" onClick={() => setShown((s) => s + PAGE)}>
            Load more tools ({filtered.length - shown} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
