import Link from "next/link";
import { SITE } from "@/lib/site";

const nav = [
  { href: "/karte/", label: "Karte" },
  { href: "/autobahn/", label: "Autobahnen" },
  { href: "/bundesland/", label: "Bundesländer" },
  { href: "/schild-melden/", label: "Schild melden" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-[1000] border-b border-braun-800 bg-braun-700 text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
        <Link href="/" className="flex items-center gap-2 py-1 font-bold no-underline">
          <span aria-hidden className="inline-block h-5 w-5 rounded-sm border-2 border-white bg-braun-500" />
          <span>{SITE.name}</span>
        </Link>
        <nav aria-label="Hauptnavigation" className="-mx-2 flex overflow-x-auto text-sm">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded px-2 py-2 no-underline hover:bg-braun-800">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
