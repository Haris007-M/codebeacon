"use client";
import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import Rich from "@/components/Rich";
import { QUIZ, TOPICS, type Quiz as Q } from "@/lib/practice";

function pick(topic: string, n: number): Q[] {
  const pool = QUIZ.filter((q) => topic === "All" || q.topic === topic);
  const r = [...pool];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r.slice(0, n);
}

export default function Quiz() {
  const [topic, setTopic] = useState("All");
  const [qs, setQs] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);

  const start = () => { setQs(pick(topic, 10)); setI(0); setChosen(null); setAnswers([]); };
  const chip = (active: boolean) => `rounded-full px-4 py-2 text-sm font-medium transition ${active ? "bg-ink text-sea" : "border border-mist bg-white text-ink/80 hover:border-teal hover:text-teal"}`;

  if (!qs) {
    const n = Math.min(10, QUIZ.filter((q) => topic === "All" || q.topic === topic).length);
    return (
      <div>
        <p className="text-ink/70">Pick a topic and answer up to 10 multiple-choice questions. You see the explanation after every answer.</p>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Topic">
          {["All", ...TOPICS.filter((t) => QUIZ.some((q) => q.topic === t))].map((t) => <button key={t} onClick={() => setTopic(t)} className={chip(topic === t)} aria-pressed={topic === t}>{t}</button>)}
        </div>
        <button onClick={start} className="mt-8 rounded-full bg-teal px-7 py-3 font-semibold text-white hover:brightness-110">Start quiz ({n} questions)</button>
      </div>
    );
  }

  const done = i >= qs.length;
  if (done) {
    const score = qs.reduce((s, q, k) => s + (answers[k] === q.answer ? 1 : 0), 0);
    const missed = qs.filter((q, k) => answers[k] !== q.answer);
    return (
      <div>
        <div className="rounded-3xl border border-mist bg-white p-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal">Your score</p>
          <p className="mt-2 font-display text-6xl font-extrabold">{score}<span className="text-ink/40"> / {qs.length}</span></p>
          <p className="mt-3 text-ink/70">{score === qs.length ? "Perfect. Try another topic or the mock interview." : score >= qs.length * 0.7 ? "Solid. Review the ones you missed below." : "A good starting point. Read the linked guides, then try again."}</p>
          <button onClick={start} className="mt-6 inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 font-semibold text-white hover:brightness-110"><RotateCcw size={16} /> New quiz</button>
          <button onClick={() => setQs(null)} className="ml-3 rounded-full border border-mist px-6 py-3 font-semibold hover:border-teal">Change topic</button>
        </div>
        {missed.length > 0 && (
          <div className="mt-8">
            <h3 className="text-xl font-bold">Review what you missed</h3>
            <ul className="mt-4 space-y-4">
              {missed.map((q) => (
                <li key={q.id} className="rounded-2xl border border-mist bg-white p-5">
                  <p className="font-semibold"><Rich text={q.q} /></p>
                  <p className="mt-2 text-sm text-teal">Correct answer: <Rich text={q.options[q.answer]} /></p>
                  <p className="mt-1 text-ink/75"><Rich text={q.why} /></p>
                  {q.post && <p className="mt-2 text-sm"><Link href={`/blog/${q.post}`} className="font-medium text-teal underline">Read the guide</Link></p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  const q = qs[i];
  const answered = chosen !== null;
  return (
    <div>
      <div className="flex items-center justify-between text-sm text-ink/60"><span>{q.topic}</span><span>Question {i + 1} of {qs.length}</span></div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-mist/60"><div className="h-full rounded-full bg-teal transition-all" style={{ width: `${(i / qs.length) * 100}%` }} /></div>
      <h3 className="mt-6 font-display text-xl font-bold leading-snug md:text-2xl"><Rich text={q.q} /></h3>
      <ul className="mt-6 space-y-3" role="radiogroup" aria-label="Answers">
        {q.options.map((o, k) => {
          const state = !answered ? "idle" : k === q.answer ? "right" : k === chosen ? "wrong" : "dim";
          const cls = { idle: "border-mist bg-white hover:border-teal", right: "border-teal bg-teal/10", wrong: "border-red-400 bg-red-50", dim: "border-mist bg-white opacity-60" }[state];
          return (
            <li key={k}>
              <button disabled={answered} role="radio" aria-checked={chosen === k} onClick={() => { setChosen(k); setAnswers((a) => { const n = [...a]; n[i] = k; return n; }); }}
                className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${cls}`}>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink/10 text-sm font-bold">{String.fromCharCode(65 + k)}</span>
                <span className="flex-1"><Rich text={o} /></span>
                {state === "right" && <CheckCircle2 className="text-teal" size={20} />}
                {state === "wrong" && <XCircle className="text-red-500" size={20} />}
              </button>
            </li>
          );
        })}
      </ul>
      {answered && (
        <div className="mt-6 rounded-2xl border border-mist bg-sea p-5" aria-live="polite">
          <p className="font-bold">{chosen === q.answer ? "Correct." : "Not quite."}</p>
          <p className="mt-1 text-ink/80"><Rich text={q.why} /></p>
          {q.post && <p className="mt-2 text-sm"><Link href={`/blog/${q.post}`} className="font-medium text-teal underline">Read the guide</Link></p>}
          <button onClick={() => { setI(i + 1); setChosen(null); }} className="mt-4 rounded-full bg-ink px-6 py-2.5 font-semibold text-sea hover:bg-teal">{i + 1 === qs.length ? "See my score" : "Next question"}</button>
        </div>
      )}
    </div>
  );
}
