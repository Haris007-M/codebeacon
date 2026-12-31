"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Lighthouse } from "./scene";

const POSTER = "/images/lighthouse";
const STACKED = "(max-width: 1023px)"; // phones and tablets, where the hero text is stacked (below `lg`)
const STILL = "(prefers-reduced-motion: reduce)";

/** The finished scene as a picture: for reduced motion, data saver, or devices that cannot run it smoothly. */
function LitPoster() {
  return (
    <picture>
      <source media={STACKED} srcSet={`${POSTER}/lit-tall.webp`} />
      <img src={`${POSTER}/lit-wide.webp`} alt="" className="hero-fade absolute inset-0 h-full w-full object-cover object-top sm:object-[50%_23%] lg:object-center" />
    </picture>
  );
}

/**
 * Starts the 3D scene once the page has loaded, on top of a poster of its first frame.
 * It measures the graphics card and picks a resolution it can animate smoothly, holds still while the page scrolls,
 * stops when off screen, and falls back to a picture on devices that are too slow.
 */
export default function LighthouseStage() {
  const host = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const wake = useRef<() => void>(() => {});
  const [mode, setMode] = useState<"wait" | "live" | "done" | "still">("wait");
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const el = host.current!;
    if (matchMedia(STILL).matches) return; // the poster is already the finished picture
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if (nav.connection?.saveData || (nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) { setMode("still"); return; }

    let gone = false, stage: Lighthouse | undefined, raf = 0, visible = true, onScreen: IntersectionObserver | undefined, onSize: ResizeObserver | undefined, onScroll = () => {};
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700";
    canvas.setAttribute("aria-hidden", "true");

    const giveUp = () => { if (gone) return; cancelAnimationFrame(raf); canvas.remove(); setMode("still"); };

    async function start() {
      try {
        const { createLighthouse, INTRO } = await import("./scene");
        if (gone) return;
        const made = await createLighthouse(canvas, { font: getComputedStyle(document.body).fontFamily });
        if (gone) { made.dispose(); return; }
        stage = made;
        let t = 0, last = 0, slow = 0, quality = 1, busyUntil = 0, ambient = true;
        const fit = () => {
          const w = el.clientWidth, h = el.clientHeight;
          const section = el.closest("section")!, above = section.querySelector<HTMLElement>("[data-hero-top]")!, below = section.querySelector<HTMLElement>("[data-hero-text]")!;
          const room = matchMedia(STACKED).matches ? { top: above.offsetTop + above.offsetHeight + 4, bottom: below.offsetTop } : null;
          const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(4e6 / (w * h))); // of the screen; the scene itself uses fewer pixels
          if (w && h) made.resize(w, h, ratio, Math.min(1, Math.sqrt(1.3e6 / (w * h)) / ratio) * quality, room);
        };
        // Scrolling always wins: the scene holds still while the page moves, so the graphics card is free for it.
        onScroll = () => { busyUntil = performance.now() + 180; };
        window.addEventListener("scroll", onScroll, { passive: true });
        const loop = (now: number) => {
          raf = 0;
          if (gone || !visible || document.hidden || paused.current) { last = 0; return; }
          if (t > INTRO && !ambient) return;
          raf = requestAnimationFrame(loop);
          if (now < busyUntil) { last = 0; return; }
          if (t > INTRO && last && now - last < 30) return; // calm water needs no more than 30 frames a second
          const gap = last ? now - last : 16;
          last = now;
          t += Math.min(gap, 50) / 1000;
          made.render(t);
          // still too slow: draw fewer pixels, and if that is not enough keep the last picture instead of stuttering
          slow = Math.max(0, slow + (gap > 45 ? 1 : -1));
          if (slow > 6) {
            slow = 0;
            if (quality > 0.5) { quality *= 0.8; fit(); } else if (t > INTRO) settle();
          }
        };
        const settle = () => { ambient = false; quality = 1; fit(); made.render(t); setMode("done"); };
        wake.current = () => { if (!raf && !gone) raf = requestAnimationFrame(loop); };
        fit();
        // Time a few frames before showing anything, then pick a resolution this device can animate smoothly.
        let cost = made.measure(0);
        for (let i = 0; i < 3 && cost > 15 && quality > 0.5; i++) { quality = Math.max(0.5, quality * Math.max(0.6, Math.sqrt(14 / cost))); fit(); cost = made.measure(0); }
        if (cost > 45) { giveUp(); made.dispose(); stage = undefined; return; }
        el.append(canvas);
        made.render(0);
        requestAnimationFrame(() => { canvas.classList.replace("opacity-0", "opacity-100"); setMode("live"); setTimeout(() => wake.current(), 250); });
        onSize = new ResizeObserver(() => { fit(); if (!raf) made.render(t); });
        onSize.observe(el);
        onScreen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake.current(); });
        onScreen.observe(el);
        document.addEventListener("visibilitychange", onTab);
        canvas.addEventListener("webglcontextlost", giveUp);
      } catch {
        giveUp();
      }
    }
    const onTab = () => { if (!document.hidden) wake.current(); };

    const begin = () => ("requestIdleCallback" in window ? requestIdleCallback(() => !gone && start(), { timeout: 1200 }) : setTimeout(() => !gone && start(), 300));
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("load", begin);
      document.removeEventListener("visibilitychange", onTab);
      window.removeEventListener("scroll", onScroll);
      onScreen?.disconnect(); onSize?.disconnect(); stage?.dispose(); canvas.remove();
    };
  }, []);

  return (
    <>
      <div ref={host} className="absolute inset-0">
        <picture>
          <source media={`${STILL} and ${STACKED}`} srcSet={`${POSTER}/lit-tall.webp`} />
          <source media={STILL} srcSet={`${POSTER}/lit-wide.webp`} />
          <source media={STACKED} srcSet={`${POSTER}/dark-tall.webp`} />
          <img src={`${POSTER}/dark-wide.webp`} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-top sm:object-[50%_23%] lg:object-center" />
        </picture>
        {mode === "still" && <LitPoster />}
      </div>
      {mode === "live" && (
        <button type="button" onClick={() => { paused.current = !paused.current; setStopped(paused.current); wake.current(); }} aria-label={stopped ? "Play the background animation" : "Pause the background animation"}
          className="absolute right-4 top-[5.6rem] z-30 flex h-11 w-11 sm:right-5 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-beam hover:text-ink lg:bottom-6 lg:left-1/2 lg:right-auto lg:top-auto lg:-translate-x-1/2">
          {stopped ? <Play size={17} aria-hidden /> : <Pause size={17} aria-hidden />}
        </button>
      )}
    </>
  );
}
