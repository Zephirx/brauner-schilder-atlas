import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MeldeFormular } from "@/components/MeldeFormular";

export const metadata: Metadata = {
  title: "Patenschaft melden oder korrigieren",
  description: "Sie kennen eine Orgelpfeifen-Patenschaft, die im PatenAtlas fehlt, oder ein Eintrag ist veraltet? Hier melden.",
  alternates: { canonical: "/patenschaft-melden/" },
};

export default function Melden() {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-8">
      <Breadcrumbs items={[{ name: "Patenschaft melden", href: "/patenschaft-melden/" }]} />
      <p className="kicker mt-8">Mitmachen</p>
      <h1 className="mt-3 text-4xl text-wald sm:text-5xl">Patenschaft melden</h1>
      <div className="prosa mt-4 text-[17px] text-anthrazit-2">
        <p>
          Ihre Gemeinde sucht Pfeifenpaten, oder ein Eintrag ist nicht mehr aktuell? Schreiben Sie uns. Wir prüfen jede Meldung an einer
          öffentlichen Quelle, bevor sie im Verzeichnis erscheint. Gemeinden können uns auch gern sagen, auf welche Seite wir verlinken sollen.
        </p>
      </div>
      <div className="mt-10"><MeldeFormular /></div>
    </div>
  );
}
