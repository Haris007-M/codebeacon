import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import Logo from "@/components/Logo";
import { getCategories } from "@/lib/posts";
import { EMAIL, WHATSAPP_LABEL, whatsappLink } from "@/lib/site";
import { PRODUCTS } from "@/lib/products";
import { topicHref } from "@/lib/topics";

const learn = [["Overview", "/interview-prep"], ["Blog", "/blog"], ["Practice", "/practice"], ["Mock Interview", "/mock-interview"], ["Playground", "/playground"], ["FAQ", "/faq"]];
const products = [["All products", "/products"], ...PRODUCTS.map((p) => [p.name, `/products/${p.slug}`])];
const company = [["Home", "/"], ["Services", "/services"], ["About", "/about"], ["Contact", "/contact"], ["Privacy Policy", "/privacy-policy"]];

function Column({ title, links }: { title: string; links: string[][] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-medium text-ink/60">{title}</h2>
      <ul className="mt-3 md:mt-4 md:space-y-2.5">
        {links.map(([label, href]) => <li key={href}><Link href={href} className="flex min-h-11 items-center font-medium transition-colors hover:text-teal md:min-h-0">{label}</Link></li>)}
      </ul>
    </nav>
  );
}

function Reach({ label, value, href, external }: { label: string; value: string; href: string; external?: boolean }) {
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})} className="group flex items-center justify-between gap-4 rounded-[1.5rem] bg-white/[0.07] px-6 py-5 max-[359px]:px-4 transition-colors hover:bg-beam hover:text-ink">
      <span className="min-w-0"><span className="block text-sm text-sea/70 transition-colors group-hover:text-ink/80">{label}</span><span className="mt-0.5 block text-lg [overflow-wrap:anywhere] font-medium tracking-tight sm:text-xl">{value}</span></span>
      <ArrowUpRight size={22} aria-hidden className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  );
}

export default function Footer() {
  const topics = getCategories().map((c) => [c.name, topicHref(c.slug)]);
  return (
    <footer className="mt-28 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-5 md:pb-5">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.05fr_1.6fr]">
        {/* who we are and how to reach us */}
        <div className="flex flex-col justify-between gap-14 rounded-[2.5rem] bg-ink p-7 text-sea md:p-10">
          <div>
            <Logo light />
            <p className="mt-8 max-w-sm text-balance text-3xl font-medium leading-[1.12] tracking-tight md:text-[2.4rem]">We build software and get developers interview-ready.</p>
            <p className="mt-4 max-w-sm text-sea/75">Custom websites, web apps and ready-made products, plus free interview prep for full stack, frontend, backend and Flutter developers.</p>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <Reach label="Email" value={EMAIL} href={`mailto:${EMAIL}`} />
            <Reach label="WhatsApp for orders and projects" value={WHATSAPP_LABEL} href={whatsappLink("Hello CodeBeacon, I have a question about your products or services: ")} external />
          </div>
        </div>

        {/* every link, with the name set large along the bottom edge */}
        <div className="flex flex-col justify-between overflow-clip rounded-[2.5rem] bg-white">
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 p-7 md:grid-cols-[1fr_1fr_1.5fr] md:p-10">
            <Column title="Interview prep" links={learn} />
            <Column title="Guides" links={topics} />
            <div className="col-span-2 grid gap-10 sm:grid-cols-2 md:col-span-1 md:grid-cols-1 md:content-start"><Column title="Products" links={products} /><Column title="Company" links={company} /></div>
          </div>
          <div className="footer-end">
            <div className="flex flex-wrap items-center justify-between gap-4 px-7 text-sm text-ink/70 md:px-10">
              <p>© {new Date().getFullYear()} CodeBeacon. All rights reserved.</p>
              <a href="#" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sea px-5 font-medium text-ink transition-colors hover:bg-beam"><ArrowUp size={16} aria-hidden /> Back to top</a>
            </div>
            <p aria-hidden className="footer-word mt-6 select-none whitespace-nowrap text-center font-bold text-ink">Code<span className="text-teal">Beacon</span></p>
          </div>
        </div>
      </div>
    </footer>
  );
}
