import Link from "next/link";
import { absUrl } from "@/lib/site";
import { JsonLd } from "./JsonLd";

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ name: "Start", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Brotkrumen" className="mb-4 text-sm text-stone-500">
        <ol className="flex flex-wrap gap-1">
          {all.map((c, i) => (
            <li key={c.href} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden>›</span>}
              {i < all.length - 1 ? <Link href={c.href}>{c.name}</Link> : <span aria-current="page" className="text-stone-700">{c.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absUrl(c.href) })),
      }} />
    </>
  );
}
