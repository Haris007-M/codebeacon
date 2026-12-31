import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { getAllPosts, slugify } from "@/lib/posts";
import { CARDS } from "@/lib/practice";
import { TOPIC_INFO, getTopic } from "@/lib/topics";
import { artKey } from "@/components/Art";
import JsonLd from "@/components/JsonLd";
import PageHeader from "@/components/PageHeader";
import PostCard from "@/components/PostCard";
import Rich from "@/components/Rich";
import SectionHead from "@/components/SectionHead";
import TopicNav from "@/components/TopicNav";

export const generateStaticParams = () => TOPIC_INFO.map((t) => ({ topic: t.slug }));
export const dynamicParams = false;

export function generateMetadata({ params }: { params: { topic: string } }): Metadata {
  const t = getTopic(params.topic);
  if (!t) return {};
  return pageMeta({ title: t.title, description: t.description, path: `/blog/topic/${t.slug}`, image: `/images/banners/${artKey(t.name)}.webp` });
}

export default function TopicPage({ params }: { params: { topic: string } }) {
  const t = getTopic(params.topic);
  if (!t) notFound();
  const url = `${SITE_URL}/blog/topic/${t.slug}`;
  const posts = getAllPosts().filter((p) => slugify(p.category) === t.slug);
  const cards = CARDS.filter((c) => t.cards.includes(c.topic)).slice(0, 6);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "CollectionPage", name: t.title, description: t.description, url, inLanguage: "en", isPartOf: { "@id": `${SITE_URL}/#website` }, mainEntity: { "@type": "ItemList", itemListElement: posts.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title, url: `${SITE_URL}/blog/${p.slug}` })) } },
        { "@type": "BreadcrumbList", itemListElement: [["Home", SITE_URL], ["Blog", `${SITE_URL}/blog`], [t.name, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
      ] }} />
      <PageHeader art={artKey(t.name)} title={t.title} intro={t.description} trail={[{ label: "Blog", href: "/blog" }]} />
      <div className="mx-auto max-w-7xl px-5 pt-10">
        <TopicNav current={t.slug} />
        <section className="grid gap-10 pt-14 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
          <div>
            <h2 className="display">How to prepare for {t.name} questions</h2>
            {t.intro.map((x) => <p key={x} className="mt-5 max-w-prose font-body text-lg leading-8 text-ink/85">{x}</p>)}
          </div>
          <div className="panel self-start p-7">
            <h3 className="text-xl font-medium">You are ready when you can</h3>
            <ul className="mt-5 space-y-3.5">{t.checks.map((c) => <li key={c} className="flex items-start gap-3 text-ink/80"><Check size={18} className="mt-1 shrink-0 text-teal" />{c}</li>)}</ul>
          </div>
        </section>
        <section className="pt-20">
          <SectionHead title={`${t.name} ${posts.length === 1 ? "guide" : "guides"}`}><Link href="/blog" className="font-medium text-teal hover:underline">See every article</Link></SectionHead>
          <div className="drop-grid mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{posts.map((p) => <PostCard key={p.slug} post={p} />)}</div>
        </section>
        <section className="pt-20">
          <SectionHead title="Quick answers">Say each answer out loud first, then compare.</SectionHead>
          <dl className="mt-10 grid gap-5 md:grid-cols-2">
            {cards.map((c) => (
              <div key={c.id} className="panel p-7">
                <dt className="text-lg font-medium"><Rich text={c.q} /></dt>
                <dd className="mt-2.5 font-body leading-relaxed text-ink/80"><Rich text={c.a} /></dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="flex flex-wrap gap-3 pt-12">{t.next.map(([h, l], i) => <Link key={h} href={h} className={i ? "btn-line" : "btn-dark"}>{l} <ArrowRight size={18} /></Link>)}</div>
      </div>
    </>
  );
}
