import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionHead from "@/components/SectionHead";
import { ROLES, roleCount } from "@/lib/practice";

/** One card per developer role; each opens the mock interview with that role's topics selected. */
export default function Roles() {
  return (
    <section>
      <SectionHead title="Interview prep for your role">Choose a role to start a timed mock interview with the right topics already selected.</SectionHead>
      <Reveal className="mt-10 grid gap-5 sm:grid-cols-2 md:mt-14 lg:grid-cols-4">
        {ROLES.map((r) => (
          <Link key={r.slug} href={`/mock-interview#role=${r.slug}`} className="group flex min-h-60 flex-col rounded-[2rem] bg-white p-7 transition-colors hover:bg-ink hover:text-sea">
            <span className="text-sm text-ink/70 group-hover:text-sea/80">{roleCount(r)} questions</span>
            <h3 className="mt-auto pt-10 text-2xl font-medium tracking-tight">{r.name}</h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-ink/70 group-hover:text-sea/80">{r.text}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-teal group-hover:text-beam">Start mock interview <ArrowRight size={16} /></span>
          </Link>
        ))}
      </Reveal>
    </section>
  );
}
