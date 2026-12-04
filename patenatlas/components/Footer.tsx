import Link from "next/link";
import { SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-linie bg-wald text-creme/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-3">
        <div>
          <p className="font-serif text-2xl text-creme">Paten<span className="text-messing">Atlas</span></p>
          <p className="mt-3 text-sm leading-relaxed">
            Ein unabhängiges Verzeichnis von Orgelpfeifen-Patenschaften in Deutschland, Österreich und der Schweiz.
          </p>
        </div>
        <div className="text-sm leading-relaxed">
          <p className="kicker !text-messing">Wichtig</p>
          <p className="mt-3">
            {SITE.name} nimmt kein Geld an. Spenden gehen direkt an die Gemeinde oder ihren Förderverein. Bankdaten finden Sie nur auf der offiziellen Seite.
          </p>
        </div>
        <nav aria-label="Fußzeile" className="text-sm">
          <p className="kicker !text-messing">Seiten</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/#verzeichnis" className="text-creme/80 hover:text-creme">Verzeichnis</Link></li>
            <li><Link href="/orgelpfeife-verschenken/" className="text-creme/80 hover:text-creme">Orgelpfeife verschenken</Link></li>
            <li><Link href="/patenschaft-melden/" className="text-creme/80 hover:text-creme">Patenschaft melden oder korrigieren</Link></li>
            <li><Link href="/impressum/" className="text-creme/80 hover:text-creme">Impressum &amp; Datenschutz</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
