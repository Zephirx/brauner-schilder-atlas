import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MeldeFormular } from "@/components/MeldeFormular";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Schild melden",
  description: "Ein braunes Schild fehlt? Melde es mit Foto – wir prüfen und ergänzen den Atlas.",
  alternates: { canonical: "/schild-melden/" },
};

export default function Melden() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 sm:px-6 sm:pt-32">
      <Breadcrumbs items={[{ name: "Schild melden", href: "/schild-melden/" }]} />
      <h1 className="display mt-10 text-6xl sm:text-8xl">Schild melden</h1>
      <p className="mb-12 mt-5 max-w-xl text-lg text-fg-2">Rund 3.400 Tafeln, und jede hat eine Geschichte. Hilf uns, den Atlas zu vervollständigen – jede Meldung wird vor der Veröffentlichung geprüft.</p>
      <MeldeFormular endpoint={SITE.formEndpoint} />
    </div>
  );
}
