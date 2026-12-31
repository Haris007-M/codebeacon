import JsonLd from "@/components/JsonLd";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import PageHeader from "@/components/PageHeader";
import Faqs from "@/components/Faqs";
import { AdsterraResponsive, AdsterraRect, AdsterraTower } from "@/components/Adsterra";

export const metadata: Metadata = pageMeta({ title: "FAQ", description: "Answers to common questions about CodeBeacon: our services, products and developer interview preparation.", path: "/faq", image: "/images/banners/faq.webp" });

const faqs = [
  ["What is CodeBeacon?", "A software house. We build custom websites, web applications and portals, sell ready-made products for businesses, and publish free interview guides and tests for developers."],
  ["Which developer roles do you cover?", "Full stack, frontend, backend and Flutter. The mock interview and flashcards have questions for each role. Most of the long guides on the blog cover JavaScript, React, Next.js and TypeScript."],
  ["Can you build software for my business?", "Yes. The Services page lists what we build. Send a short description on WhatsApp or through the Contact page and we will reply with the next steps."],
  ["Is the content free?", "Yes. All articles are free to read. The site is supported by ads."],
  ["Who is it for?", "Beginners preparing for a first role through to experienced developers refreshing the fundamentals."],
  ["How often is new content added?", "We publish new articles regularly and update older ones when frameworks change."],
  ["How should I use the articles?", "Read the short answer first, say it out loud in your own words, then read the detail. Then try building a small example."],
  ["Do you collect my personal data?", "You can read everything without giving any details. If you contact us or place an order, we use what you send only to deal with that request. See the Privacy Policy for how analytics and advertising cookies work."],
  ["Do you sell anything?", "Yes. The articles and practice tools are free. Separately, we sell Google review cards and a gym management system, listed on the Products page, and build custom software, described on the Services page."],
  ["I found a mistake. What should I do?", "Please email us from the Contact page and we will correct it."],
];

export default function Faq() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <PageHeader art="faq" title="Frequently asked questions" intro="Quick answers about our work, our products and how to prepare." />
      <div className="mx-auto max-w-4xl px-5 py-16">
        <Faqs items={faqs} />
        <AdsterraResponsive className="!mt-16" />
      </div>
    </>
  );
}
