"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Shuffle, RotateCcw, Check, Repeat2, ChevronLeft, ChevronRight } from "lucide-react";
import Rich from "@/components/Rich";
import { CARDS, TOPICS, type Card } from "@/lib/practice";

const KEY = "cb-known-cards";

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

export default function Flashcards() {
  const [topic, setTopic] = useState<string>("All");
  const [onlyReview, setOnlyReview] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [order, setOrder] = useState<string[]>(() => CARDS.map((c) => c.id));
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    try { setKnown(new Set(JSON.parse(localStorage.getItem(KEY) || "[]"))); } catch {}
  }, []);
  const save = (s: Set<string>) => { setKnown(s); try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch {} };

  const byId = useMemo(() => new Map(CARDS.map((c) => [c.id, c])), []);
  const deck: Card[] = useMemo(
    () => order.map((id) => byId.get(id)!).filter((c) => (topic === "All" || c.topic === topic) && (!onlyReview || !known.has(c.id))),
    [order, topic, onlyReview, known, byId]
  );
  const card = deck[Math.min(i, Math.max(deck.length - 1, 0))];
  const total = CARDS.filter((c) => topic === "All" || c.topic === topic).length;
  const knownCount = CARDS.filter((c) => (topic === "All" || c.topic === topic) && known.has(c.id)).length;

  const go = useCallback((d: number) => { setFlipped(false); setI((x) => Math.max(0, Math.min(deck.length - 1, x + d))); }, [deck.length]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "SELECT" || t.tagName === "INPUT") return;
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " " && t.tagName !== "BUTTON") { e.preventDefault(); setFlipped((f) => !f); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [go]);

  const mark = (isKnown: boolean) => {
    if (!card) return;
    const s = new Set(known);
    isKnown ? s.add(card.id) : s.delete(card.id);
    save(s);
    setFlipped(false);
    // In "only cards to review" mode a known card leaves the deck, so the index already points at the next one.
    if (!(onlyReview && isKnown)) setI((x) => Math.min(x + 1, Math.max(deck.length - 1, 0)));
  };
  const reset = () => { save(new Set()); setI(0); setFlipped(false); };
  const chip = (active: boolean) => `rounded-full px-4 py-2 text-sm font-medium transition ${active ? "bg-ink text-sea" : "border border-mist bg-white text-ink/80 hover:border-teal hover:text-teal"}`;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Topic">
        {["All", ...TOPICS].map((t) => <button key={t} onClick={() => { setTopic(t); setI(0); setFlipped(false); }} className={chip(topic === t)} aria-pressed={topic === t}>{t}</button>)}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-ink/70">
        <p aria-live="polite"><strong className="text-ink">{knownCount}</strong> of {total} marked as known</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => { setOrder(shuffle(CARDS.map((c) => c.id))); setI(0); setFlipped(false); }} className="inline-flex items-center gap-1.5 rounded-full border border-mist bg-white px-3 py-1.5 hover:border-teal"><Shuffle size={14} /> Shuffle</button>
          <button onClick={() => { setOnlyReview((v) => !v); setI(0); setFlipped(false); }} aria-pressed={onlyReview} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 ${onlyReview ? "border-teal bg-teal text-white" : "border-mist bg-white hover:border-teal"}`}><Repeat2 size={14} /> Only cards to review</button>
          <button onClick={reset} className="inline-flex items-center gap-1.5 rounded-full border border-mist bg-white px-3 py-1.5 hover:border-teal"><RotateCcw size={14} /> Reset progress</button>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist/60"><div className="h-full rounded-full bg-teal transition-all" style={{ width: `${total ? (knownCount / total) * 100 : 0}%` }} /></div>

      {!card ? (
        <div className="mt-8 rounded-3xl border border-mist bg-white p-10 text-center">
          <p className="text-xl font-bold">Nothing left to review here.</p>
          <p className="mt-2 text-ink/70">You have marked every card in this set as known. Reset your progress or pick another topic.</p>
        </div>
      ) : (
        <div className="mt-8">
          <div className="mb-2 flex items-center justify-between text-sm text-ink/60"><span>{card.topic}</span><span>Card {Math.min(i, deck.length - 1) + 1} of {deck.length}</span></div>
          <button onClick={() => setFlipped((f) => !f)} aria-label={flipped ? "Show the question" : "Show the answer"}
            className={`block min-h-[17rem] w-full rounded-3xl border p-7 text-left transition active:scale-[0.99] md:min-h-[19rem] md:p-10 ${flipped ? "border-teal bg-teal/5" : "border-mist bg-white hover:border-teal"}`}>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">{flipped ? "Answer" : "Question"}</span>
            <span className={`mt-4 block font-body leading-relaxed ${flipped ? "text-lg text-ink/90 md:text-xl" : "text-2xl font-bold text-ink md:text-3xl"}`}>
              <Rich text={flipped ? card.a : card.q} />
            </span>
            {!flipped && <span className="mt-6 block text-sm text-ink/50">Say your answer out loud first, then tap to reveal. (Space also flips.)</span>}
          </button>
          {flipped && card.post && <p className="mt-3 text-sm"><Link href={`/blog/${card.post}`} className="font-medium text-teal underline">Read the full explanation</Link></p>}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button onClick={() => go(-1)} disabled={i === 0} aria-label="Previous card" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-mist bg-white disabled:opacity-40"><ChevronLeft size={20} /></button>
              <button onClick={() => go(1)} disabled={i >= deck.length - 1} aria-label="Next card" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-mist bg-white disabled:opacity-40"><ChevronRight size={20} /></button>
            </div>
            <div className="flex gap-2">
              <button onClick={() => mark(false)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-mist bg-white px-5 font-semibold hover:border-beam"><Repeat2 size={16} /> Review again</button>
              <button onClick={() => mark(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-teal px-5 font-semibold text-white hover:brightness-110"><Check size={16} /> I know this</button>
            </div>
          </div>
          <p className="mt-4 text-xs text-ink/50">Progress is saved only in this browser (localStorage). Nothing is sent to a server.</p>
        </div>
      )}
    </div>
  );
}
