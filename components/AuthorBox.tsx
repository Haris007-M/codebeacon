import Link from "next/link";
import AuthorAvatar from "@/components/AuthorAvatar";
import { AUTHOR } from "@/lib/site";

// "Written by" card shown at the end of every article.
export default function AuthorBox({ className = "" }: { className?: string }) {
  return (
    <section aria-label="About the author" className={`flex items-start gap-4 rounded-3xl border border-mist bg-white p-6 ${className}`}>
      <AuthorAvatar size={64} />
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">Written by</p>
        <p className="mt-1 text-lg font-bold"><Link href="/about#author" className="hover:underline">{AUTHOR.name}</Link></p>
        <p className="text-sm text-ink/60">{AUTHOR.role}</p>
        <p className="mt-2 text-ink/75">{AUTHOR.bio}</p>
      </div>
    </section>
  );
}
