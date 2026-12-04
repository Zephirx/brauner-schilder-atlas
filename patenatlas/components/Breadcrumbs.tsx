import Link from "next/link";
import { absUrl } from "@/lib/site";
import { JsonLd } from "./JsonLd";

export function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  const alle = [{ name: "Start", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Brotkrumen" className="text-[13px] text-anthrazit-2">
        <ol className="flex flex-wrap items-center gap-1.5">
          {alle.map((c, i) => (
            <li key={c.href} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden className="text-messing">/</span>}
              {i < alle.length - 1
                ? <Link href={c.href} className="text-anthrazit-2 no-underline hover:underline">{c.name}</Link>
                : <span aria-current="page">{c.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: alle.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absUrl(c.href) })),
      }} />
    </>
  );
}
