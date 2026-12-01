import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MeldeFormular } from "@/components/MeldeFormular";
import { BUNDESLAENDER } from "@/lib/schilder";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Schild melden",
  description: "Du kennst ein braunes Schild, das hier fehlt? Melde es mit Foto – wir prüfen und ergänzen den Eintrag.",
  alternates: { canonical: "/schild-melden/" },
};

export default function MeldenPage() {
  return (
    <div className="max-w-2xl">
      <Breadcrumbs items={[{ name: "Schild melden", href: "/schild-melden/" }]} />
      <h1 className="text-2xl font-bold text-braun-800">Schild melden</h1>
      <p className="mb-6 mt-1 text-stone-600">
        Fehlt ein Schild oder hast du ein eigenes Foto? Jede Meldung wird vor der Veröffentlichung geprüft.
      </p>
      <MeldeFormular endpoint={SITE.formEndpoint} bundeslaender={BUNDESLAENDER} />
    </div>
  );
}
