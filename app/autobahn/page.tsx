import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getAutobahnen } from "@/lib/schilder";

export const metadata: Metadata = {
  title: "Braune Schilder nach Autobahn",
  description: "Alle touristischen Unterrichtungstafeln, sortiert nach Autobahn – von A1 bis A99.",
  alternates: { canonical: "/autobahn/" },
};

export default function AutobahnIndex() {
  const liste = getAutobahnen();
  return (
    <>
      <Breadcrumbs items={[{ name: "Autobahnen", href: "/autobahn/" }]} />
      <h1 className="text-2xl font-bold text-braun-800">Autobahnen</h1>
      <p className="mt-1 text-stone-600">Autobahnen, für die bereits Einträge vorhanden sind.</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {liste.map((a) => (
          <li key={a.slug}>
            <Link href={`/autobahn/${a.slug}/`} className="flex items-center justify-between rounded-lg border border-stone-200 bg-white p-4 no-underline shadow-sm hover:border-braun-300">
              <span className="rounded bg-blue-700 px-2 py-0.5 font-bold text-white">{a.name}</span>
              <span className="text-sm text-stone-500">{a.anzahl} {a.anzahl === 1 ? "Schild" : "Schilder"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
