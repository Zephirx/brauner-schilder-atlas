import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import KarteLazy from "@/components/KarteLazy";
import { SchildListe } from "@/components/SchildKarte";
import { AdSlot } from "@/components/Werbung";
import { getAutobahnen, getKurzListe, getSchilderAutobahn, slugify } from "@/lib/schilder";
import { absUrl } from "@/lib/site";

type Params = { params: Promise<{ autobahn: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return getAutobahnen().map((a) => ({ autobahn: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { autobahn } = await params;
  const a = getAutobahnen().find((x) => x.slug === autobahn);
  if (!a) return {};
  return {
    title: `Braune Schilder an der ${a.name}`,
    description: `Alle touristischen Unterrichtungstafeln an der ${a.name}: ${a.anzahl} Einträge mit Fahrtrichtung, Abschnitt, Karte und Abstecher-Tipps.`,
    alternates: { canonical: `/autobahn/${a.slug}/` },
  };
}

export default async function AutobahnPage({ params }: Params) {
  const slug = (await params).autobahn;
  const a = getAutobahnen().find((x) => x.slug === slug);
  if (!a) notFound();
  const items = getKurzListe().filter((s) => slugify(s.autobahn) === slug);
  const richtungen = [...new Set(getSchilderAutobahn(slug).map((s) => s.richtung))];

  return (
    <>
      <Breadcrumbs items={[{ name: "Autobahnen", href: "/autobahn/" }, { name: a.name, href: `/autobahn/${a.slug}/` }]} />
      <h1 className="text-2xl font-bold text-braun-800">Braune Schilder an der {a.name}</h1>
      <p className="mt-1 text-stone-600">{a.anzahl} {a.anzahl === 1 ? "Eintrag" : "Einträge"} · Fahrtrichtungen: {richtungen.join(", ")}</p>
      <div className="mt-5"><KarteLazy items={items} className="h-[45vh] min-h-[300px]" /></div>
      <AdSlot id={`autobahn-${a.slug}`} />
      {richtungen.map((r) => (
        <section key={r} className="mt-6">
          <h2 className="mb-3 text-lg font-semibold">{r}</h2>
          <SchildListe items={items.filter((s) => s.richtung === r)} />
        </section>
      ))}
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: `Braune Schilder an der ${a.name}`,
        itemListElement: items.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(`/schild/${s.slug}/`), name: s.title })),
      }} />
    </>
  );
}
