import Link from "next/link";
import type { SchildKurz } from "@/lib/schilder";
import { PlatzhalterBadge } from "./PlatzhalterHinweis";

export function AutobahnBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex min-w-10 items-center justify-center rounded bg-blue-700 px-1.5 py-0.5 text-xs font-bold text-white">
      {name}
    </span>
  );
}

export function SchildKarte({ s, extra }: { s: SchildKurz; extra?: string }) {
  return (
    <li>
      <Link href={`/schild/${s.slug}/`}
        className="block h-full rounded-lg border border-stone-200 bg-white p-4 no-underline shadow-sm transition hover:border-braun-300 hover:shadow">
        <div className="flex flex-wrap items-center gap-2">
          <AutobahnBadge name={s.autobahn} />
          <span className="text-xs text-stone-500">{s.richtung}</span>
          {s.placeholder && <PlatzhalterBadge />}
        </div>
        <p className="mt-2 font-semibold text-braun-800">{s.title}</p>
        <p className="text-sm text-stone-600">
          {s.ort} · {s.bundesland} · {s.kategorie}{extra ? ` · ${extra}` : ""}
        </p>
      </Link>
    </li>
  );
}

export function SchildListe({ items }: { items: SchildKurz[] }) {
  if (!items.length) return <p className="text-stone-500">Noch keine Einträge.</p>;
  return <ul className="grid gap-3 sm:grid-cols-2">{items.map((s) => <SchildKarte key={s.slug} s={s} />)}</ul>;
}
