import type { Metadata } from "next";
import Link from "next/link";
import { AutobahnBadge } from "@/components/AutobahnBadge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Reveal } from "@/components/Motion";
import { autobahnen } from "@/lib/data";

export const metadata: Metadata = {
  title: "Alle Autobahnen mit braunen Schildern",
  description: "Touristische Unterrichtungstafeln nach Autobahn sortiert – von der A1 bis zur A115.",
  alternates: { canonical: "/autobahnen/" },
};

export default function Autobahnen() {
  const liste = autobahnen();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <Breadcrumbs items={[{ name: "Autobahnen", href: "/autobahnen/" }]} />
      <h1 className="display mt-10 text-6xl sm:text-8xl">Autobahnen</h1>
      <p className="mt-5 max-w-xl text-lg text-fg-2">{liste.length} Autobahnen mit erfassten Tafeln. Tippe auf eine Nummer für den Streckenverlauf.</p>
      <Reveal className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {liste.map((a) => (
          <Link key={a.slug} href={`/${a.slug}/`} className="karte heb flex flex-col gap-6 p-6 no-underline">
            <AutobahnBadge name={a.name} size="xl" />
            <span>
              <span className="serif block text-2xl font-semibold text-fg">{a.anzahl} {a.anzahl === 1 ? "Schild" : "Schilder"}</span>
              <span className="mt-1 block text-sm text-fg-3">{a.laender.join(" · ")}</span>
            </span>
          </Link>
        ))}
      </Reveal>
    </div>
  );
}
