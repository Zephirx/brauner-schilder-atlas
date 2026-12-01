"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Logo } from "./Logo";
import { ThemeToggle } from "./Theme";
import { IconMenue, IconX } from "./Icons";

const NAV = [
  { href: "/#roadtrip", label: "Roadtrip" },
  { href: "/karte/", label: "Karte" },
  { href: "/autobahnen/", label: "Autobahnen" },
  { href: "/bundesland/", label: "Bundesländer" },
  { href: "/quiz/", label: "Quiz" },
];

export function Header() {
  const pfad = usePathname();
  const [offen, setOffen] = useState(false);
  const [gescrollt, setGescrollt] = useState(false);
  const istStart = pfad === "/";

  useEffect(() => {
    const on = () => setGescrollt(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOffen(false), [pfad]);
  useEffect(() => {
    document.body.style.overflow = offen ? "hidden" : "";
  }, [offen]);

  const transparent = istStart && !gescrollt && !offen;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[background,box-shadow,backdrop-filter] duration-500 ${transparent ? "bg-transparent" : "bg-bg/80 shadow-[0_1px_0_var(--line)] backdrop-blur-xl backdrop-saturate-150"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Hauptnavigation" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => {
            const aktiv = n.href !== "/#roadtrip" && pfad.startsWith(n.href.replace(/\/$/, ""));
            return (
              <Link key={n.href} href={n.href} aria-current={aktiv ? "page" : undefined}
                className={`relative rounded-full px-3.5 py-2 text-[14px] font-medium no-underline transition hover:bg-fg/[0.06] ${aktiv ? "text-fg" : "text-fg-2"}`}>
                {n.label}
                {aktiv && <span className="absolute inset-x-3.5 -bottom-0.5 h-[2px] rounded-full bg-gold" />}
              </Link>
            );
          })}
          <Link href="/schild-melden/" className="ml-2 rounded-full bg-fg px-4 py-2 text-[14px] font-semibold text-bg no-underline transition hover:opacity-90">
            Schild melden
          </Link>
          <ThemeToggle className="ml-1" />
        </nav>
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button type="button" onClick={() => setOffen((o) => !o)} aria-expanded={offen} aria-controls="mobilmenue"
            aria-label={offen ? "Menü schließen" : "Menü öffnen"} className="grid h-10 w-10 place-items-center rounded-full hover:bg-fg/[0.06]">
            {offen ? <IconX size={22} /> : <IconMenue size={22} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {offen && (
          <m.nav id="mobilmenue" aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col bg-bg px-6 pb-10 pt-6 md:hidden">
            <ul className="space-y-1">
              {NAV.map((n, i) => (
                <m.li key={n.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i + 0.05 }}>
                  <Link href={n.href} onClick={() => setOffen(false)} className="display block py-2 text-[44px] text-fg no-underline">
                    {n.label}
                  </Link>
                </m.li>
              ))}
            </ul>
            <Link href="/schild-melden/" onClick={() => setOffen(false)} className="mt-auto rounded-2xl bg-fg py-4 text-center text-lg font-semibold text-bg no-underline">
              Schild melden
            </Link>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
