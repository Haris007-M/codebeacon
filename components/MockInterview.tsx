"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Timer, SkipForward, Eye, RotateCcw, Mic } from "lucide-react";
import Rich from "@/components/Rich";
import { BEHAVIORAL, CARDS, ROLES, TOPICS } from "@/lib/practice";

type Item = { id: string; topic: string; q: string; a: string; post?: string; behavioral?: boolean };
type Rating = "nailed" | "partly" | "missed" | "skipped";

const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function MockInterview() {
  const [topics, setTopics] = useState<string[]>(["JavaScript", "React"]);
  // Role links point to /mock-interview#role=backend and so on.
  useEffect(() => {
    const read = () => {
      const role = ROLES.find((r) => r.slug === new URLSearchParams(window.location.hash.slice(1)).get("role"));
      if (role) setTopics(role.topics);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const [count, setCount] = useState(6);
  const [secs, setSecs] = useState(90);
  const [behavioral, setBehavioral] = useState(true);

  const [items, setItems] = useState<Item[] | null>(null);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const spent = useRef<number[]>([]);

  const start = () => {
    const tech: Item[] = shuffle(CARDS.filter((c) => topics.includes(c.topic))).map((c) => ({ id: c.id, topic: c.topic, q: c.q, a: c.a, post: c.post }));
    const beh: Item[] = shuffle(BEHAVIORAL).map((b) => ({ id: b.id, topic: "Behavioral", q: b.q, a: b.tip, behavioral: true }));
    const nBeh = behavioral ? Math.min(Math.max(1, Math.round(count / 4)), beh.length) : 0;
    const list = shuffle([...tech.slice(0, count - nBeh), ...beh.slice(0, nBeh)]);
    setItems(list); setI(0); setLeft(secs); setRevealed(false); setTimedOut(false); setRatings([]); spent.current = [];
  };

  const running = !!items && i < items.length && !revealed;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [running, i]);
  useEffect(() => {
    if (running && left <= 0) { setTimedOut(true); setRevealed(true); spent.current[i] = secs; }
  }, [left, running, i, secs]);

  const reveal = useCallback(() => { spent.current[i] = secs - Math.max(left, 0); setRevealed(true); }, [i, secs, left]);
  const next = (r: Rating) => {
    setRatings((x) => { const n = [...x]; n[i] = r; return n; });
    setI((x) => x + 1); setLeft(secs); setRevealed(false); setTimedOut(false);
  };
  const skip = () => { spent.current[i] = secs - Math.max(left, 0); next("skipped"); };

  const toggle = (t: string) => setTopics((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));
  const chip = (a: boolean) => `rounded-full px-4 py-2 text-sm font-medium transition ${a ? "bg-ink text-sea" : "border border-mist bg-white text-ink/80 hover:border-teal hover:text-teal"}`;
  const seg = (a: boolean) => `rounded-full px-4 py-2 text-sm font-semibold transition ${a ? "bg-teal text-white" : "border border-mist bg-white hover:border-teal"}`;

  if (!items) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-lg font-bold">1. Role</h2>
          <div className="mt-3 flex flex-wrap gap-2">{ROLES.map((r) => { const on = r.topics.length === topics.length && r.topics.every((t) => topics.includes(t)); return <button key={r.slug} onClick={() => setTopics(r.topics)} aria-pressed={on} className={seg(on)}>{r.name}</button>; })}</div>
          <h3 className="mt-6 font-semibold">Topics in this interview</h3>
          <div className="mt-3 flex flex-wrap gap-2">{TOPICS.map((t) => <button key={t} onClick={() => toggle(t)} aria-pressed={topics.includes(t)} className={chip(topics.includes(t))}>{t}</button>)}</div>
        </div>
        <div>
          <h2 className="text-lg font-bold">2. Questions</h2>
          <div className="mt-3 flex gap-2">{[4, 6, 8, 10].map((n) => <button key={n} onClick={() => setCount(n)} aria-pressed={count === n} className={seg(count === n)}>{n}</button>)}</div>
        </div>
        <div>
          <h2 className="text-lg font-bold">3. Time per question</h2>
          <div className="mt-3 flex gap-2">{[60, 90, 120, 180].map((n) => <button key={n} onClick={() => setSecs(n)} aria-pressed={secs === n} className={seg(secs === n)}>{fmt(n)}</button>)}</div>
        </div>
        <label className="flex items-center gap-3"><input type="checkbox" checked={behavioral} onChange={(e) => setBehavioral(e.target.checked)} className="h-5 w-5 accent-teal" /> Include some behavioral questions</label>
        <button onClick={start} disabled={topics.length === 0} className="inline-flex items-center gap-2 rounded-full bg-teal px-8 py-3.5 font-semibold text-white hover:brightness-110 disabled:opacity-50"><Timer size={18} /> Start the interview</button>
        {topics.length === 0 && <p className="text-sm text-red-600">Choose at least one topic.</p>}
      </div>
    );
  }

  if (i >= items.length) {
    const score = (r: Rating) => ratings.filter((x) => x === r).length;
    const review = items.filter((_, k) => ratings[k] === "missed" || ratings[k] === "partly" || ratings[k] === "skipped");
    const avg = spent.current.length ? Math.round(spent.current.reduce((a, b) => a + b, 0) / items.length) : 0;
    return (
      <div>
        <div className="panel p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal">Interview complete</p>
          <div className="mt-4 grid gap-4 text-center sm:grid-cols-4">
            {([["Nailed it", "nailed"], ["Partly", "partly"], ["Missed", "missed"], ["Skipped", "skipped"]] as const).map(([l, k]) => (
              <div key={k} className="rounded-2xl bg-sea p-4"><p className="font-display text-4xl font-extrabold">{score(k)}</p><p className="text-sm text-ink/70">{l}</p></div>
            ))}
          </div>
          <p className="mt-4 text-sm text-ink/70">Average time per question: {fmt(avg)} of {fmt(secs)}.</p>
          <button onClick={() => setItems(null)} className="mt-6 inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 font-semibold text-white hover:brightness-110"><RotateCcw size={16} /> New interview</button>
        </div>
        {review.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-bold">Study these next</h2>
            <ul className="mt-4 space-y-3">
              {review.map((q) => (
                <li key={q.id} className="panel p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal">{q.topic}</p>
                  <p className="mt-1 font-semibold"><Rich text={q.q} /></p>
                  {q.post && <p className="mt-2 text-sm"><Link href={`/blog/${q.post}`} className="font-medium text-teal underline">Read the guide</Link></p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  const q = items[i];
  const pct = Math.max(0, Math.min(100, (left / secs) * 100));
  const low = left <= 15 && !revealed;
  return (
    <div>
      <div className="flex items-center justify-between text-sm text-ink/60"><span>{q.topic}</span><span>Question {i + 1} of {items.length}</span></div>
      <div className="mt-3 panel p-7 md:p-10">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink/70"><Mic size={16} className="text-teal" /> Answer out loud</span>
          <span role="timer" aria-live="off" className={`font-mono text-3xl font-bold tabular-nums ${low ? "text-red-600" : "text-ink"}`}>{fmt(Math.max(left, 0))}</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist/60"><div className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${low ? "bg-red-500" : "bg-teal"}`} style={{ width: `${pct}%` }} /></div>
        <h2 className="mt-8 font-display text-2xl font-bold leading-snug md:text-3xl"><Rich text={q.q} /></h2>

        {!revealed ? (
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={reveal} className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-sea hover:bg-teal"><Eye size={16} /> I have answered: {q.behavioral ? "show tips" : "show model answer"}</button>
            <button onClick={skip} className="inline-flex items-center gap-2 rounded-full border border-mist px-6 py-3 font-semibold hover:border-teal"><SkipForward size={16} /> Skip</button>
          </div>
        ) : (
          <div className="mt-8" aria-live="polite">
            {timedOut && <p className="mb-3 rounded-xl bg-beam/20 px-4 py-2 text-sm font-medium">Time is up. In a real interview you would wrap up here.</p>}
            <div className="rounded-2xl bg-sea p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">{q.behavioral ? "How to approach it" : "Model answer"}</p>
              <p className="mt-2 font-body text-lg leading-relaxed text-ink/90"><Rich text={q.a} /></p>
              {q.post && <p className="mt-3 text-sm"><Link href={`/blog/${q.post}`} className="font-medium text-teal underline">Read the full guide</Link></p>}
            </div>
            <p className="mt-6 font-semibold">How did your answer compare?</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button onClick={() => next("nailed")} className="rounded-full bg-teal px-6 py-3 font-semibold text-white hover:brightness-110">Nailed it</button>
              <button onClick={() => next("partly")} className="rounded-full border border-mist px-6 py-3 font-semibold hover:border-beam">Partly</button>
              <button onClick={() => next("missed")} className="rounded-full border border-mist px-6 py-3 font-semibold hover:border-red-400">Missed it</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
