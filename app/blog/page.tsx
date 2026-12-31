import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import PageHeader from "@/components/PageHeader";
import PostCard from "@/components/PostCard";
import Banner from "@/components/Banner";
import TopicNav from "@/components/TopicNav";
import { AdsterraResponsive, AdsterraSidebar } from "@/components/Adsterra";
import { getAllPosts } from "@/lib/posts";
import { SHOW_ADSTERRA } from "@/lib/ads";

export const metadata: Metadata = pageMeta({ title: "Blog: Developer Interview Questions and Answers", description: "Interview questions with clear answers and code examples for React, Next.js, JavaScript, TypeScript, modern CSS, web security and performance, and AI tools for developers.", path: "/blog", image: "/images/banners/blog.webp" });

// Old filter links (/blog?topic=react) are redirected to /blog/topic/react in middleware.ts.
export default function BlogIndex() {
  return (
    <>
      <PageHeader art="blog" title="Blog" intro="Interview questions with clear answers, code examples and links to go deeper." />
      <div className="mx-auto max-w-7xl px-5 pt-10">
        <TopicNav />
        <h2 className="sr-only">All articles</h2>
        <div className={SHOW_ADSTERRA ? "xl:grid xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-10" : ""}>
          <div className="min-w-0">
            <div className="drop-grid mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{getAllPosts().map((p) => <PostCard key={p.slug} post={p} />)}</div>
            <AdsterraResponsive />
          </div>
          <AdsterraSidebar />
        </div>
        <Banner title="Study with a plan" text="Pick a track, work through the checklist and read the matching articles." href="/interview-prep" cta="Interview prep" />
      </div>
    </>
  );
}
