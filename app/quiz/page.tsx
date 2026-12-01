import type { Metadata } from "next";
import { Quiz } from "@/components/Quiz";
import { kurzListe } from "@/lib/data";

export const metadata: Metadata = {
  title: "Quiz: Erkennst du das Schild?",
  description: "Zehn Fragen zu braunen Schildern an deutschen Autobahnen. Wie gut kennst du die Strecke?",
  alternates: { canonical: "/quiz/" },
};

export default function QuizSeite() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 sm:pt-36 lg:px-8">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <p className="kicker">Quiz</p>
        <h1 className="display mt-4 text-6xl sm:text-8xl">Erkennst du das Schild?</h1>
        <p className="mt-5 text-lg text-fg-2">Zehn Fragen, gemischt aus allen erfassten Tafeln. Die Darstellung ist stilisiert – keine amtliche Schildergrafik.</p>
      </div>
      <Quiz items={kurzListe()} />
    </div>
  );
}
