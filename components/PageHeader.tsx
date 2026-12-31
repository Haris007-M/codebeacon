import Image from "next/image";
import Link from "next/link";

export default function PageHeader({ title, intro, art = "frontend", trail = [] }: { title: string; intro: string; art?: string; trail?: { label: string; href: string }[] }) {
  return (
    <div className="mx-auto max-w-[92rem] px-3 sm:px-5">
      <div className="relative flex min-h-[20rem] flex-col justify-end overflow-clip rounded-[2rem] bg-ink text-sea sm:rounded-[2.5rem] md:min-h-[27rem]">
        <Image src={`/images/banners/${art}.webp`} alt="" fill priority sizes="100vw" className="hero-scene object-cover object-right" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#050d18] via-[#050d18]/85 to-[#050d18]/30 md:to-transparent md:via-[#050d18]/40" />
        <div className="relative px-6 pb-9 pt-16 sm:px-12 md:pb-14">
          <nav aria-label="Breadcrumb" className="hero-up text-sm text-sea/80">
            <Link href="/" className="hover:text-beam">CodeBeacon</Link>
            {trail.map((t) => <span key={t.href}> / <Link href={t.href} className="hover:text-beam">{t.label}</Link></span>)}
          </nav>
          <h1 className="mt-4 max-w-3xl text-balance text-4xl font-medium !leading-[1.05] tracking-[-0.03em] sm:text-5xl md:text-[4.25rem]">{title}</h1>
          <p className="hero-up mt-5 max-w-xl text-base text-sea/85 md:text-lg" style={{ ["--i" as string]: 1 }}>{intro}</p>
        </div>
      </div>
    </div>
  );
}
