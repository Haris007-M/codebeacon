import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Mail, MessageCircle, MessageSquareText } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/ContactForm";
import { EMAIL, WHATSAPP_LABEL, whatsappLink } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Contact", description: "Get in touch with CodeBeacon to start a project, order a product, report a correction, request an interview topic or discuss a partnership.", path: "/contact", image: "/images/banners/contact.webp" });

export default function Contact() {
  return (
    <>
      <PageHeader art="contact" title="Contact" intro="Start a project, order a product or ask for an interview topic." />
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-2">
          <div className="panel p-6">
            <MessageCircle className="text-teal" size={26} />
            <h2 className="mt-3 text-lg font-bold">WhatsApp for orders and projects</h2>
            <a href={whatsappLink("Hello CodeBeacon, I have a question about your products or services: ")} target="_blank" rel="noopener" className="font-semibold text-teal underline underline-offset-4">{WHATSAPP_LABEL}</a>
          </div>
          <div className="panel p-6">
            <Mail className="text-teal" size={26} />
            <h2 className="mt-3 text-lg font-bold">Email</h2>
            <a href={`mailto:${EMAIL}`} className="font-semibold text-teal underline underline-offset-4">{EMAIL}</a>
          </div>
          <div className="panel p-6">
            <MessageSquareText className="text-teal" size={26} />
            <h2 className="mt-3 text-lg font-bold">Good reasons to write</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-ink/70">
              <li>A website, app or system you want <a href="/services" className="text-teal underline">built</a></li><li>Orders and questions about our <a href="/products" className="text-teal underline">products</a></li><li>Corrections to an article</li><li>Interview topics you want covered</li><li>Advertising or partnerships</li>
            </ul>
          </div>
        </div>
        <div className="lg:col-span-3"><ContactForm /></div>
      </div>
    </>
  );
}
