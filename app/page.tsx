import type { Metadata } from "next";
import Link from "next/link";
import { Code2, Layers, Braces, FileType, Palette, ListChecks, BookMarked, Code, ShieldCheck, ArrowRight, Layers3, Timer, TerminalSquare, Bot, AppWindow, Package, GraduationCap } from "lucide-react";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import Roles from "@/components/Roles";
import SectionHead from "@/components/SectionHead";
import ProductCard from "@/components/ProductCard";
import Faqs from "@/components/Faqs";
import PostCard from "@/components/PostCard";
import Banner from "@/components/Banner";
import { AdsterraResponsive, AdsterraRect, AdsterraSidebar } from "@/components/Adsterra";
import { getAllPosts, slugify } from "@/lib/posts";
import { CARDS } from "@/lib/practice";
import { CHALLENGES } from "@/lib/challenges";
import { PRODUCTS } from "@/lib/products";
import { topicHref } from "@/lib/topics";
import { SHOW_ADSTERRA } from "@/lib/ads";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/", types: { "application/rss+xml": `${SITE_URL}/feed.xml` } } };

const topics = [
  { name: "React", icon: Code2 }, { name: "Next.js", icon: Layers }, { name: "JavaScript", icon: Braces },
  { name: "TypeScript", icon: FileType }, { name: "Frontend", icon: Palette }, { name: "AI & Tools", icon: Bot },
];
const work = [
  { icon: AppWindow, title: "Services", text: "Websites, web applications, portals and business systems, built around how you work.", href: "/services", cta: "See what we build" },
  { icon: Package, title: "Products", text: "Google review cards and a gym management system, ready to order on WhatsApp.", href: "/products", cta: "See products" },
  { icon: GraduationCap, title: "Interview prep", text: "Free guides, flashcards and mock interviews for full stack, frontend, backend and Flutter developers.", href: "/interview-prep", cta: "Start preparing" },
];
const path = [
  { title: "Learn the fundamentals", text: "Your language, HTTP, Git and databases come first. Weak basics cost the most points.", href: "/interview-prep", cta: "See every track" },
  { title: "Master your framework", text: "React, Next.js, Node.js or Flutter: know how it works, not just how to use it.", href: "/practice", cta: "Practise with flashcards" },
  { title: "Practice out loud", text: "Answer each question in your own words against a timer, then check the model answer.", href: "/mock-interview", cta: "Run a mock interview" },
];
const why = [
  { icon: ListChecks, title: "Short answers first", text: "Each question starts with an answer you can say in an interview, then goes deeper." },
  { icon: Code, title: "Code you can run", text: "Examples are small and complete, so you can paste them and experiment." },
  { icon: BookMarked, title: "Official sources", text: "Every article links to the documentation so you can verify and keep learning." },
];
const tools = [
  { icon: Layers3, title: "Flashcards and quiz", text: "Flip through core questions, mark what you know and test the details with a quiz. Progress stays in your browser.", href: "/practice", cta: "Start practising" },
  { icon: Timer, title: "Mock interview timer", text: "Random technical and behavioral questions with a countdown, then a model answer to compare against.", href: "/mock-interview", cta: "Run a mock interview" },
  { icon: TerminalSquare, title: "Coding playground", text: "Solve classic JavaScript interview problems with automatic tests, hints and solutions, right in the page.", href: "/playground", cta: "Open the playground" },
  { icon: Bot, title: "AI for web developers", text: "Prompting, reviewing AI-generated code and MCP: the new topics interviewers are starting to ask about.", href: "/blog/topic/ai-tools", cta: "Read the guides" },
];
const faqs = [
  ["What does CodeBeacon do?", "We are a software house. We build websites, web apps and business systems, sell ready-made products, and publish free interview prep for developers."],
  ["How do I start a project or place an order?", "Message us on WhatsApp from the Services or Products page. You get a reply with the details before you pay anything."],
  ["Is the interview prep free?", "Yes. Every guide, flashcard and mock interview is free, for full stack, frontend, backend and Flutter roles."],
  ["How should I study for an interview?", "Read the short answer, say it out loud, then read the detail and try the code."],
];

