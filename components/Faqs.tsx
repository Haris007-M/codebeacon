import { Plus } from "lucide-react";

export default function Faqs({ items }: { items: [string, string][] | string[][] }) {
  return (
    <div className="space-y-3">
      {items.map(([q, a]) => (
        <details key={q} className="panel group px-6 py-5 md:px-7">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
            {q}
            <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sea transition group-open:rotate-45 group-open:bg-ink group-open:text-beam"><Plus size={18} /></span>
          </summary>
          <p className="mt-3 max-w-[60ch] pr-10 font-body text-[1.05rem] leading-relaxed text-ink/80">{a}</p>
        </details>
      ))}
    </div>
  );
}
