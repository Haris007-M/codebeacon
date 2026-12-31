import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { SITE_URL, whatsappLink } from "@/lib/site";
import PageHeader from "@/components/PageHeader";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import SectionHead from "@/components/SectionHead";
import WhatsAppButton from "@/components/WhatsAppButton";
import Reveal from "@/components/Reveal";
import Faqs from "@/components/Faqs";
import { PRODUCTS, rupees } from "@/lib/products";

export const metadata: Metadata = pageMeta({
  title: "Products: Google Review Cards and Gym Software",
  description: "Google review cards with QR and NFC for Rs 1,299 each, and a gym management system with a free website: Rs 10,000 installation, Rs 2,000 per month.",
  path: "/products", image: "/images/banners/products.webp",
});

const steps = [
  ["Tell us what you need", "Send your business name, city and quantity on WhatsApp."],
  ["We confirm the details", "You get a reply with the total and the next steps before you pay anything."],
  ["We set it up", "Cards are linked to your review page. Gym systems get your name, packages and coaches."],
];
const faq: [string, string][] = [
  ["How do I order?", "Open a product and choose the order button. WhatsApp opens with the product already written in the message. Add your details and press send."],
  ["Are the prices in Pakistani rupees?", "Yes. All prices on this page are in PKR."],
  ["Can I buy both for my gym?", "Yes. The review card works well at a gym reception. Mention both in your message."],
];

export default function Products() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "ItemList", name: "CodeBeacon products", itemListElement: PRODUCTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/products/${p.slug}` })) },
        { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products` }] },
      ] }} />
      <PageHeader art="products" title="Products for local businesses" intro="A card that makes leaving a review easy, and a system that runs your gym. Both ready to order." />

      <section className="mx-auto max-w-7xl px-5 pt-16 md:pt-24">
        <SectionHead title={<>Two products,<br className="hidden sm:block" /> clear prices</>}>Prices are in Pakistani rupees. Open a product to see what is included.</SectionHead>
        <div className="mt-10 grid gap-6 md:mt-14 lg:grid-cols-2 lg:gap-8">{PRODUCTS.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-28">
        <SectionHead title="What you pay" />
        <div className="panel mt-8 overflow-x-auto p-3 md:p-6">
          <table className="w-full text-left">
            <thead className="text-sm text-ink/70"><tr><th scope="col" className="px-2 py-3 md:px-4 font-medium">Product</th><th scope="col" className="px-2 py-3 md:px-4 font-medium">One-time</th><th scope="col" className="px-2 py-3 md:px-4 font-medium">Monthly</th></tr></thead>
            <tbody>{PRODUCTS.map((p) => {
              const once = p.prices.find((x) => !x.monthly), month = p.prices.find((x) => x.monthly);
              return <tr key={p.slug} className="border-t border-mist/70"><th scope="row" className="px-2 py-5 md:px-4 md:text-lg font-medium"><Link href={`/products/${p.slug}`} className="hover:text-teal">{p.name}</Link></th><td className="px-2 py-5 md:px-4">{once ? <>{rupees(once.amount)} <span className="text-sm text-ink/70">{once.per}</span></> : "None"}</td><td className="px-2 py-5 md:px-4">{month ? rupees(month.amount) : "None"}</td></tr>;
            })}</tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-28">
        <SectionHead title="How ordering works" />
        <Reveal className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(([t, d], i) => (
            <div key={t} className="panel p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink font-semibold text-beam">{i + 1}</span>
              <h3 className="mt-10 text-xl font-medium tracking-tight">{t}</h3><p className="mt-2 text-ink/70">{d}</p>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pt-20 md:pt-28 lg:grid-cols-[1fr_1.4fr]">
        <div><h2 className="display">Before you order</h2><p className="mt-4 max-w-xs text-ink/70">Something else on your mind? <Link href="/contact" className="text-teal underline underline-offset-4">Ask us</Link>.</p></div>
        <Faqs items={faq} />
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 text-center md:pt-28">
        <h2 className="display mx-auto max-w-3xl">Ready to get more reviews, or run your gym from one screen?</h2>
        <WhatsAppButton href={whatsappLink("Hello CodeBeacon, I have a question about your products: ")} className="mt-8">Ask on WhatsApp</WhatsAppButton>
      </section>
    </>
  );
}
