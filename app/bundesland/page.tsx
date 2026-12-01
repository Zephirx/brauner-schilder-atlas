import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getBundeslaender } from "@/lib/schilder";

export const metadata: Metadata = {
  title: "Braune Schilder nach Bundesland",
  description: "Touristische Unterrichtungstafeln an Autobahnen in allen 16 Bundesländern.",
  alternates: { canonical: "/bundesland/" },
};

export default function BundeslandIndex() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Bundesländer", href: "/bundesland/" }]} />
      <h1 className="text-2xl font-bold text-braun-800">Bundesländer</h1>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {getBundeslaender().map((b) => (
          <li key={b.slug}>
            <Link href={`/bundesland/${b.slug}/`} className="flex items-center justify-between rounded-lg border border-stone-200 bg-white p-4 no-underline shadow-sm hover:border-braun-300">
              <span className="font-medium text-braun-800">{b.name}</span>
              <span className="text-sm text-stone-500">{b.anzahl} {b.anzahl === 1 ? "Schild" : "Schilder"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
