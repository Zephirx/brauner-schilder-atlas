import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { IconPfeil } from "@/components/Icons";
import { Reveal } from "@/components/Motion";
import { bundeslaender } from "@/lib/data";

export const metadata: Metadata = {
  title: "Braune Schilder nach Bundesland",
  description: "Touristische Unterrichtungstafeln an Autobahnen in allen 16 Bundesländern.",
  alternates: { canonical: "/bundesland/" },
};

export default function Laender() {
  const liste = bundeslaender();
  const max = Math.max(...liste.map((l) => l.anzahl));
  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <Breadcrumbs items={[{ name: "Bundesländer", href: "/bundesland/" }]} />
      <h1 className="display mt-10 text-6xl sm:text-8xl">Bundesländer</h1>
      <Reveal className="mt-12 divide-y divide-line border-y border-line">
        {liste.map((l) => (
          <Link key={l.slug} href={`/bundesland/${l.slug}/`} className="group grid grid-cols-[1fr_auto] items-center gap-4 py-5 no-underline sm:grid-cols-[280px_1fr_auto]">
            <span className="serif text-2xl font-semibold text-fg transition group-hover:translate-x-1">{l.name}</span>
            <span className="hidden h-2 overflow-hidden rounded-full bg-bg-2 sm:block"><span className="block h-full rounded-full bg-gold" style={{ width: `${(l.anzahl / max) * 100}%` }} /></span>
            <span className="flex items-center gap-3 text-sm tabular-nums text-fg-2">{l.anzahl} <IconPfeil size={16} className="text-fg-3 transition group-hover:translate-x-1" /></span>
          </Link>
        ))}
      </Reveal>
    </div>
  );
}
