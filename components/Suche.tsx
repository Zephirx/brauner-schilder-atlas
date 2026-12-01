"use client";

import Fuse from "fuse.js";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Kategorie } from "@/lib/schema";
import { AutobahnBadge } from "./AutobahnBadge";
import { IconPin, IconSuche, KategorieIcon } from "./Icons";

export type SuchEintrag = { id: string; pfad: string; titel: string; ort: string; autobahn: string; bundesland: string; kategorie: Kategorie; schildtext: string };
type Vorschlag =
  | { typ: "schild"; key: string; href: string; s: SuchEintrag }
  | { typ: "autobahn"; key: string; href: string; name: string; anzahl: number }
  | { typ: "land"; key: string; href: string; name: string; anzahl: number };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");

export function Suche({ items, autobahnen, laender, gross = false }: {
  items: SuchEintrag[];
  autobahnen: { name: string; slug: string; anzahl: number }[];
  laender: { name: string; slug: string; anzahl: number }[];
  gross?: boolean;
}) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [offen, setOffen] = useState(false);
  const [aktiv, setAktiv] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  const fuse = useMemo(() => new Fuse(items, {
    keys: [{ name: "titel", weight: 3 }, { name: "ort", weight: 2 }, { name: "schildtext", weight: 1.5 }, { name: "bundesland", weight: 1 }, { name: "autobahn", weight: 1 }],
    threshold: 0.36, ignoreLocation: true, minMatchCharLength: 2,
    getFn: (obj, path) => { const v = Fuse.config.getFn(obj, path); return typeof v === "string" ? norm(v) : v; },
  }), [items]);

  const vorschlaege: Vorschlag[] = useMemo(() => {
    const t = norm(q.trim());
    if (t.length < 1) return [];
    const out: Vorschlag[] = [];
    const abMatch = t.match(/^a\s*(\d{1,3})$/) ?? t.match(/^(\d{1,3})$/);
    if (abMatch) {
      autobahnen.filter((a) => a.name.slice(1).startsWith(abMatch[1])).slice(0, 4)
        .forEach((a) => out.push({ typ: "autobahn", key: "a" + a.slug, href: `/${a.slug}/`, name: a.name, anzahl: a.anzahl }));
    }
    laender.filter((l) => l.anzahl > 0 && norm(l.name).includes(t)).slice(0, 2)
      .forEach((l) => out.push({ typ: "land", key: "l" + l.slug, href: `/bundesland/${l.slug}/`, name: l.name, anzahl: l.anzahl }));
    const treffer = abMatch
      ? items.filter((s) => norm(s.autobahn) === "a" + abMatch[1]).slice(0, 6)
      : fuse.search(t, { limit: 7 }).map((r) => r.item);
    treffer.forEach((s) => out.push({ typ: "schild", key: s.id, href: s.pfad, s }));
    return out.slice(0, 9);
  }, [q, fuse, items, autobahnen, laender]);

  useEffect(() => setAktiv(0), [q]);
  useEffect(() => {
    const klick = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOffen(false); };
    document.addEventListener("mousedown", klick);
    return () => document.removeEventListener("mousedown", klick);
  }, []);

  function tasten(e: React.KeyboardEvent) {
    if (!vorschlaege.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setOffen(true); setAktiv((a) => (a + 1) % vorschlaege.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((a) => (a - 1 + vorschlaege.length) % vorschlaege.length); }
    else if (e.key === "Enter") { e.preventDefault(); router.push(vorschlaege[aktiv].href); }
    else if (e.key === "Escape") setOffen(false);
  }

  const zeigen = offen && q.trim().length > 0;

  return (
    <div ref={boxRef} className="relative" role="search">
      <label htmlFor={id} className="sr-only">Suche nach Schild, Ort oder Autobahn</label>
      <div className={`flex items-center gap-3 rounded-full border border-line bg-card/95 pl-5 pr-2 shadow-[0_18px_50px_-20px_rgb(var(--shadow)/0.45)] backdrop-blur transition focus-within:border-gold/70 focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--gold)_22%,transparent),0_18px_50px_-20px_rgb(var(--shadow)/0.45)] ${gross ? "h-16" : "h-12"}`}>
        <IconSuche size={gross ? 22 : 18} className="shrink-0 text-fg-3" />
        <input id={id} type="search" value={q} autoComplete="off" spellCheck={false} enterKeyHint="search"
          role="combobox" aria-expanded={zeigen} aria-controls={`${id}-liste`} aria-autocomplete="list"
          aria-activedescendant={zeigen && vorschlaege[aktiv] ? `${id}-${vorschlaege[aktiv].key}` : undefined}
          onChange={(e) => { setQ(e.target.value); setOffen(true); }} onFocus={() => setOffen(true)} onKeyDown={tasten}
          placeholder="Wartburg, A7, Lübeck, Bayern …"
          className={`min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-fg-3 [&::-webkit-search-cancel-button]:hidden ${gross ? "text-[17px] sm:text-lg" : "text-base"}`} />
        <button type="button" onClick={() => vorschlaege[0] && router.push(vorschlaege[aktiv]?.href ?? vorschlaege[0].href)}
          className={`shrink-0 rounded-full bg-fg font-semibold text-bg transition hover:opacity-90 ${gross ? "h-12 px-6 text-[15px]" : "h-9 px-4 text-sm"}`}>
          Suchen
        </button>
      </div>

      {zeigen && (
        <ul id={`${id}-liste`} role="listbox" aria-label="Vorschläge"
          className="einblenden absolute inset-x-0 top-[calc(100%+10px)] z-30 max-h-[min(70vh,480px)] overflow-auto rounded-3xl border border-line bg-card p-2 text-left shadow-[0_30px_80px_-30px_rgb(var(--shadow)/0.6)]">
          {vorschlaege.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-fg-2">
              Kein Treffer für „{q}“. <a href="/schild-melden/" className="font-medium text-gold-fg">Schild melden?</a>
            </li>
          )}
          {vorschlaege.map((v, i) => (
            <li key={v.key} id={`${id}-${v.key}`} role="option" aria-selected={i === aktiv}>
              <a href={v.href} onMouseEnter={() => setAktiv(i)}
                className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 no-underline transition ${i === aktiv ? "bg-bg-2" : ""}`}>
                {v.typ === "schild" && (<>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-erde text-creme dark:bg-[#4a2e19]"><KategorieIcon kategorie={v.s.kategorie} size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-fg">{v.s.titel}</span>
                    <span className="block truncate text-xs text-fg-3">{v.s.ort} · {v.s.bundesland}</span>
                  </span>
                  <AutobahnBadge name={v.s.autobahn} size="sm" />
                </>)}
                {v.typ === "autobahn" && (<>
                  <AutobahnBadge name={v.name} size="md" className="ml-1" />
                  <span className="flex-1 font-medium text-fg">Alle Schilder an der {v.name}</span>
                  <span className="text-xs text-fg-3">{v.anzahl}</span>
                </>)}
                {v.typ === "land" && (<>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-bg-2 text-fg-2"><IconPin size={18} /></span>
                  <span className="flex-1 font-medium text-fg">{v.name}</span>
                  <span className="text-xs text-fg-3">{v.anzahl} Schilder</span>
                </>)}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
