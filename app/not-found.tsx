import Link from "next/link";

export default function NichtGefunden() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-start justify-center px-4 pt-24 sm:px-6">
      <p className="kicker">Fehler 404</p>
      <h1 className="display mt-4 text-7xl sm:text-8xl">Falsche Ausfahrt.</h1>
      <p className="mt-5 text-lg text-fg-2">Diese Seite gibt es nicht – vielleicht hilft ein Blick auf die Karte.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="rounded-full bg-fg px-6 py-3 font-semibold text-bg no-underline">Zur Startseite</Link>
        <Link href="/karte/" className="rounded-full border border-line px-6 py-3 font-semibold text-fg no-underline">Zur Karte</Link>
      </div>
    </div>
  );
}
