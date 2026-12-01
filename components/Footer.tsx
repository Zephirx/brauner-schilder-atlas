import Link from "next/link";
import { Logo } from "./Logo";
import { ConsentLink } from "./Consent";
import { autobahnen } from "@/lib/data";

export function Footer() {
  const top = autobahnen().sort((a, b) => b.anzahl - a.anzahl).slice(0, 8);
  return (
    <footer className="relative mt-32 overflow-hidden bg-erde text-creme dark:bg-[#0f0b07]">
      <svg aria-hidden className="absolute inset-x-0 top-0 h-6 w-full text-bg" viewBox="0 0 1200 24" preserveAspectRatio="none">
        <path d="M0 0h1200v6C900 22 300 22 0 6z" fill="currentColor" />
      </svg>
      <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-10 pt-20 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div className="[&_*]:!text-creme [&_.text-gold-fg]:!text-gold">
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-creme/70">
            Ein unabhängiges Verzeichnis der touristischen Unterrichtungstafeln an deutschen Autobahnen.
          </p>
          <p className="mt-3 max-w-sm rounded-xl border border-creme/15 px-3 py-2 text-xs leading-relaxed text-creme/60">
            Keine amtliche Quelle. Angaben ohne Gewähr – Einträge mit „ungeprüft“ sind noch nicht bestätigt.
          </p>
        </div>
        <div>
          <p className="kicker !text-gold">Entdecken</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[["/karte/", "Karte"], ["/#roadtrip", "Roadtrip planen"], ["/quiz/", "Quiz"], ["/autobahnen/", "Alle Autobahnen"], ["/bundesland/", "Alle Bundesländer"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="text-creme/80 no-underline hover:text-creme">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="kicker !text-gold">Autobahnen</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            {top.map((a) => (
              <li key={a.slug}><Link href={`/${a.slug}/`} className="text-creme/80 no-underline hover:text-creme">{a.name} <span className="text-creme/60">({a.anzahl})</span></Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="kicker !text-gold">Projekt</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[["/schild-melden/", "Schild melden"], ["/impressum/", "Impressum"], ["/datenschutz/", "Datenschutz"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="text-creme/80 no-underline hover:text-creme">{l}</Link></li>
            ))}
            <li><ConsentLink className="text-left text-creme/80 hover:text-creme" /></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 border-t border-creme/10 px-4 py-6 text-xs text-creme/50 sm:px-6 lg:px-8">
        <span>Kartendaten © OpenStreetMap-Mitwirkende · Kartenstil OpenFreeMap</span>
        <span>Texte: eigene Beschreibungen · Fotos nur mit freier Lizenz</span>
      </div>
    </footer>
  );
}
