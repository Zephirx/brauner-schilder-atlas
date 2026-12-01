"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import type { SchildKurz } from "@/lib/schilder";
import { AutobahnBadge } from "./SchildKarte";
import { PlatzhalterBadge } from "./PlatzhalterHinweis";

function norm(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");
}

export function Suche({ items }: { items: SchildKurz[] }) {
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q);

  const index = useMemo(
    () => items.map((s) => ({ s, text: norm([s.title, s.autobahn, s.autobahn.replace(/^A/, "A "), s.ort, s.bundesland, s.richtung, s.kategorie].join(" ")) })),
    [items],
  );

  const treffer = useMemo(() => {
    const terms = norm(dq.trim()).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return index.filter(({ text, s }) =>
      terms.every((t) =>
        // "a1" soll A1 finden, aber nicht A10/A11
        /^a\d+$/.test(t) ? norm(s.autobahn) === t : text.includes(t),
      ),
    ).map(({ s }) => s);
  }, [dq, index]);

  return (
    <div role="search">
      <label htmlFor="suche" className="sr-only">Suche nach Autobahn, Ort oder Sehenswürdigkeit</label>
      <input id="suche" type="search" value={q} onChange={(e) => setQ(e.target.value)}
        placeholder="z. B. A7, Beispielort 03, Bayern …" autoComplete="off" enterKeyHint="search"
        className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-base shadow-sm outline-none focus:border-braun-500 focus:ring-2 focus:ring-braun-200" />
      {q.trim() && (
        <div aria-live="polite" className="mt-3">
          <p className="mb-2 text-sm text-stone-600">{treffer.length} {treffer.length === 1 ? "Treffer" : "Treffer"}</p>
          <ul className="divide-y divide-stone-100 overflow-hidden rounded-lg border border-stone-200 bg-white">
            {treffer.slice(0, 30).map((s) => (
              <li key={s.slug}>
                <Link href={`/schild/${s.slug}/`} className="flex items-center gap-3 px-4 py-3 no-underline hover:bg-braun-50">
                  <AutobahnBadge name={s.autobahn} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-braun-800">{s.title}</span>
                    <span className="block truncate text-xs text-stone-500">{s.ort} · {s.bundesland} · {s.richtung}</span>
                  </span>
                  {s.placeholder && <PlatzhalterBadge />}
                </Link>
              </li>
            ))}
            {!treffer.length && <li className="px-4 py-3 text-sm text-stone-500">Nichts gefunden. <Link href="/schild-melden/">Schild melden?</Link></li>}
          </ul>
        </div>
      )}
    </div>
  );
}
