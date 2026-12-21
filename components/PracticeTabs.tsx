"use client";
import { useState } from "react";
import Flashcards from "@/components/Flashcards";
import Quiz from "@/components/Quiz";

export default function PracticeTabs() {
  const [tab, setTab] = useState<"cards" | "quiz">("cards");
  const t = (active: boolean) => `rounded-full px-6 py-2.5 font-semibold transition ${active ? "bg-ink text-sea" : "text-ink/70 hover:text-teal"}`;
  return (
    <div>
      <div role="tablist" aria-label="Practice mode" className="inline-flex rounded-full border border-mist bg-white p-1">
        <button role="tab" aria-selected={tab === "cards"} onClick={() => setTab("cards")} className={t(tab === "cards")}>Flashcards</button>
        <button role="tab" aria-selected={tab === "quiz"} onClick={() => setTab("quiz")} className={t(tab === "quiz")}>Quiz</button>
      </div>
      <div className="mt-8" role="tabpanel">{tab === "cards" ? <Flashcards /> : <Quiz />}</div>
    </div>
  );
}
