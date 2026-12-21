import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Code2, Layers, Braces, Palette, FileType, ShieldCheck, Check } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { AdsterraResponsive, AdsterraRect, AdsterraTower } from "@/components/Adsterra";

export const metadata: Metadata = pageMeta({ title: "Interview Prep", description: "A topic-by-topic checklist for React, Next.js, JavaScript, TypeScript, CSS, web security and AI tools interviews.", path: "/interview-prep", image: "/images/banners/prep.webp" });

const tracks = [
  { icon: Braces, name: "JavaScript", items: ["Closures and scope", "Event loop and promises", "this, prototypes, classes", "Array methods and ES6+"] },
  { icon: Code2, name: "React", items: ["Props vs state", "Hooks and effects", "Rendering and keys", "Performance and memoization"] },
  { icon: Layers, name: "Next.js", items: ["App Router and layouts", "Server vs client components", "SSG, SSR and ISR", "SEO and metadata"] },
  { icon: FileType, name: "TypeScript", items: ["any, unknown and never", "Narrowing and unions", "Generics and utility types", "Typing React code"] },
  { icon: Palette, name: "Modern CSS", items: ["Container queries and :has()", "Cascade layers and nesting", "Grid, subgrid and dvh units", "Reduced motion and contrast"] },
  { icon: ShieldCheck, name: "Security and performance", items: ["Cookies vs tokens, sessions vs JWT", "XSS, CSRF and CORS basics", "LCP, INP and CLS", "Measure before optimising"] },
];

export default function InterviewPrep() {
  return (
    <>
      <PageHeader art="prep" title="Interview preparation" intro="Work through each track, then read the matching articles on the blog." />
      <Reveal className="mx-auto grid max-w-6xl gap-5 px-6 py-16 md:grid-cols-2 lg:grid-cols-3">
        {tracks.map(({ icon: Icon, name, items }) => (
          <div key={name} className="rounded-2xl border border-mist bg-white p-6">
            <Icon className="text-teal" size={28} />
            <h2 className="mt-3 text-xl font-bold">{name}</h2>
            <ul className="mt-3 space-y-2">
              {items.map((i) => (
                <li key={i} className="flex items-start gap-2 text-ink/80"><Check size={18} className="mt-0.5 shrink-0 text-teal" />{i}</li>
              ))}
            </ul>
          </div>
        ))}
      </Reveal>
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap gap-3">
          <Link href="/blog" className="inline-flex rounded-full bg-ink px-6 py-3 font-semibold text-sea hover:bg-teal">Read the articles</Link>
          <Link href="/practice" className="inline-flex rounded-full border border-ink/20 px-6 py-3 font-semibold hover:border-teal hover:text-teal">Flashcards and quiz</Link>
          <Link href="/mock-interview" className="inline-flex rounded-full border border-ink/20 px-6 py-3 font-semibold hover:border-teal hover:text-teal">Mock interview</Link>
          <Link href="/playground" className="inline-flex rounded-full border border-ink/20 px-6 py-3 font-semibold hover:border-teal hover:text-teal">Coding playground</Link>
        </div>
        <AdsterraResponsive className="!mt-20" />
      </div>
    </>
  );
}
