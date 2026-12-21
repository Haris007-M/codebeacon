import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import PageHeader from "@/components/PageHeader";
import PracticeTabs from "@/components/PracticeTabs";
import Rich from "@/components/Rich";
import JsonLd from "@/components/JsonLd";
import { CARDS, QUIZ, TOPICS } from "@/lib/practice";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Frontend Interview Flashcards and Quiz",
  description: `Free interactive practice for frontend interviews: ${CARDS.length} flashcards and a ${QUIZ.length}-question quiz covering JavaScript, React, Next.js, TypeScript, CSS, Git, web security and AI tools. Progress stays in your browser.`,
  path: "/practice",
  image: "/images/banners/prep.webp",
});

export default function Practice() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "LearningResource", name: "Frontend interview flashcards and quiz", url: `${SITE_URL}/practice`, learningResourceType: "Flashcards and quiz", educationalLevel: "Beginner to advanced", teaches: [...TOPICS], inLanguage: "en", isAccessibleForFree: true }} />
      <PageHeader art="prep" title="Practice: flashcards and quiz" intro="Test yourself instead of just reading. Flip a card, say the answer out loud, then check it." />
      <div className="mx-auto max-w-3xl px-5 py-12">
        <PracticeTabs />

        <section className="mt-16 border-t border-mist pt-10" aria-labelledby="how">
          <h2 id="how" className="font-display text-2xl font-bold">How to get the most from this page</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-6 font-body text-lg leading-8 text-ink/85">
            <li>Read the question and answer it out loud before you flip the card. Speaking exposes gaps that reading hides.</li>
            <li>Mark a card as known only when you could explain it without looking, including one example.</li>
            <li>Use the quiz to check the details (what a snippet prints, which API does what), then open the linked guide for anything you miss.</li>
            <li>Finish with the <Link href="/mock-interview" className="text-teal underline">timed mock interview</Link> to practise under pressure, and the <Link href="/playground" className="text-teal underline">coding playground</Link> for the hands-on part.</li>
          </ol>
        </section>

        <section className="mt-12" aria-labelledby="all">
          <h2 id="all" className="font-display text-2xl font-bold">All {CARDS.length} flashcard questions</h2>
          <p className="mt-2 text-ink/70">Prefer to read? Every question and answer is below, grouped by topic.</p>
          {TOPICS.map((t) => (
            <div key={t} className="mt-6">
              <h3 className="font-display text-xl font-semibold">{t}</h3>
              <div className="mt-3 space-y-2">
                {CARDS.filter((c) => c.topic === t).map((c) => (
                  <details key={c.id} className="rounded-2xl border border-mist bg-white p-4">
                    <summary className="cursor-pointer font-semibold"><Rich text={c.q} /></summary>
                    <p className="mt-3 font-body text-ink/85"><Rich text={c.a} /></p>
                    {c.post && <p className="mt-2 text-sm"><Link href={`/blog/${c.post}`} className="font-medium text-teal underline">Read the full explanation</Link></p>}
                  </details>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
