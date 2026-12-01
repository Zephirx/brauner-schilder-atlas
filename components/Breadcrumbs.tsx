import Link from "next/link";
import { absUrl } from "@/lib/site";
import { JsonLd } from "./JsonLd";

export function Breadcrumbs({ items, hell = false }: { items: { name: string; href: string }[]; hell?: boolean }) {
  const alle = [{ name: "Start", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Brotkrumen" className={`text-[13px] ${hell ? "text-white/75" : "text-fg-3"}`}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {alle.map((c, i) => (
            <li key={c.href} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden className="opacity-50">/</span>}
              {i < alle.length - 1
                ? <Link href={c.href} className={`no-underline hover:underline ${hell ? "text-white/85" : "text-fg-2"}`}>{c.name}</Link>
                : <span aria-current="page" className="line-clamp-1">{c.name}</span>}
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
