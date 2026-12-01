import Link from "next/link";
import { SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 text-sm text-stone-600 sm:grid-cols-3">
        <div>
          <p className="font-semibold text-stone-800">{SITE.name}</p>
          <p className="mt-1">Unabhängiges Verzeichnis. Keine amtliche Quelle. Angaben ohne Gewähr.</p>
        </div>
        <ul className="space-y-1">
          <li><Link href="/autobahn/">Alle Autobahnen</Link></li>
          <li><Link href="/bundesland/">Alle Bundesländer</Link></li>
          <li><Link href="/karte/">Karte</Link></li>
          <li><Link href="/schild-melden/">Schild melden</Link></li>
        </ul>
        <ul className="space-y-1">
          <li><Link href="/impressum/">Impressum</Link></li>
          <li><Link href="/datenschutz/">Datenschutz</Link></li>
          <li>Kartendaten © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap-Mitwirkende</a></li>
        </ul>
      </div>
    </footer>
  );
}
