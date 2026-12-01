import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import KarteLazy from "@/components/KarteLazy";
import { SchildListe } from "@/components/SchildKarte";
import { AdSlot } from "@/components/Werbung";
import { getBundeslaender, getKurzListe, slugify } from "@/lib/schilder";

type Params = { params: Promise<{ land: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  // Alle 16 Länder erzeugen – auch ohne Einträge (mit Aufruf zum Melden)
  return getBundeslaender().map((b) => ({ land: b.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { land } = await params;
  const b = getBundeslaender().find((x) => x.slug === land);
  if (!b) return {};
  return {
    title: `Braune Schilder in ${b.name}`,
    description: `Touristische Unterrichtungstafeln an Autobahnen in ${b.name}: ${b.anzahl} Einträge mit Karte und Abstecher-Tipps.`,
    alternates: { canonical: `/bundesland/${b.slug}/` },
    robots: b.anzahl === 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function BundeslandPage({ params }: Params) {
  const slug = (await params).land;
  const b = getBundeslaender().find((x) => x.slug === slug);
  if (!b) notFound();
  const items = getKurzListe().filter((s) => slugify(s.bundesland) === slug);
  const autobahnen = [...new Set(items.map((s) => s.autobahn))];

  return (
    <>
      <Breadcrumbs items={[{ name: "Bundesländer", href: "/bundesland/" }, { name: b.name, href: `/bundesland/${b.slug}/` }]} />
      <h1 className="text-2xl font-bold text-braun-800">Braune Schilder in {b.name}</h1>
      <p className="mt-1 text-stone-600">
        {b.anzahl} {b.anzahl === 1 ? "Eintrag" : "Einträge"}
        {autobahnen.length > 0 && <> an {autobahnen.map((a, i) => (
          <span key={a}>{i > 0 && ", "}<Link href={`/autobahn/${slugify(a)}/`}>{a}</Link></span>
        ))}</>}
      </p>
      {items.length > 0 ? (
        <>
          <div className="mt-5"><KarteLazy items={items} className="h-[45vh] min-h-[300px]" /></div>
          <AdSlot id={`land-${b.slug}`} />
          <SchildListe items={items} />
        </>
      ) : (
        <p className="mt-6 rounded-lg border border-stone-200 bg-white p-4">
          Für {b.name} gibt es noch keine Einträge. <Link href="/schild-melden/">Kennst du ein Schild? Jetzt melden.</Link>
        </p>
      )}
    </>
  );
}
