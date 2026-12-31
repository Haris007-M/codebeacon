import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import Faqs from "@/components/Faqs";
import ProductCard from "@/components/ProductCard";
import SectionHead from "@/components/SectionHead";
import WhatsAppButton from "@/components/WhatsAppButton";
import Reveal from "@/components/Reveal";
import { PRODUCTS, getProduct, orderLink, rupees } from "@/lib/products";

export const generateStaticParams = () => PRODUCTS.map((p) => ({ slug: p.slug }));
export const dynamicParams = false;

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getProduct(params.slug);
  if (!p) return {};
  const path = `/products/${p.slug}`;
  const images = [{ url: p.image, width: 1200, height: 900, alt: p.imageAlt }];
  return {
    title: p.seoTitle, description: p.description, alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: SITE_NAME, locale: "en_US", title: p.seoTitle, description: p.description, images },
    twitter: { card: "summary_large_image", title: p.seoTitle, description: p.description, images: [p.image] },
  };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const p = getProduct(params.slug);
  if (!p) notFound();
  const url = `${SITE_URL}/products/${p.slug}`;
  const once = p.prices.find((x) => !x.monthly)!, month = p.prices.find((x) => x.monthly);
  const offer = {
    "@type": "Offer", url, priceCurrency: "PKR", availability: "https://schema.org/InStock", areaServed: "PK", seller: { "@id": `${SITE_URL}/#org` },
    ...(month
      ? { priceSpecification: [
          { "@type": "UnitPriceSpecification", name: "Installation", price: once.amount, priceCurrency: "PKR" },
          { "@type": "UnitPriceSpecification", name: "Monthly subscription", price: month.amount, priceCurrency: "PKR", unitCode: "MON", referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" } },
        ] }
      : { price: once.amount, itemCondition: "https://schema.org/NewCondition" }),
  };
  const other = PRODUCTS.filter((x) => x.slug !== p.slug);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { ...(month ? { "@type": "SoftwareApplication", applicationCategory: "BusinessApplication", operatingSystem: "Web" } : { "@type": "Product", sku: p.slug, brand: { "@type": "Brand", name: SITE_NAME } }),
          "@id": `${url}#product`, name: p.name, description: p.description, url, image: [p.image, ...p.gallery.map((g) => g.src)].map((s) => SITE_URL + s), offers: offer },
        { "@type": "FAQPage", mainEntity: p.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        { "@type": "BreadcrumbList", itemListElement: [["Home", SITE_URL], ["Products", `${SITE_URL}/products`], [p.name, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
      ] }} />

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-6 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="panel p-3 md:p-4">
          <div className="relative aspect-[4/3] overflow-clip rounded-[1.5rem] bg-mist"><Image src={p.image} alt={p.imageAlt} fill priority sizes="(min-width: 1024px) 660px, 100vw" className="hero-scene object-cover" /></div>
        </div>
        <div>
          <nav aria-label="Breadcrumb" className="text-sm text-ink/70"><Link href="/" className="hover:text-teal">Home</Link> / <Link href="/products" className="hover:text-teal">Products</Link></nav>
          <h1 className="mt-4 text-balance text-4xl font-medium !leading-[1.05] tracking-[-0.03em] md:text-[3.4rem]">{p.name}</h1>
          <p className="mt-5 text-lg text-ink/75">{p.description}</p>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5">
            {p.prices.map((x) => <div key={x.per} className="flex flex-col-reverse"><dt className="mt-1 text-sm text-ink/70">{x.per}</dt><dd className="text-4xl font-medium tracking-tight">{rupees(x.amount)}</dd></div>)}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <WhatsAppButton href={orderLink(p)} />
            {p.demo && <a href={p.demo} target="_blank" rel="noopener" className="btn-line">Open the live demo <ArrowUpRight size={18} /></a>}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-28">
        <SectionHead title="What you get" />
        <Reveal className={`mt-10 grid gap-5 sm:grid-cols-2 ${p.features.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {p.features.map((f) => (
            <div key={f.title} className="panel p-7"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal text-white"><Check size={19} /></span><h3 className="mt-8 text-xl font-medium tracking-tight">{f.title}</h3><p className="mt-2 text-ink/70">{f.text}</p></div>
          ))}
        </Reveal>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-20 md:pt-28 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="display">Why it helps</h2>
          {p.intro.map((t) => <p key={t} className="mt-5 max-w-prose font-body text-lg leading-8 text-ink/85">{t}</p>)}
          <h3 className="mt-9 text-lg font-medium">Made for</h3>
          <ul className="mt-3 flex flex-wrap gap-2">{p.goodFor.map((g) => <li key={g} className="rounded-full bg-white px-4 py-2 text-sm">{g}</li>)}</ul>
        </div>
        <div className="flex justify-center rounded-[2.5rem] bg-gradient-to-br from-[#d5e5e6] to-[#f6dfb5] p-8 md:p-12">
          {p.gallery.map((g) => <Image key={g.src} src={g.src} alt={g.alt} width={g.width} height={g.height} sizes="(min-width: 1024px) 480px, 80vw" className={`h-auto rounded-2xl shadow-[0_40px_60px_-30px_rgba(11,31,51,0.6)] ${g.height > g.width ? "w-full max-w-[20rem]" : "w-full"}`} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-28">
        <SectionHead title="From order to first use" />
        <ol className="reveal mt-10 grid gap-5 md:grid-cols-3">
          {p.steps.map((s, i) => <li key={s.title} className="rounded-[2rem] bg-ink p-7 text-sea"><span className="text-4xl font-medium text-beam">{i + 1}</span><h3 className="mt-8 text-xl font-medium tracking-tight">{s.title}</h3><p className="mt-2 text-sea/80">{s.text}</p></li>)}
        </ol>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pt-20 md:pt-28 lg:grid-cols-[1fr_1.4fr]">
        <div><h2 className="display">Questions</h2><WhatsAppButton href={orderLink(p)} className="mt-7" /></div>
        <Faqs items={p.faq} />
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pt-20 md:pt-28 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col justify-between gap-8">
          <div><h2 className="display">Also from CodeBeacon</h2><Link href="/products" className="mt-5 inline-block font-semibold text-teal hover:underline">See all products</Link></div>
          {p.note && <p className="max-w-xs text-sm text-ink/70">{p.note}</p>}
        </div>
        <div className="grid gap-6">{other.map((x) => <ProductCard key={x.slug} product={x} />)}</div>
      </section>
    </>
  );
}