export default function Home() {
  const all = getAllPosts();
  const posts = all.slice(0, 6);
  const stats = [
    { value: String(all.length), label: "In-depth guides", href: "/blog" },
    { value: String(CARDS.length), label: "Flashcards", href: "/practice" },
    { value: String(CHALLENGES.length - 1), label: "Coding challenges", href: "/playground" },
  ];
  return (
    <>
      <Hero stats={stats} />

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-28">
        <SectionHead title="One software house, three ways to help">We build for businesses, sell products that are ready to use, and prepare developers for interviews.</SectionHead>
        <Reveal className="mt-10 grid gap-5 md:mt-14 md:grid-cols-3">
          {work.map(({ icon: Icon, title, text, href, cta }, i) => (
            <Link key={title} href={href} className={`group flex min-h-80 flex-col rounded-[2rem] p-7 md:p-8 ${i === 0 ? "bg-ink text-sea" : "bg-white"}`}>
              <span className={`flex h-14 w-14 items-center justify-center rounded-full transition-colors group-hover:bg-teal group-hover:text-white ${i === 0 ? "bg-white/10 text-beam" : "bg-sea text-teal"}`}><Icon size={26} /></span>
              <h3 className="mt-auto pt-14 text-3xl font-medium tracking-tight">{title}</h3>
              <p className={`mt-3 ${i === 0 ? "text-sea/80" : "text-ink/70"}`}>{text}</p>
              <span className={`mt-6 inline-flex items-center gap-1.5 font-semibold ${i === 0 ? "text-beam" : "text-teal"}`}>{cta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-32">
        <SectionHead title="Products for local businesses">Ready to order, with clear prices. <Link href="/products" className="font-medium text-teal underline-offset-4 hover:underline">See all products</Link></SectionHead>
        <div className="mt-10 grid gap-6 md:mt-14 lg:grid-cols-2 lg:gap-8">{PRODUCTS.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      </section>

      <div className="mx-auto max-w-7xl px-5 pt-20 md:pt-32"><Roles /></div>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-28">
        <SectionHead title="Read guides by topic">Pick the subject of your next interview. Each topic has its own guides, a checklist and quick answers.</SectionHead>
        <Reveal className="panel mt-10 grid grid-cols-2 gap-1.5 p-2.5 md:mt-14 md:grid-cols-3 md:p-4 lg:grid-cols-6">
          {topics.map(({ name, icon: Icon }) => {
            const n = all.filter((p) => p.category === name).length;
            return (
              <Link key={name} href={topicHref(slugify(name))} className="group flex min-h-40 flex-col justify-between rounded-[1.5rem] p-5 transition-colors hover:bg-ink hover:text-sea md:min-h-52">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sea text-teal transition-colors group-hover:bg-beam group-hover:text-ink"><Icon size={22} /></span>
                <span><h3 className="text-xl font-medium tracking-tight">{name}</h3><span className="mt-0.5 block text-sm text-ink/70 group-hover:text-sea/80">{n} {n === 1 ? "guide" : "guides"} and answers</span></span>
              </Link>
            );
          })}
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-32">
        <SectionHead title="Latest articles">Interview questions with clear answers and code you can run. <Link href="/blog" className="font-medium text-teal underline-offset-4 hover:underline">See all articles</Link></SectionHead>
        <div className={SHOW_ADSTERRA ? "xl:grid xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-10" : ""}>
          <div className="min-w-0">
            <div className="drop-grid mt-10 grid gap-6 sm:grid-cols-2 md:mt-14 lg:grid-cols-3 lg:gap-8">{posts.map((p) => <PostCard key={p.slug} post={p} />)}</div>
            <AdsterraResponsive />
          </div>
          <AdsterraSidebar />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 pt-8"><Banner title="Going for a frontend role?" text="Start with the roadmap: what to study, in what order, and how to practice." href="/blog/frontend-developer-interview-roadmap" cta="Read the roadmap" /></div>

      <section className="mx-auto max-w-7xl px-5 pt-14 md:pt-20">
        <SectionHead title="Practise, don't just read">Free interactive tools that run in your browser. No account, nothing uploaded.</SectionHead>
        <Reveal className="mt-10 grid gap-5 sm:grid-cols-2 md:mt-14 lg:grid-cols-4">
          {tools.map(({ icon: Icon, title, text, href, cta }) => (
            <Link key={title} href={href} className="panel group flex flex-col p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-beam transition-colors group-hover:bg-teal group-hover:text-white"><Icon size={22} /></span>
              <h3 className="mt-12 text-xl font-medium tracking-tight">{title}</h3>
              <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-ink/70">{text}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 font-semibold text-teal">{cta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-32">
        <SectionHead title="A simple path to interview-ready" />
        <Reveal className="mt-10 grid items-end gap-5 md:mt-14 md:grid-cols-3">
          {path.map((s, i) => (
            <div key={s.title} className={`flex flex-col rounded-[2rem] p-7 md:p-8 ${["bg-white md:min-h-[19rem]", "bg-white md:min-h-[22rem]", "bg-ink text-sea md:min-h-[25rem]"][i]}`}>
              <span className={`text-6xl font-medium tracking-tight ${i === 2 ? "text-beam" : "text-teal"}`}>{i + 1}</span>
              <h3 className="mt-auto pt-10 text-2xl font-medium tracking-tight">{s.title}</h3>
              <p className={`mt-2 ${i === 2 ? "text-sea/80" : "text-ink/70"}`}>{s.text}</p>
              <Link href={s.href} className={`mt-5 inline-flex items-center gap-1.5 font-semibold hover:underline ${i === 2 ? "text-beam" : "text-teal"}`}>{s.cta} <ArrowRight size={16} /></Link>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-32">
        <div className="panel grid items-center gap-8 p-3 lg:grid-cols-2 lg:gap-14">
          <div className="px-5 pt-6 md:px-10 lg:py-14">
            <h2 className="display">Learn from code, not just theory</h2>
            <p className="mt-5 max-w-md text-lg text-ink/70">Closures, hooks and rendering make sense once you see them run. Every article includes examples you can copy.</p>
            <Link href="/blog/javascript-interview-questions-and-answers" className="btn-dark mt-8">Try the JavaScript guide <ArrowRight size={18} /></Link>
          </div>
          <pre tabIndex={0} className="flex h-full items-center overflow-x-auto rounded-[1.5rem] bg-ink p-7 text-[13px] leading-loose text-sea sm:text-[0.95rem] md:p-10"><code>{`function counter() {
  let n = 0;          // remembered by the closure
  return () => ++n;
}

const next = counter();
next(); // 1
next(); // 2`}</code></pre>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-32">
        <SectionHead title="Why developers prepare here" />
        <Reveal className="mt-10 grid gap-10 border-t border-ink/15 pt-10 md:mt-14 md:grid-cols-3">
          {why.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="text-teal" size={30} strokeWidth={1.6} />
              <h3 className="mt-5 text-xl font-medium tracking-tight">{title}</h3>
              <p className="mt-2 max-w-sm text-ink/70">{text}</p>
            </div>
          ))}
        </Reveal>
        <AdsterraRect />
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pt-20 md:pt-32 lg:grid-cols-[1fr_1.4fr]">
        <div><h2 className="display">Quick answers</h2><p className="mt-5"><Link href="/faq" className="font-semibold text-teal hover:underline">See all questions</Link></p></div>
        <Faqs items={faqs} />
      </section>

      <div className="mx-auto max-w-7xl px-5 pt-10"><Banner title="Ready to practice?" text="Work through the checklist for each topic and turn what you read into answers you can give." href="/interview-prep" cta="Open interview prep" /></div>
    </>
  );
}
