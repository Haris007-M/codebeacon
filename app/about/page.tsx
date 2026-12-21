import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { Target, BookOpenCheck, Users, PenLine, SearchCheck, RefreshCw } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import AuthorAvatar from "@/components/AuthorAvatar";
import { AUTHOR, EMAIL } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "About", description: "CodeBeacon helps frontend developers prepare for interviews with clear, practical answers. Learn who runs the site, how articles are written and how we are funded.", path: "/about", image: "/images/banners/about.webp" });

const values = [
  { icon: Target, title: "Practical", text: "Answers written the way you would say them in a real interview." },
  { icon: BookOpenCheck, title: "Accurate", text: "Concepts are checked against official documentation and kept up to date." },
  { icon: Users, title: "For every level", text: "From first interview to senior frontend roles." },
];

const process = [
  { icon: PenLine, title: "Short answer first", text: "Each question starts with a two or three sentence answer you could say out loud, so you can practise it as speech, not as an essay." },
  { icon: SearchCheck, title: "Checked against the source", text: "Behaviour is verified against official documentation (React, Next.js, MDN, the TypeScript handbook and similar) and the code examples are kept short enough to run and test yourself." },
  { icon: RefreshCw, title: "Kept current", text: "Framework guidance changes. When a recommendation changes, for example a new React or Next.js release, we update the article instead of leaving outdated advice." },
];

const topics = ["React and React 19", "Next.js and Server Components", "JavaScript and async code", "TypeScript", "Modern CSS", "Authentication and web security", "Core Web Vitals and performance", "AI tools for web developers (prompting, code review, MCP)"];

export default function About() {
  return (
    <>
      <PageHeader art="about" title="About CodeBeacon" intro="A free resource for developers preparing for frontend interviews." />
      <div className="mx-auto max-w-3xl px-6 py-16 font-body text-lg leading-8 text-ink/90">
        <p>CodeBeacon publishes interview questions, explanations and updates for React, Next.js, JavaScript, TypeScript, modern CSS, web security and performance, plus guides on the new skills developers are expected to have, such as working with AI coding tools. Alongside the articles there are free practice tools: <Link href="/practice" className="text-teal underline">flashcards and a quiz</Link>, a <Link href="/mock-interview" className="text-teal underline">mock interview timer</Link> and a <Link href="/playground" className="text-teal underline">coding playground</Link>.</p>
        <p className="mt-5">Many interview guides list questions without explaining the reasoning. Here, each article gives a short answer you can say out loud, then the detail behind it, so you understand the topic instead of memorizing it.</p>
        <p className="mt-5">The site is supported by advertising and, in the future, affiliate links to products we recommend. Content is never changed because of an advertiser.</p>

        <h2 className="mt-14 font-display text-3xl font-bold text-ink">Why CodeBeacon exists</h2>
        <p className="mt-4">Frontend interviews test two things at once: whether you know a topic, and whether you can explain it clearly under pressure. Most study material helps with the first and ignores the second. CodeBeacon was started to close that gap with guides that are short enough to review the night before an interview and deep enough to hold up when the interviewer asks a follow-up question.</p>
        <p className="mt-5">Everything on the site is free to read and does not need an account. We do not ask for your name, email or phone number to access an article.</p>

        <h2 className="mt-14 font-display text-3xl font-bold text-ink">What we cover</h2>
        <p className="mt-4">The library grows every month. Current topics include:</p>
        <ul className="mt-4 grid list-disc gap-x-8 gap-y-1 pl-6 sm:grid-cols-2">
          {topics.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p className="mt-5">Browse everything on the <Link href="/blog" className="text-teal underline">blog</Link>, follow a structured plan in <Link href="/interview-prep" className="text-teal underline">interview prep</Link>, or look up quick answers in the <Link href="/faq" className="text-teal underline">FAQ</Link>.</p>
      </div>

      <Reveal className="mx-auto grid max-w-6xl gap-4 px-6 md:grid-cols-3">
        {values.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-mist bg-white p-6">
            <Icon className="text-teal" size={28} />
            <h2 className="mt-4 text-xl font-bold">{title}</h2>
            <p className="mt-1 text-ink/70">{text}</p>
          </div>
        ))}
      </Reveal>

      <div className="mx-auto max-w-3xl px-6 pt-16 font-body text-lg leading-8 text-ink/90">
        <h2 className="font-display text-3xl font-bold text-ink">How an article is written</h2>
        <p className="mt-4">Every guide follows the same editorial approach, so you know what to expect.</p>
      </div>
      <Reveal className="mx-auto mt-6 grid max-w-6xl gap-4 px-6 md:grid-cols-3">
        {process.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-mist bg-white p-6">
            <Icon className="text-teal" size={28} />
            <h3 className="mt-4 text-xl font-bold">{title}</h3>
            <p className="mt-1 text-ink/70">{text}</p>
          </div>
        ))}
      </Reveal>

      <div className="mx-auto max-w-3xl px-6 py-16 font-body text-lg leading-8 text-ink/90">
        <h2 id="author" className="scroll-mt-28 font-display text-3xl font-bold text-ink">Who runs CodeBeacon</h2>
        <div className="mt-6 flex items-start gap-5 rounded-3xl border border-mist bg-white p-6">
          <AuthorAvatar size={72} />
          <div className="min-w-0">
            <p className="text-xl font-bold text-ink">{AUTHOR.name}</p>
            <p className="text-sm text-ink/60">{AUTHOR.role}</p>
            <p className="mt-3 text-base leading-7 text-ink/80">{AUTHOR.bio}</p>
            <p className="mt-3 text-base leading-7 text-ink/80">The focus here is on correctness and clear reasoning: explaining why an answer is right, not just what to say. Find Haris on <a href={AUTHOR.linkedin} target="_blank" rel="me noopener noreferrer" className="text-teal underline">LinkedIn</a>, or send a correction through the <Link href="/contact" className="text-teal underline">contact page</Link>.</p>
          </div>
        </div>

        <h2 className="mt-14 font-display text-3xl font-bold text-ink">How we are funded</h2>
        <p className="mt-4">CodeBeacon is free for readers. The site is supported by display advertising, mainly through Google AdSense, and may include affiliate links in the future. Ads are always labelled and are kept separate from the article text. Advertisers cannot pay to change an answer, a recommendation or a ranking. Details on cookies and ad partners are in our <Link href="/privacy-policy" className="text-teal underline">privacy policy</Link>.</p>

        <h2 className="mt-14 font-display text-3xl font-bold text-ink">Corrections and feedback</h2>
        <p className="mt-4">If you find a mistake, an outdated answer or a broken example, please tell us. Use the <Link href="/contact" className="text-teal underline">contact page</Link> or email <a href={`mailto:${EMAIL}`} className="text-teal underline">{EMAIL}</a>. We review reports and update the article, and we would rather fix a wrong answer quickly than leave it live.</p>
      </div>
    </>
  );
}
