import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import PageHeader from "@/components/PageHeader";
import Playground from "@/components/Playground";
import { CHALLENGES } from "@/lib/challenges";

export const metadata: Metadata = pageMeta({
  title: "JavaScript Coding Interview Playground",
  description: `Write and run JavaScript right in your browser. ${CHALLENGES.length - 1} classic interview challenges (once, memoize, debounce, flatten, Promise.all, retry) with automatic tests, hints and solutions, plus a free scratchpad.`,
  path: "/playground",
  image: "/images/banners/prep.webp",
});

export default function PlaygroundPage() {
  return (
    <>
      <PageHeader art="prep" title="Coding playground" intro="Solve classic interview problems and watch the tests pass. Your code runs in your browser, nothing is uploaded." />
      <div className="mx-auto max-w-6xl px-5 py-12">
        <Playground />
        <section className="mt-16 max-w-3xl border-t border-mist pt-10 font-body text-lg leading-8 text-ink/85">
          <h2 className="font-display text-2xl font-bold text-ink">Why these problems?</h2>
          <p className="mt-4">Interviewers rarely ask for algorithms from a textbook in a frontend loop. They ask for small utilities you would really write: wrap a function so it only runs once, cache expensive calls, delay a handler until typing stops, run async work with retries. Each one tests a core idea (closures, timers, promises, recursion) in a few lines.</p>
          <h3 className="mt-8 font-display text-xl font-semibold text-ink">How to practise</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-6">
            <li>Read the prompt and say your approach out loud before typing.</li>
            <li>Write the simplest version that could work, then run the tests.</li>
            <li>When a test fails, read its message. It tells you the expected and actual value.</li>
            <li>Only then open the hint, and last the solution. Compare it with yours and explain the differences.</li>
          </ol>
          <p className="mt-6">Want the theory behind these? See the <Link href="/blog/javascript-interview-questions-and-answers" className="text-teal underline">JavaScript interview questions</Link> (closures, the event loop, <code>this</code>), <Link href="/blog/javascript-promises-async-await-interview-questions" className="text-teal underline">promises and async/await</Link> and <Link href="/blog/javascript-coding-interview-problems-with-solutions" className="text-teal underline">more coding problems with solutions</Link>.</p>
        </section>
      </div>
    </>
  );
}
