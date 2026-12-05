import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AutobahnBadge } from "@/components/AutobahnBadge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { KategorieIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Motion";
import { UngeprueftBadge } from "@/components/StatusBadge";
import { AdSlot, MietwagenBox } from "@/components/Werbung";
import { autobahnen, landPfad, schildPfad, schilderAnAutobahn } from "@/lib/data";
import { KATEGORIE_INFO } from "@/lib/kategorien";
import { absUrl } from "@/lib/site";

type Params = { params: Promise<{ autobahn: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => autobahnen().map((a) => ({ autobahn: a.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { autobahn } = await params;
  const a = autobahnen().find((x) => x.slug === autobahn);
  if (!a) return {};
  return {
    title: `Braune Schilder an der ${a.name}`,
    description: `Alle ${a.anzahl} erfassten touristischen Unterrichtungstafeln an der ${a.name} (${a.laender.join(", ")}) – mit Kilometer, Fahrtrichtung und Abstecher-Check.`,
    alternates: { canonical: `/${a.slug}/` },
  };
}

export default async function AutobahnSeite({ params }: Params) {
  const { autobahn } = await params;
  const a = autobahnen().find((x) => x.slug === autobahn);
  if (!a) notFound();
  const liste = schilderAnAutobahn(a.name);
  const mitKm = liste.filter((s) => s.tafeln.length).sort((x, y) => x.tafeln[0].km - y.tafeln[0].km);
  const ohneKm = liste.filter((s) => !s.tafeln.length);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <Breadcrumbs items={[{ name: "Autobahnen", href: "/autobahnen/" }, { name: a.name, href: `/${a.slug}/` }]} />
      <header className="mt-10 flex flex-col gap-8 border-b border-line pb-12 md:flex-row md:items-end md:justify-between">
        <div className="flex items-end gap-6">
          <AutobahnBadge name={a.name} size="xl" className="!h-24 !min-w-[128px] !rounded-2xl !text-[56px] !ring-[5px]" />
          <div>
            <p className="kicker">Braune Schilder an der</p>
            <h1 className="display mt-2 text-6xl sm:text-8xl">{a.name}</h1>
          </div>
        </div>
        <p className="max-w-sm text-fg-2">
          {a.anzahl} {a.anzahl === 1 ? "Tafel" : "Tafeln"} erfasst · durch {a.laender.map((l, i) => <span key={l}>{i > 0 && ", "}<Link href={landPfad(l)} className="text-fg">{l}</Link></span>)}
        </p>
      </header>

      {mitKm.length > 0 && (
        <section aria-label="Streckenverlauf" className="relative mt-14">
          <p className="kicker mb-8">Streckenverlauf nach Kilometer</p>
          <ol className="relative">
            <span aria-hidden className="absolute bottom-2 left-[61px] top-2 w-[6px] rounded-full bg-fg/85 dark:bg-fg/20 sm:left-[85px]" />
            <span aria-hidden className="absolute bottom-2 left-[63.5px] top-2 w-px bg-[repeating-linear-gradient(to_bottom,var(--gold)_0_10px,transparent_10px_20px)] sm:left-[87.5px]" />
            {mitKm.map((s, i) => (
              <Reveal as="li" key={s.id} delay={Math.min(i, 6) * 0.04} className="relative flex items-center gap-4 py-2.5 sm:gap-6">
                <span className="w-[30px] shrink-0 text-right text-[11px] font-semibold tabular-nums text-fg-3 sm:w-[46px] sm:text-xs">{Math.round(s.tafeln[0].km)}</span>
                <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-[3px] border-bg bg-erde text-creme dark:bg-[#5a371d]"><KategorieIcon kategorie={s.kategorie} size={16} /></span>
                <Link href={schildPfad(s)} className="karte heb group flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 no-underline">
                  <span className="min-w-0 flex-1">
                    <span className="serif block truncate text-lg font-semibold text-fg sm:text-xl">{s.titel}</span>
                    <span className="block truncate text-[13px] text-fg-3">{KATEGORIE_INFO[s.kategorie].label} · {s.ort} · {s.tafeln.map((t) => `km ${String(t.km).replace(".", ",")}${t.richtung ? ` (${t.richtung.replace("Richtung ", "")})` : ""}`).join(", ")}</span>
                  </span>
                  {s.status === "ungeprüft" && <UngeprueftBadge />}
                </Link>
              </Reveal>
            ))}
          </ol>
        </section>
      )}

      {ohneKm.length > 0 && (
        <section className="mt-14">
          <p className="kicker mb-5">Ohne Kilometerangabe (ungeprüft)</p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {ohneKm.map((s) => (
              <li key={s.id}><Link href={schildPfad(s)} className="karte heb flex items-center gap-4 p-4 no-underline">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-erde text-creme dark:bg-[#4a2e19]"><KategorieIcon kategorie={s.kategorie} size={20} /></span>
                <span className="min-w-0"><span className="serif block truncate text-lg font-semibold text-fg">{s.titel}</span><span className="text-[13px] text-fg-3">{s.ort}</span></span>
              </Link></li>
            ))}
          </ul>
        </section>
      )}
      <MietwagenBox className="mt-16" text={`Mit dem Mietwagen über die ${a.name}? Angebote vieler Anbieter vergleichen.`} />
      <AdSlot id={`autobahn-${a.slug}`} className="mt-6" />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: `Braune Schilder an der ${a.name}`,
        itemListElement: liste.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(schildPfad(s)), name: s.titel })),
      }} />
    </div>
  );
}
