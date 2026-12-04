import Link from "next/link";

export default function NichtGefunden() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="kicker">404</p>
      <h1 className="mt-3 text-4xl text-wald">Diese Seite gibt es nicht</h1>
      <p className="mt-4 text-anthrazit-2">Vielleicht wurde der Eintrag umbenannt. <Link href="/#verzeichnis" className="text-wald underline">Zum Verzeichnis</Link></p>
    </div>
  );
}
