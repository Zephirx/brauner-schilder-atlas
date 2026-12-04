import Link from "next/link";
import { Pfeifen } from "./Pfeifen";

const NAV = [
  { href: "/#verzeichnis", label: "Verzeichnis" },
  { href: "/orgelpfeife-verschenken/", label: "Verschenken" },
  { href: "/patenschaft-melden/", label: "Patenschaft melden" },
];

export function Header() {
  return (
    <header className="border-b border-linie bg-creme/95 backdrop-blur supports-[backdrop-filter]:bg-creme/80 sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5">
        <Link href="/" className="group flex items-center gap-2.5 no-underline" aria-label="PatenAtlas – zur Startseite">
          <Pfeifen seed="logo" anzahl={5} className="h-7 w-9" />
          <span className="font-serif text-xl text-wald">Paten<span className="text-messing-dunkel">Atlas</span></span>
        </Link>
        <nav aria-label="Hauptnavigation">
          <ul className="flex items-center gap-1 text-sm sm:gap-4">
            {NAV.map((n) => (
              <li key={n.href} className={n.href === "/#verzeichnis" ? "hidden sm:block" : ""}>
                <Link href={n.href} className="rounded px-2 py-1.5 text-anthrazit-2 no-underline transition hover:text-wald">{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
