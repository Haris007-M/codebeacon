"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Mail } from "lucide-react";
import Logo from "@/components/Logo";

type Item = { href: string; label: string; note?: string };
const prep: Item[] = [
  { href: "/interview-prep", label: "Interview Prep", note: "Roles, tracks and checklists" },
  { href: "/practice", label: "Practice", note: "Flashcards and a quiz" },
  { href: "/mock-interview", label: "Mock Interview", note: "Timed questions for your role" },
  { href: "/playground", label: "Playground", note: "Coding problems with tests" },
  { href: "/faq", label: "FAQ", note: "Quick answers" },
];
// Desktop order. An entry with `items` opens a menu. Contact is the button at the end.
const desktop: (Item & { items?: Item[] })[] = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/products", label: "Products" },
  { href: "#prep", label: "Interviews", items: prep },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
];
const groups = [
  { title: "Company", links: [desktop[0], desktop[1], desktop[2], desktop[5], { href: "/contact", label: "Contact" }] },
  { title: "Interview prep", links: [desktop[4], ...prep] },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const [hover, setHover] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);
  const [menuTop, setMenuTop] = useState(84);
  const header = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const path = usePathname();
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const here = (l: (typeof desktop)[number]) => (l.items ? l.items.some((s) => active(s.href)) : active(l.href));
  const spot = hover ?? desktop.find(here)?.href ?? null; // the link the highlight sits on

  useEffect(() => { setOpen(false); setMenu(false); setHover(null); }, [path]);
  useEffect(() => {
    const on = () => { setScrolled(window.scrollY > 24); setOverHero(window.scrollY < window.innerHeight - 110); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const measure = () => {
      const a = spot ? ul.querySelector<HTMLElement>(`[data-spot="${spot}"]`) : null;
      setBox(a && a.offsetWidth ? { left: a.parentElement!.offsetLeft + (a.offsetParent === a.parentElement ? a.offsetLeft : 0), width: a.offsetWidth } : null);
    };
    measure();
    const size = new ResizeObserver(measure);
    size.observe(ul);
    return () => size.disconnect();
  }, [spot]);
  // The phone menu scrolls in the space below the header, so nothing can slide under the logo.
  useEffect(() => {
    if (!open) return;
    const fit = () => { setMenuTop(header.current!.getBoundingClientRect().bottom); if (window.innerWidth >= 1024) setOpen(false); };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [open]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setMenu(false); } };
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);

  const dark = open || (path === "/" && overHero); // dark glass over the night hero and the open menu
  const glass = dark ? "glass-dark" : "glass";
  const bar = "absolute left-1/2 top-1/2 -ml-2.5 -mt-px h-0.5 w-5 rounded-full bg-current transition-all duration-300";

  return (
    <>
      <header ref={header} className="pointer-events-none sticky top-0 z-50 w-full">
        <nav className="mx-auto flex h-[5.25rem] max-w-[86rem] items-center justify-between gap-4 px-4 sm:px-5" aria-label="Main">
          <Link href="/" aria-label="CodeBeacon home" className={`pointer-events-auto -ml-1 flex h-[3.375rem] items-center rounded-full border border-transparent pl-2 pr-5 transition-[background-color,border-color,box-shadow] duration-500 ${scrolled && !open ? glass : ""}`}><Logo light={dark} /></Link>
          <div className={`nav-open pointer-events-auto flex items-center gap-1 rounded-full p-1.5 text-[0.9rem] font-medium transition-[background-color,border-color,box-shadow] duration-500 ${glass}`}>
            <ul ref={list} onMouseLeave={() => setHover(null)} className="relative hidden items-center lg:flex">
              <li aria-hidden className={`pointer-events-none absolute left-0 top-0 h-10 rounded-full transition-[transform,width,opacity,background-color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${dark ? "bg-white" : "bg-ink"} ${box ? "" : "opacity-0"}`} style={{ width: box?.width ?? 0, transform: `translateX(${box?.left ?? 0}px)` }} />
              {desktop.map((l) => {
                const on = spot === l.href;
                const cls = `relative flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-4 transition-colors duration-300 ${on ? (dark ? "text-ink" : "text-white") : dark ? "text-white" : "text-ink"} ${on && !box ? (dark ? "bg-white" : "bg-ink") : ""}`;
                const point = { "data-spot": l.href, onMouseEnter: () => setHover(l.href), onFocus: () => setHover(l.href), onBlur: () => setHover(null), className: cls };
                if (!l.items) return <li key={l.href}><Link href={l.href} aria-current={active(l.href) ? "page" : undefined} {...point}>{l.label}</Link></li>;
                return (
                  <li key={l.href} className="relative" onMouseEnter={() => setMenu(true)} onMouseLeave={() => setMenu(false)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenu(false); }}>
                    {/* a mouse has already opened the menu by hovering, so a click only closes it from the keyboard */}
                    <button type="button" aria-expanded={menu} aria-controls="prep-menu" onClick={(e) => setMenu(e.detail ? true : !menu)} {...point}>{l.label}<ChevronDown size={15} aria-hidden className={`transition-transform duration-300 ${menu ? "rotate-180" : ""}`} /></button>
                    <div id="prep-menu" className={`absolute left-1/2 top-full pt-4 transition-[opacity,transform,visibility] duration-300 -translate-x-1/2 ${menu ? "visible opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
                      <ul className="w-72 rounded-[1.75rem] border border-white/70 bg-white p-2 text-ink shadow-[0_18px_50px_-14px_rgba(11,31,51,0.35)]">
                        {l.items.map((s) => (
                          <li key={s.href}><Link href={s.href} aria-current={active(s.href) ? "page" : undefined} className={`block rounded-[1.25rem] px-4 py-2.5 transition-colors hover:bg-sea ${active(s.href) ? "bg-sea" : ""}`}><span className="block font-medium">{s.label}</span><span className="block text-sm font-normal text-ink/70">{s.note}</span></Link></li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Link href="/contact" aria-current={active("/contact") ? "page" : undefined}
              className={`hidden h-10 items-center gap-2 rounded-full border px-4 transition-colors duration-300 sm:flex ${active("/contact") && !dark ? "border-ink bg-ink text-white" : dark ? "border-white/20 bg-white/15 text-white hover:border-beam hover:bg-beam hover:text-ink" : "border-ink/5 bg-white/75 text-ink hover:border-beam hover:bg-beam"}`}><Mail size={16} aria-hidden /> Contact</Link>
            <button onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu"
              className={`relative h-11 w-11 rounded-full transition-colors lg:hidden ${dark ? "bg-white/15 text-white" : "bg-ink text-white"}`}>
              <span className={bar} style={{ transform: open ? "rotate(45deg)" : "translateY(-6px)" }} />
              <span className={bar} style={{ opacity: open ? 0 : 1, transform: open ? "scaleX(0)" : "none" }} />
              <span className={bar} style={{ transform: open ? "rotate(-45deg)" : "translateY(6px)" }} />
            </button>
          </div>
        </nav>
      </header>

      <div id="mobile-menu" aria-hidden={!open}
        className={`fixed inset-0 z-40 bg-ink transition-[opacity,visibility] duration-300 lg:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}>
        <div className="absolute inset-x-0 bottom-0 overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3" style={{ top: menuTop }}>
        <div className="mx-auto flex max-w-md flex-col gap-5">
          {groups.map((g, gi) => (
            <div key={g.title}>
              <p className="px-4 text-sm font-medium text-sea/60">{g.title}</p>
              <div className="mt-1 flex flex-col">
                {g.links.map((l, i) => (
                  <Link key={l.href} href={l.href} tabIndex={open ? 0 : -1} aria-current={active(l.href) ? "page" : undefined} style={{ transitionDelay: open ? `${80 + (gi * 4 + i) * 40}ms` : "0ms" }}
                    className={`flex min-h-11 items-center rounded-2xl px-4 text-xl font-medium transition-all duration-300 active:bg-white/10 ${open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"} ${active(l.href) ? "bg-white/10 text-beam" : "text-sea"}`}>
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        </div>
      </div>
    </>
  );
}
