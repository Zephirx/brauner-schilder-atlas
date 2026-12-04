import type { Metadata } from "next";
import Link from "next/link";
import { alleEintraege, eintragPfad, preisText } from "@/lib/data";
import { LAND_NAME } from "@/lib/schema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Alle Orgelpfeifen-Patenschaften nach Region",
  description: "Vollständige Liste aller Orgelpfeifen-Patenschaften im PatenAtlas, nach Land und Bundesland bzw. Kanton – auch ältere und beendete Aktionen.",
  alternates: { canonical: "/orgelpfeifen/" },
};

export default function Uebersicht() {
  const alle = alleEintraege();
  const gruppen = (["DE", "AT", "CH"] as const).map((land) => {
    const liste = alle.filter((e) => e.land === land);
    const regionen = [...new Set(liste.map((e) => e.bundesland ?? "ohne Angabe"))].sort((a, b) => a.localeCompare(b, "de"));
    return { land, regionen: regionen.map((r) => ({ name: r, eintraege: liste.filter((e) => (e.bundesland ?? "ohne Angabe") === r) })) };
  }).filter((g) => g.regionen.length);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8">
      <Breadcrumbs items={[{ name: "Orgelpfeifen", href: "/orgelpfeifen/" }]} />
      <h1 className="mt-6 text-4xl text-wald sm:text-5xl">Alle Orgelpfeifen-Patenschaften</h1>
      <p className="mt-4 max-w-2xl text-lg text-anthrazit-2">
        {alle.length} Einträge nach Region, einschließlich älterer und beendeter Aktionen. Zum Filtern nach Preis oder Urkunde nutzen Sie die <Link href="/#verzeichnis" className="text-wald underline">Suche auf der Startseite</Link>.
      </p>
      {gruppen.map((g) => (
        <section key={g.land} className="mt-14">
          <h2 className="border-b border-linie pb-3 text-3xl text-wald">{LAND_NAME[g.land]}</h2>
          <div className="mt-6 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {g.regionen.map((r) => (
              <div key={r.name}>
                <h3 className="kicker">{r.name}</h3>
                <ul className="mt-3 space-y-3">
                  {r.eintraege.map((e) => (
                    <li key={e.slug} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <Link href={eintragPfad(e)} className="font-serif text-lg text-wald">{e.kirche}, {e.ort}</Link>
                      <span className="flex items-center gap-2 text-sm text-anthrazit-2">{preisText(e)}<StatusBadge status={e.status} /></span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
