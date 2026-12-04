import Link from "next/link";
import { Pfeifen } from "./Pfeifen";

const NAV = [
  { href: "/#verzeichnis", label: "Verzeichnis", kurz: "Suchen" },
  { href: "/orgelpfeife-verschenken/", label: "Verschenken", kurz: "Verschenken" },
  { href: "/patenschaft-melden/", label: "Patenschaft melden", kurz: "Melden" },
];

export function Header() {
  return (
    <header className="border-b border-linie bg-creme/95 backdrop-blur supports-[backdrop-filter]:bg-creme/80 sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
        <Link href="/" className="group flex items-center gap-2.5 no-underline" aria-label="PatenAtlas – zur Startseite">
          <Pfeifen seed="logo" anzahl={5} className="hidden h-7 w-9 min-[400px]:block" />
          <span className="font-serif text-xl text-wald">Paten<span className="text-messing-dunkel">Atlas</span></span>
        </Link>
        <nav aria-label="Hauptnavigation">
          <ul className="flex items-center gap-0 text-sm sm:gap-4">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="whitespace-nowrap rounded px-1.5 py-1.5 sm:px-2 text-anthrazit-2 no-underline transition hover:text-wald"><span className="sm:hidden">{n.kurz}</span><span className="hidden sm:inline">{n.label}</span></Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
