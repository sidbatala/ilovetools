import Link from "next/link";
import { Icon } from "./Icon";
import { categoryMap } from "@/lib/categories";
import type { Category, Tool } from "@/lib/types";

export function ToolCard({ tool }: { tool: Tool }) {
  const cat = categoryMap[tool.category];
  return (
    <Link href={`/tool/${tool.slug}`} className="card tool-card" style={{ ["--c" as string]: cat.color }}>
      <span className="ico"><Icon name={tool.icon} size={22} /></span>
      {tool.isNew && <span className="tag-new">New</span>}
      <h3>{tool.name}</h3>
      <p>{tool.description}</p>
      <span className="foot">
        <span className="cat-label">{cat.short}</span>
        <Icon name="arrowright" size={17} className="arrow" />
      </span>
    </Link>
  );
}

export function CategoryCard({ category, count }: { category: Category; count: number }) {
  return (
    <Link href={`/category/${category.slug}`} className="card cat-card" style={{ ["--c" as string]: category.color }}>
      <span className="ico"><Icon name={category.icon} size={22} /></span>
      <h3>{category.name}</h3>
      <p>{category.blurb}</p>
      <span className="count">
        <span>{count} tools</span>
        <Icon name="arrowright" size={17} className="arrow" />
      </span>
    </Link>
  );
}
