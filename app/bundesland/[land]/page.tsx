import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AutobahnBadge } from "@/components/AutobahnBadge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Reveal } from "@/components/Motion";
import { SchildCard } from "@/components/SchildCard";
import { AdSlot } from "@/components/Werbung";
import { bundeslaender, kurzListe, landAusSlug, schilderInLand } from "@/lib/data";

type Params = { params: Promise<{ land: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => bundeslaender().map((b) => ({ land: b.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { land } = await params;
  const name = landAusSlug(land);
  if (!name) return {};
  const n = schilderInLand(land).length;
  return {
    title: `Braune Schilder in ${name}`,
    description: `${n} touristische Unterrichtungstafeln an Autobahnen mit Ziel in ${name} – mit Karte, Kilometer und Abstecher-Check.`,
    alternates: { canonical: `/bundesland/${land}/` },
  };
}

export default async function Land({ params }: Params) {
  const { land } = await params;
  const name = landAusSlug(land);
  if (!name) notFound();
  const liste = kurzListe(schilderInLand(land));
  const abs = [...new Set(liste.map((s) => s.autobahn))];
  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <Breadcrumbs items={[{ name: "Bundesländer", href: "/bundesland/" }, { name, href: `/bundesland/${land}/` }]} />
      <p className="kicker mt-10">Braune Schilder in</p>
      <h1 className="display mt-3 text-6xl sm:text-8xl">{name}</h1>
      <div className="mt-6 flex flex-wrap items-center gap-2 text-fg-2">
        <span>{liste.length} {liste.length === 1 ? "Ziel" : "Ziele"} an</span>
        {abs.map((a) => <Link key={a} href={`/${a.toLowerCase()}/`} aria-label={`Autobahn ${a}`}><AutobahnBadge name={a} size="md" /></Link>)}
      </div>
      <Reveal className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {liste.map((s) => <SchildCard key={s.id} s={s} />)}
      </Reveal>
      <AdSlot id={`land-${land}`} className="mt-16" />
    </div>
  );
}
