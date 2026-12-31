import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookMarked, ExternalLink } from "lucide-react";
import Banner from "@/components/Banner";
import Cover from "@/components/Cover";
import { coverKey } from "@/components/Art";
import JsonLd from "@/components/JsonLd";
import PostCard from "@/components/PostCard";
import AuthorBox from "@/components/AuthorBox";
import AdSlot from "@/components/AdSlot";
import { AdsterraBanner, AdsterraNative, AdsterraRect, AdsterraSidebar } from "@/components/Adsterra";
import { AD_SLOTS } from "@/lib/ads";
import { getAllPosts, getPost, slugify } from "@/lib/posts";
import { SHOW_ADSTERRA } from "@/lib/ads";
import { topicHref } from "@/lib/topics";
import { SITE_URL, SITE_NAME, AUTHOR } from "@/lib/site";

export const generateStaticParams = () => getAllPosts().map((p) => ({ slug: p.slug }));

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = getPost(params.slug);
  if (!post) return {};
  const { title, description, date, updated, category } = post.meta;
  return {
    title, description,
    alternates: { canonical: `/blog/${params.slug}` },
    keywords: [...(post.meta.keywords ?? []), category, `${category} interview questions`, `${category} interview questions and answers`, "frontend interview", title],
    authors: [{ name: AUTHOR.name, url: AUTHOR.linkedin }],
    openGraph: { type: "article", title, description, publishedTime: date, modifiedTime: updated ?? date, section: category, tags: [category, "interview questions"], url: `/blog/${params.slug}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function PostPage({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) notFound();
  const { meta, html, toc, faq, words } = post;
  const url = `${SITE_URL}/blog/${meta.slug}`;
  const related = getAllPosts().filter((p) => p.slug !== meta.slug).sort((a, b) => Number(b.category === meta.category) - Number(a.category === meta.category)).slice(0, 6);
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "BlogPosting", headline: meta.title, description: meta.description, image: [`${url}/opengraph-image`, `${SITE_URL}/images/covers/${coverKey(meta)}.webp`], datePublished: meta.date, dateModified: meta.updated ?? meta.date, articleSection: meta.category, wordCount: words, inLanguage: "en", mainEntityOfPage: url, author: { "@type": "Person", name: AUTHOR.name, jobTitle: "Web developer", url: AUTHOR.linkedin, sameAs: [AUTHOR.linkedin] }, publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` } } },
          { "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
            { "@type": "ListItem", position: 3, name: meta.category, item: SITE_URL + topicHref(slugify(meta.category)) },
            { "@type": "ListItem", position: 4, name: meta.title, item: url },
          ] },
          ...(faq.length >= 3 ? [{ "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }] : []),
        ],
      }} />
      <header className="mx-auto max-w-[92rem] px-3 sm:px-5">
        <div className="relative overflow-clip rounded-[2rem] bg-ink text-sea sm:rounded-[2.5rem]">
        <Cover post={meta} priority sizes="100vw" className="!absolute inset-0 opacity-70" imgClass="hero-scene" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/10" />
        <div className="relative mx-auto max-w-5xl px-6 pb-10 pt-20 md:pb-16 md:pt-36">
          <nav aria-label="Breadcrumb" className="text-sm text-sea/70">
            <Link href="/" className="hover:text-beam">Home</Link> / <Link href="/blog" className="hover:text-beam">Blog</Link> / <Link href={topicHref(slugify(meta.category))} className="hover:text-beam">{meta.category}</Link>
          </nav>
          <h1 className="mt-4 max-w-3xl text-balance text-3xl font-medium !leading-[1.12] tracking-[-0.025em] sm:text-4xl md:text-[3.3rem]">{meta.title}</h1>
          <p className="mt-4 text-sea/75"><time dateTime={meta.date}>{new Date(meta.date).toLocaleDateString("en-US", { dateStyle: "long" })}</time>{meta.updated && meta.updated !== meta.date && <> · Updated <time dateTime={meta.updated}>{new Date(meta.updated).toLocaleDateString("en-US", { dateStyle: "long" })}</time></>} · {meta.readTime}</p>
        </div>
        </div>
      </header>
      <div className={`mx-auto max-w-3xl px-5 py-12 md:py-16 ${SHOW_ADSTERRA ? "xl:grid xl:max-w-7xl xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-10" : ""}`}>
      <article className="min-w-0">
        {toc.length > 2 && (
          <nav aria-label="Table of contents" className="mb-10 panel p-6">
            <p className="font-bold">On this page</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-teal">
              {toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className="hover:underline">{t.text}</a></li>)}
            </ol>
          </nav>
        )}
        <AdSlot slot={AD_SLOTS.postTop} />
        <AdsterraBanner unit="banner468" className="mb-10 hidden sm:flex" />
        <div className="prose-post" dangerouslySetInnerHTML={{ __html: html }} />
        {meta.links && meta.links.length > 0 && (
          <section className="mt-14 panel p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold"><BookMarked size={20} className="text-teal" /> Related resources</h2>
            <ul className="mt-4 space-y-3">
              {meta.links.map((l) => {
                const [label, href] = l.split("|");
                return <li key={href}><a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium text-teal hover:underline">{label}<ExternalLink size={14} /></a></li>;
              })}
            </ul>
          </section>
        )}
        <AuthorBox className="mt-10" />
        <AdSlot slot={AD_SLOTS.postBottom} />
        <AdsterraRect hideFromXl />
        <AdsterraNative />
        <Banner title="Keep practicing" text="Follow the topic-by-topic checklist and turn what you read into interview-ready answers." href="/interview-prep" cta="Open interview prep" />
        <h2 className="display">Keep reading</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">{related.map((p) => <PostCard key={p.slug} post={p} />)}</div>
      </article>
      <AdsterraSidebar />
      </div>
    </>
  );
}
