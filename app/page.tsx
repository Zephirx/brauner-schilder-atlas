import Link from "next/link";
import { Suche } from "@/components/Suche";
import { SchildListe } from "@/components/SchildKarte";
import { AdSlot } from "@/components/Werbung";
import { getAlleSchilder, getAutobahnen, getBundeslaender, getKurzListe } from "@/lib/schilder";

export default function Home() {
  const kurz = getKurzListe();
  const autobahnen = getAutobahnen();
  const laender = getBundeslaender().filter((b) => b.anzahl > 0);
  const anzahlPlatzhalter = getAlleSchilder().filter((s) => s.placeholder).length;

  return (
    <>
      <section className="py-4 sm:py-8">
        <h1 className="text-2xl font-bold leading-tight text-braun-800 sm:text-4xl">
          Was steht auf dem braunen Schild?
        </h1>
        <p className="mt-2 max-w-2xl text-stone-700">
          Der Atlas der touristischen Unterrichtungstafeln an deutschen Autobahnen: Finde heraus, was hinter einem Schild
          steckt – und ob sich der Abstecher lohnt.
        </p>
        <div className="mt-5 max-w-2xl">
          <Suche items={kurz} />
        </div>
        {anzahlPlatzhalter > 0 && (
          <p className="mt-3 text-xs text-amber-800">
            Hinweis: {anzahlPlatzhalter} von {kurz.length} Einträgen sind derzeit Platzhalter-Daten (Demo).
          </p>
        )}
      </section>

      <section aria-labelledby="h-autobahnen" className="mt-4">
        <div className="flex items-baseline justify-between">
          <h2 id="h-autobahnen" className="text-lg font-semibold">Nach Autobahn</h2>
          <Link href="/autobahn/" className="text-sm">Alle →</Link>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {autobahnen.map((a) => (
            <li key={a.slug}>
              <Link href={`/autobahn/${a.slug}/`} className="inline-flex items-center gap-1 rounded bg-blue-700 px-3 py-1.5 text-sm font-bold text-white no-underline hover:bg-blue-800">
                {a.name} <span className="font-normal opacity-80">({a.anzahl})</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="h-laender" className="mt-8">
        <div className="flex items-baseline justify-between">
          <h2 id="h-laender" className="text-lg font-semibold">Nach Bundesland</h2>
          <Link href="/bundesland/" className="text-sm">Alle →</Link>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {laender.map((b) => (
            <li key={b.slug}>
              <Link href={`/bundesland/${b.slug}/`} className="inline-block rounded border border-braun-200 bg-white px-3 py-1.5 text-sm no-underline hover:bg-braun-50">
                {b.name} <span className="text-stone-500">({b.anzahl})</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <AdSlot id="start-1" />

      <section aria-labelledby="h-karte" className="mt-4 rounded-lg border border-braun-200 bg-braun-50 p-5">
        <h2 id="h-karte" className="text-lg font-semibold">Alle Schilder auf der Karte</h2>
        <p className="mt-1 text-sm text-stone-700">Interaktive Karte mit allen erfassten Unterrichtungstafeln.</p>
        <Link href="/karte/" className="mt-3 inline-block rounded-lg bg-braun-600 px-4 py-2 font-semibold text-white no-underline hover:bg-braun-700">
          Karte öffnen
        </Link>
      </section>

      <section aria-labelledby="h-neu" className="mt-8">
        <h2 id="h-neu" className="mb-3 text-lg font-semibold">Einträge</h2>
        <SchildListe items={kurz.slice(0, 8)} />
        <p className="mt-4 text-sm">Fehlt ein Schild? <Link href="/schild-melden/">Jetzt melden</Link></p>
      </section>
    </>
  );
}
