"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, RotateCcw, Lightbulb, Eye, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { CHALLENGES } from "@/lib/challenges";

type TestResult = { name: string; ok: boolean; error?: string };
type RunOut = { logs: string[]; tests: TestResult[]; error?: string; timedOut?: boolean };

// The worker source. User code and tests run together inside `new Function`, so the tests can call the user's functions by name.
const WORKER = `
const logs = [];
const fmt = (v) => { try { if (typeof v === "string") return v; if (typeof v === "function") return String(v); return JSON.stringify(v, (k, x) => (x === undefined ? "undefined" : typeof x === "bigint" ? x + "n" : x), 2) ?? String(v); } catch { return String(v); } };
const con = { log: (...a) => logs.push(a.map(fmt).join(" ")), info: (...a) => logs.push(a.map(fmt).join(" ")), warn: (...a) => logs.push("warn: " + a.map(fmt).join(" ")), error: (...a) => logs.push("error: " + a.map(fmt).join(" ")) };
const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const same = (a, b) => { try { return JSON.stringify(a) === JSON.stringify(b); } catch { return false; } };
const assert = (c, m) => { if (!c) throw new Error(m || "Assertion failed"); };
assert.equal = (a, b) => { if (a !== b) throw new Error("Expected " + fmt(b) + " but got " + fmt(a)); };
assert.deepEqual = (a, b) => { if (!same(a, b)) throw new Error("Expected " + fmt(b) + " but got " + fmt(a)); };
self.onmessage = async (e) => {
  const { code, testCode } = e.data;
  const out = { logs, tests: [] };
  try {
    const run = new Function("console", "test", "assert", code + "\\n" + testCode);
    run(con, test, assert);
  } catch (err) { out.error = String(err && err.message ? err.message : err); self.postMessage(out); return; }
  for (const t of tests) {
    try {
      await Promise.race([Promise.resolve().then(t.fn), new Promise((_, rej) => setTimeout(() => rej(new Error("Test timed out after 1.5s")), 1500))]);
      out.tests.push({ name: t.name, ok: true });
    } catch (err) { out.tests.push({ name: t.name, ok: false, error: String(err && err.message ? err.message : err) }); }
  }
  await new Promise((r) => setTimeout(r, tests.length ? 0 : 400));
  self.postMessage(out);
};
`;

