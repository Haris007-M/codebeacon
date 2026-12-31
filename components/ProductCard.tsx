import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { rupees, type Product } from "@/lib/products";

export default function ProductCard({ product: p, priority = false }: { product: Product; priority?: boolean }) {
  return (
    <article className="photo-card panel group relative flex flex-col p-3 pb-7 md:p-4 md:pb-8">
      <div className="card-photo relative aspect-[4/3] overflow-clip rounded-[1.5rem] bg-mist">
        <Image src={p.image} alt={p.imageAlt} fill priority={priority} sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
      </div>
      <div className="card-text flex flex-1 flex-col px-3 pt-6 md:px-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-2xl font-medium leading-tight tracking-tight"><Link href={`/products/${p.slug}`} className="transition-colors after:absolute after:inset-0 after:rounded-[2rem] group-hover:text-teal">{p.name}</Link></h3>
            <p className="mt-1.5 text-ink/70">{p.tagline}</p>
          </div>
          <div className="shrink-0 sm:border-l sm:border-mist sm:pl-5">
            {p.prices.map((x) => <p key={x.per} className="whitespace-nowrap"><span className="text-xl font-medium tracking-tight">{rupees(x.amount)}</span> <span className="text-xs text-ink/70">{x.per}</span></p>)}
          </div>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
          <ul className="dots flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">{p.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          <span aria-hidden className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-sea transition-colors group-hover:bg-teal">View details <ArrowRight size={16} /></span>
        </div>
      </div>
    </article>
  );
}
