import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Code2, Layers, Braces, Palette, FileType, ShieldCheck, Check, Server, Database, Smartphone, Network } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import Roles from "@/components/Roles";
import { AdsterraResponsive, AdsterraRect, AdsterraTower } from "@/components/Adsterra";

export const metadata: Metadata = pageMeta({ title: "Interview Prep", description: "Interview checklists for full stack, frontend, backend and Flutter developers: JavaScript, React, APIs, databases, Dart and system design.", path: "/interview-prep", image: "/images/banners/prep.webp" });

const tracks = [
  { icon: Braces, name: "JavaScript", items: ["Closures and scope", "Event loop and promises", "this, prototypes, classes", "Array methods and ES6+"] },
  { icon: Code2, name: "React", items: ["Props vs state", "Hooks and effects", "Rendering and keys", "Performance and memoization"] },
  { icon: Layers, name: "Next.js", items: ["App Router and layouts", "Server vs client components", "SSG, SSR and ISR", "SEO and metadata"] },
  { icon: FileType, name: "TypeScript", items: ["any, unknown and never", "Narrowing and unions", "Generics and utility types", "Typing React code"] },
  { icon: Palette, name: "Modern CSS", items: ["Container queries and :has()", "Cascade layers and nesting", "Grid, subgrid and dvh units", "Reduced motion and contrast"] },
  { icon: ShieldCheck, name: "Security and performance", items: ["Cookies vs tokens, sessions vs JWT", "XSS, CSRF and CORS basics", "LCP, INP and CLS", "Measure before optimising"] },
  { icon: Server, name: "Backend and APIs", items: ["REST, status codes and idempotency", "Node.js event loop and blocking work", "Authentication vs authorization", "Queues, retries and rate limits"] },
  { icon: Database, name: "Databases", items: ["Joins, grouping and indexes", "Transactions and ACID", "N+1 queries and how to fix them", "SQL vs NoSQL trade-offs"] },
  { icon: Smartphone, name: "Flutter and Dart", items: ["Widget, element and render trees", "State management choices", "Futures, streams and isolates", "Keys, const and smooth scrolling"] },
  { icon: Network, name: "System design", items: ["Clarify requirements first", "Load balancing and stateless servers", "Caching and invalidation", "Monolith vs microservices"] },
];

export default function InterviewPrep() {
  return (
    <>
      <PageHeader art="prep" title="Interview preparation" intro="Pick your role, work through the tracks, then test yourself in a mock interview." />
      <div className="mx-auto max-w-7xl px-6 pt-16"><Roles /><h2 className="display mt-20">Tracks to study</h2></div>
      <Reveal className="mx-auto grid max-w-7xl gap-5 px-6 pb-16 pt-10 md:grid-cols-2 lg:grid-cols-3">
        {tracks.map(({ icon: Icon, name, items }) => (
          <div key={name} className="panel p-6">
            <Icon className="text-teal" size={28} />
            <h3 className="mt-3 text-xl font-bold">{name}</h3>
            <ul className="mt-3 space-y-2">
              {items.map((i) => (
                <li key={i} className="flex items-start gap-2 text-ink/80"><Check size={18} className="mt-0.5 shrink-0 text-teal" />{i}</li>
              ))}
            </ul>
          </div>
        ))}
      </Reveal>
      <div className="mx-auto max-w-7xl px-6">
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
