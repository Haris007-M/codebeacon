import Link from "next/link";
import Cover from "@/components/Cover";
import type { PostMeta } from "@/lib/posts";

const day = (d: string) => new Date(d).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });

// Photo first, then title and details (see .photo-card in globals.css for the scroll motion).
export default function PostCard({ post }: { post: PostMeta }) {
  return (
    <Link href={`/blog/${post.slug}`} className="photo-card panel group relative flex flex-col p-3 pb-7">
      <Cover post={post} className="card-photo aspect-[40/23] rounded-[1.5rem]" />
      <div className="card-text flex flex-1 flex-col px-4 pt-5">
        <h3 className="text-xl font-medium leading-snug tracking-tight transition-colors group-hover:text-teal">{post.title}</h3>
        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-ink/70">{post.description}</p>
        <ul className="dots mt-5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/70">
          <li>{post.category}</li><li>{post.readTime}</li><li><time dateTime={post.updated ?? post.date}>{day(post.updated ?? post.date)}</time></li>
        </ul>
      </div>
    </Link>
  );
}
