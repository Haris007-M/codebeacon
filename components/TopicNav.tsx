import Link from "next/link";
import { getAllPosts, getCategories } from "@/lib/posts";
import { topicHref } from "@/lib/topics";

export default function TopicNav({ current }: { current?: string }) {
  const pill = (on: boolean) => `rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${on ? "bg-ink text-sea" : "bg-white hover:text-teal"}`;
  return (
    <nav aria-label="Blog topics" className="flex flex-wrap gap-2">
      <Link href="/blog" aria-current={!current ? "page" : undefined} className={pill(!current)}>All ({getAllPosts().length})</Link>
      {getCategories().map((c) => <Link key={c.slug} href={topicHref(c.slug)} aria-current={current === c.slug ? "page" : undefined} className={pill(current === c.slug)}>{c.name} ({c.count})</Link>)}
    </nav>
  );
}
