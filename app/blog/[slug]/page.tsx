import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookMarked, ExternalLink } from "lucide-react";
import Banner from "@/components/Banner";
import Cover from "@/components/Cover";
import { artKey } from "@/components/Art";
import JsonLd from "@/components/JsonLd";
import PostCard from "@/components/PostCard";
import AdSlot from "@/components/AdSlot";
import AuthorAvatar from "@/components/AuthorAvatar";
import AuthorBox from "@/components/AuthorBox";
import { AdsterraResponsive } from "@/components/Adsterra";
import { AD_SLOTS } from "@/lib/ads";
import { getAllPosts, getPost, slugify } from "@/lib/posts";
import { SITE_URL, SITE_NAME, AUTHOR } from "@/lib/site";

// AdSense placement inside the article (0-based chunk index). The first ad comes after the intro,
// the second only appears in longer articles so content always clearly outweighs ads.
const AD_TOP_AFTER = 0;
const AD_MID_AFTER = 3;
const AD_MID_MIN_SECTIONS = 6;

export const generateStaticParams = () => getAllPosts().map((p) => ({ slug: p.slug }));

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = getPost(params.slug);
  if (!post) return {};
  const { title, description, date, category } = post.meta;
  return {
    title, description,
    alternates: { canonical: `/blog/${params.slug}` },
    keywords: [category, `${category} interview questions`, `${category} interview questions and answers`, "frontend interview", title],
    authors: [{ name: AUTHOR.name, url: `${SITE_URL}/about#author` }],
    openGraph: { type: "article", title, description, publishedTime: date, modifiedTime: date, section: category, tags: [category, "interview questions"], url: `/blog/${params.slug}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function PostPage({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) notFound();
  const { meta, html, toc, faq, words } = post;
  const url = `${SITE_URL}/blog/${meta.slug}`;
  const related = getAllPosts().filter((p) => p.slug !== meta.slug).sort((a, b) => Number(b.category === meta.category) - Number(a.category === meta.category)).slice(0, 2);
  // Split the article at each <h2> so ads can sit between sections.
  const sections = html.split(/(?=<h2 id=)/).filter((c) => c.trim());
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "BlogPosting", headline: meta.title, description: meta.description, image: [`${url}/opengraph-image`, `${SITE_URL}/images/covers/${artKey(meta.category)}.webp`], datePublished: meta.date, dateModified: meta.date, articleSection: meta.category, wordCount: words, inLanguage: "en", mainEntityOfPage: url, author: { "@type": "Person", name: AUTHOR.name, url: `${SITE_URL}/about#author` }, publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` } } },
          { "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
            { "@type": "ListItem", position: 3, name: meta.title, item: url },
          ] },
          ...(faq.length >= 3 ? [{ "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }] : []),
        ],
      }} />
      <header className="relative overflow-hidden bg-ink text-sea">
        <Cover category={meta.category} priority className="absolute inset-0 opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
        <div className="relative mx-auto max-w-3xl px-5 py-14 md:py-24">
          <nav aria-label="Breadcrumb" className="text-sm text-sea/70">
            <Link href="/" className="hover:text-beam">Home</Link> / <Link href="/blog" className="hover:text-beam">Blog</Link> / <Link href={`/blog?topic=${slugify(meta.category)}`} className="hover:text-beam">{meta.category}</Link>
          </nav>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl md:text-5xl">{meta.title}</h1>
          <div className="mt-5 flex items-center gap-3 text-sea/80">
            <AuthorAvatar size={40} className="ring-2 ring-white/20" />
            <p className="text-sm">By <Link href="/about#author" rel="author" className="font-semibold text-sea hover:text-beam">{AUTHOR.name}</Link> · <time dateTime={meta.date}>{new Date(meta.date).toLocaleDateString("en-US", { dateStyle: "long" })}</time> · {meta.readTime}</p>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_300px]">
      <article className="min-w-0">
        {toc.length > 2 && (
          <nav aria-label="Table of contents" className="mb-10 rounded-3xl border border-mist bg-white p-6">
            <p className="font-bold">On this page</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-teal">
              {toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className="hover:underline">{t.text}</a></li>)}
            </ol>
          </nav>
        )}
        {sections.map((chunk, i) => (
          <div key={i}>
            <div className="prose-post" dangerouslySetInnerHTML={{ __html: chunk }} />
            {i === AD_TOP_AFTER && i < sections.length - 1 && <AdSlot slot={AD_SLOTS.postTop} />}
            {i === AD_MID_AFTER && sections.length >= AD_MID_MIN_SECTIONS && <AdSlot slot={AD_SLOTS.postMid} />}
          </div>
        ))}
        {meta.links && meta.links.length > 0 && (
          <section className="mt-14 rounded-3xl border border-mist bg-white p-6">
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
        {/* Footer banner from the second network (renders only when NEXT_PUBLIC_AD_MODE=live). */}
        <AdsterraResponsive />
        <Banner title="Keep practicing" text="Follow the topic-by-topic checklist and turn what you read into interview-ready answers." href="/interview-prep" cta="Open interview prep" />
        <h2 className="text-2xl font-bold">Keep reading</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">{related.map((p) => <PostCard key={p.slug} post={p} />)}</div>
      </article>
      <aside aria-label="Advertisements" className="hidden lg:block">
        <div className="sticky top-24"><AdSlot slot={AD_SLOTS.sidebar} format="rectangle" minWidth={1024} className="my-0" /></div>
      </aside>
      </div>
    </>
  );
}
