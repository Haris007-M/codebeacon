import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/Logo";

export default function Banner({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <div className="relative my-14 overflow-clip rounded-[2rem] bg-ink p-8 text-sea md:rounded-[2.5rem] md:p-12">
      {/* a beam of light crossing the panel */}
      <div aria-hidden className="absolute inset-y-0 right-0 w-3/5 bg-gradient-to-l from-beam/45 to-transparent [clip-path:polygon(100%_-10%,100%_110%,0_52%,0_48%)]" />
      <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-5">
          <span className="hidden rounded-xl ring-1 ring-white/20 sm:block"><LogoMark size={52} /></span>
          <div>
            <h3 className="text-balance text-2xl font-medium tracking-tight md:text-[2.1rem] md:leading-tight">{title}</h3>
            <p className="mt-2 max-w-lg text-sea/85">{text}</p>
          </div>
        </div>
        <Link href={href} className="btn-beam shrink-0 self-start md:self-auto">{cta} <ArrowRight size={18} /></Link>
      </div>
    </div>
  );
}
