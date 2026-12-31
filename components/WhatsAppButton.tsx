import { MessageCircle } from "lucide-react";

export default function WhatsAppButton({ href, children = "Order on WhatsApp", className = "" }: { href: string; children?: React.ReactNode; className?: string }) {
  return <a href={href} target="_blank" rel="noopener" className={`btn-dark ${className}`}><MessageCircle size={18} aria-hidden /> {children}</a>;
}
