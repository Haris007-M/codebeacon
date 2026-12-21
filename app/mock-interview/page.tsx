import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import PageHeader from "@/components/PageHeader";
import MockInterview from "@/components/MockInterview";

export const metadata: Metadata = pageMeta({
  title: "Mock Frontend Interview Timer",
  description: "Practise a timed mock frontend interview. Choose topics, get random technical and behavioral questions with a countdown per question, compare your spoken answer with a model answer and see what to study next.",
  path: "/mock-interview",
  image: "/images/banners/prep.webp",
});

export default function MockInterviewPage() {
  return (
    <>
      <PageHeader art="prep" title="Mock interview timer" intro="Random questions, a countdown and a self-check. The closest thing to the real room that you can do alone." />
      <div className="mx-auto max-w-3xl px-5 py-12">
        <MockInterview />

        <section className="mt-16 border-t border-mist pt-10">
          <h2 className="font-display text-2xl font-bold">How the mock interview works</h2>
          <div className="mt-4 space-y-4 font-body text-lg leading-8 text-ink/85">
            <p>You choose the topics, the number of questions and how long you get per question. For each question a timer starts. Answer out loud, as if the interviewer were listening, and when you finish (or the time runs out) reveal the model answer.</p>
            <p>Then rate yourself honestly: nailed it, partly, or missed. At the end you get a summary and a list of the questions to study next, each with a link to the matching guide.</p>
            <h3 className="pt-2 font-display text-xl font-semibold text-ink">What interviewers actually look for</h3>
            <ul className="list-disc space-y-2 pl-6">
              <li><strong>A direct answer first.</strong> Lead with the one-sentence answer, then add detail. Rambling toward the answer costs more than a short, correct one.</li>
              <li><strong>Reasoning, not recitation.</strong> Explaining why something works signals that you can solve problems you have not memorised.</li>
              <li><strong>Honesty about limits.</strong> &ldquo;I have not used that, but here is how I would find out&rdquo; scores better than a confident wrong guess.</li>
              <li><strong>Trade-offs.</strong> For almost any &ldquo;which is better&rdquo; question the strong answer is &ldquo;it depends on&hellip;&rdquo; followed by the actual conditions.</li>
              <li><strong>Calm under a follow-up.</strong> The follow-up question is the real test, which is why the model answers here are short and the guides go deeper.</li>
            </ul>
            <p>New to this? Start with the <Link href="/practice" className="text-teal underline">flashcards</Link>, then come back. Want a study plan? Read the <Link href="/blog/frontend-developer-interview-roadmap" className="text-teal underline">frontend interview roadmap</Link>.</p>
          </div>
        </section>
      </div>
    </>
  );
}