export default function Playground() {
  const [id, setId] = useState(CHALLENGES[0].id);
  const ch = CHALLENGES.find((c) => c.id === id)!;
  const [code, setCode] = useState(ch.starter);
  const [out, setOut] = useState<RunOut | null>(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);
  const [solution, setSolution] = useState(false);
  const worker = useRef<Worker | null>(null);

  useEffect(() => () => worker.current?.terminate(), []);
  const pick = (next: string) => {
    const c = CHALLENGES.find((x) => x.id === next)!;
    worker.current?.terminate();
    setId(next); setCode(c.starter); setOut(null); setBusy(false); setHint(false); setSolution(false);
  };

  const run = () => {
    worker.current?.terminate();
    setBusy(true); setOut(null);
    const url = URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" }));
    const w = new Worker(url);
    worker.current = w;
    const finish = (o: RunOut) => { clearTimeout(kill); w.terminate(); URL.revokeObjectURL(url); setOut(o); setBusy(false); };
    const kill = setTimeout(() => finish({ logs: [], tests: [], timedOut: true, error: "Your code ran for more than 5 seconds and was stopped. Check for an infinite loop." }), 5000);
    w.onmessage = (e) => finish(e.data as RunOut);
    w.onerror = (e) => finish({ logs: [], tests: [], error: e.message || "Script error" });
    w.postMessage({ code, testCode: ch.tests });
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const t = e.currentTarget, s = t.selectionStart, en = t.selectionEnd;
      setCode(code.slice(0, s) + "  " + code.slice(en));
      requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 2; });
    } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); }
  };

  const passed = out?.tests.filter((t) => t.ok).length ?? 0;
  const total = out?.tests.length ?? 0;
  const lvl = { Easy: "bg-teal/10 text-teal", Medium: "bg-beam/25 text-ink", Hard: "bg-red-100 text-red-700" } as const;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
      <nav aria-label="Challenges" className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">Challenges</p>
        <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
          {CHALLENGES.map((c) => (
            <li key={c.id} className="shrink-0">
              <button onClick={() => pick(c.id)} aria-current={c.id === id} className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition ${c.id === id ? "border-ink bg-ink text-sea" : "border-mist bg-white hover:border-teal"}`}>
                <span className="whitespace-nowrap font-mono">{c.title}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] ${c.id === id ? "bg-white/15 text-sea" : lvl[c.level]}`}>{c.level}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0">
        <h2 className="font-display text-2xl font-bold">{ch.title}</h2>
        <p className="mt-2 max-w-3xl text-ink/80">{ch.prompt.split(/(`[^`]+`)/g).map((p, k) => p.startsWith("`") ? <code key={k} className="rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[0.9em]">{p.slice(1, -1)}</code> : p)}</p>

        <label htmlFor="editor" className="sr-only">Code editor</label>
        <textarea id="editor" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={onKey} spellCheck={false} autoCapitalize="off" autoCorrect="off"
          className="mt-4 h-72 w-full resize-y rounded-2xl bg-ink p-5 font-mono text-sm leading-relaxed text-sea outline-none ring-teal focus:ring-2" />

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button onClick={run} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-teal px-6 font-semibold text-white hover:brightness-110 disabled:opacity-60">{busy ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />} {busy ? "Running" : ch.tests ? "Run tests" : "Run"}</button>
          <button onClick={() => { setCode(ch.starter); setOut(null); }} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-mist bg-white px-5 font-semibold hover:border-teal"><RotateCcw size={16} /> Reset</button>
          <button onClick={() => setHint((h) => !h)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-mist bg-white px-5 font-semibold hover:border-beam"><Lightbulb size={16} /> Hint</button>
          {ch.tests && <button onClick={() => setSolution((s) => !s)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-mist bg-white px-5 font-semibold hover:border-beam"><Eye size={16} /> {solution ? "Hide" : "Show"} solution</button>}
          <span className="text-xs text-ink/50">Ctrl/Cmd + Enter runs the code</span>
        </div>

        {hint && <p className="mt-4 rounded-2xl bg-beam/15 p-4 text-ink/85"><strong>Hint: </strong>{ch.hint}</p>}
        {solution && (
          <div className="mt-4">
            <p className="text-sm text-ink/60">Try it yourself first. One possible solution:</p>
            <pre className="mt-2 overflow-x-auto rounded-2xl bg-ink p-5 text-sm leading-relaxed text-sea"><code>{ch.solution}</code></pre>
            {ch.post && <p className="mt-2 text-sm"><Link href={`/blog/${ch.post}`} className="font-medium text-teal underline">Read the related guide</Link></p>}
          </div>
        )}

        <div className="mt-6" aria-live="polite">
          {out?.error && <p className="rounded-2xl border border-red-300 bg-red-50 p-4 font-mono text-sm text-red-700">{out.error}</p>}
          {out && !out.error && total > 0 && (
            <div>
              <p className={`text-lg font-bold ${passed === total ? "text-teal" : "text-ink"}`}>{passed === total ? "All tests passed." : `${passed} of ${total} tests passed`}</p>
              <ul className="mt-3 space-y-2">
                {out.tests.map((t) => (
                  <li key={t.name} className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${t.ok ? "border-teal/40 bg-teal/5" : "border-red-300 bg-red-50"}`}>
                    {t.ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-teal" /> : <XCircle size={18} className="mt-0.5 shrink-0 text-red-500" />}
                    <span><span className="font-medium">{t.name}</span>{t.error && <span className="mt-0.5 block font-mono text-xs text-red-700">{t.error}</span>}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {out && out.logs.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">Console</p>
              <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap rounded-2xl bg-ink/95 p-4 font-mono text-sm text-sea">{out.logs.join("\n")}</pre>
            </div>
          )}
          {out && !out.error && total === 0 && out.logs.length === 0 && <p className="text-sm text-ink/60">Ran with no console output.</p>}
        </div>
        <p className="mt-6 text-xs text-ink/50">Your code runs in a sandboxed Web Worker in this browser tab. It has no access to the page, and nothing is uploaded or saved.</p>
      </div>
    </div>
  );
}
