import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold text-braun-800">Seite nicht gefunden</h1>
      <p className="mt-2 text-stone-600">Diese Ausfahrt gibt es leider nicht.</p>
      <Link href="/" className="mt-4 inline-block">Zur Startseite</Link>
    </div>
  );
}
