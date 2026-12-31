import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";

const IMG = "/images/hero/lighthouse";

/** One half of the big word on each side of the tower. The drawing uses the same frame as the wide photo, so it always lines up with it. */
function Word({ className, fill }: { className: string; fill: string }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice" className={`absolute inset-0 hidden h-full w-full lg:block ${className}`}>
      <defs><linearGradient id="hero-gold" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="452"><stop stopColor="#f6e8c6" /><stop offset="1" stopColor="#e2ab57" /></linearGradient></defs>
      <text className="hero-word" x="712" y="450" textAnchor="end" fill={fill}>Solu</text>
      <text className="hero-word" x="884" y="450" fill={fill}>tions</text>
    </svg>
  );
}

/**
 * Night coast photo with the word "Solutions" as real text around the tower. The scene lights up once with CSS and then stays still.
 * Desktop screens place the text around the scene, phones and tablets stack it and use the tall photo.
 */
export default function Hero({ stats }: { stats: { value: string; label: string; href: string }[] }) {
  return (
    <section className="relative -mt-[5.25rem] flex h-[max(100svh,40rem)] flex-col justify-end overflow-clip bg-[#04131e] text-white lg:h-[max(100svh,38rem)]">
      <div aria-hidden className="absolute inset-x-0 hero-frame bottom-0">
        <div className="hero-scene absolute inset-0">
          <picture>
            <source media="(max-width: 1023px) and (max-aspect-ratio: 1/1)" sizes="(max-aspect-ratio: 9/16) 57svh, 100vw" srcSet={`${IMG}-tall-720.webp 720w, ${IMG}-tall-1080.webp 1080w`} />
            <img src={`${IMG}-wide-1920.webp`} srcSet={`${IMG}-wide-1280.webp 1280w, ${IMG}-wide-1920.webp 1920w, ${IMG}-wide-2560.webp 2560w`} sizes="max(100vw, 178svh)" alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-top" />
          </picture>
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#04131e] to-transparent" />
          <div className="hero-night absolute inset-0 bg-[#020a12] opacity-0" />
          <Word className="opacity-40" fill="#3d7088" />
          <Word className="hero-lit" fill="url(#hero-gold)" />
        </div>
      </div>
      {/* keeps the text readable whatever the light is doing */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-[#04131e] from-[22%] to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[25rem] bg-gradient-to-t from-[#040c15] from-[62%] to-transparent lg:h-60 lg:from-[#040c15]/85 lg:from-0%" />

      <p data-hero-top aria-hidden className="absolute inset-x-5 top-[5.7rem] z-10 text-[1.6rem] font-medium leading-tight tracking-tight sm:text-center sm:text-3xl lg:inset-x-auto lg:left-[6vw] lg:top-[max(15svh,7rem)] lg:text-[2.2rem]"><span className="hero-up inline-block">We build</span>
        <span className="hero-glow -mx-3 block bg-gradient-to-b from-[#f6e8c6] from-30% to-[#e2ab57] to-80% bg-clip-text px-3 pb-[0.12em] text-[min(21.5vw,9.5rem,17svh)] font-semibold leading-[0.95] tracking-[-0.045em] text-transparent lg:hidden">Solutions</span></p>

      <div data-hero-text className="z-10 flex flex-col gap-4 px-5 pb-6 sm:items-center sm:gap-5 sm:text-center lg:pb-10 lg:text-left">
        <div className="lg:absolute lg:right-[6vw] lg:top-[max(13svh,6.25rem)] lg:w-[20rem]">
          <h1 className="hero-up text-2xl font-medium leading-tight tracking-tight sm:text-[2rem] lg:text-[1.45rem]" style={{ ["--i" as string]: 1 }}>
            <span className="sr-only">We build solutions </span>and get developers <span className="whitespace-nowrap">interview-ready.</span>
          </h1>
          <p className="hero-up mt-2 max-w-[30rem] text-[0.9rem] leading-relaxed text-white/85 sm:text-base lg:mt-3 lg:text-sm lg:leading-relaxed" style={{ ["--i" as string]: 2 }}>
            A software house for websites, web apps and ready-made products. Free interview prep for full stack, frontend, backend and Flutter developers.
          </p>
        </div>
        <div className="flex w-full flex-col gap-4 sm:items-center sm:gap-6 lg:flex-row lg:items-end lg:justify-between lg:px-[calc(6vw-1.25rem)]">
          <div className="hero-up flex gap-3 max-sm:w-full" style={{ ["--i" as string]: 3 }}>
            <Link href="/services" className="btn-beam max-sm:flex-1 max-sm:whitespace-nowrap max-sm:px-3 max-sm:text-sm max-[359px]:gap-1.5 max-[359px]:px-2 max-[359px]:text-xs">Our services <ArrowRight size={18} /></Link>
            <Link href="/interview-prep" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 px-6 py-3 font-semibold text-white bg-[#07131f]/40 transition-colors hover:bg-white hover:text-ink max-sm:flex-1 max-sm:whitespace-nowrap max-sm:px-3 max-sm:text-sm max-[359px]:gap-1.5 max-[359px]:px-2 max-[359px]:text-xs"><GraduationCap size={18} /> Interview prep</Link>
          </div>
          <dl className="hero-up flex justify-between gap-4 sm:gap-10" style={{ ["--i" as string]: 4 }}>
            {stats.map((s) => <div key={s.label} className="group relative flex flex-col-reverse"><dt className="text-xs text-white/80 sm:text-sm"><Link href={s.href} className="transition-colors after:absolute after:inset-0 group-hover:text-beam">{s.label}</Link></dt><dd className="text-[1.7rem] font-medium leading-tight tracking-tight sm:text-3xl lg:text-[2.6rem]">{s.value}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}
