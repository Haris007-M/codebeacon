import fs from "fs";
const sub = (p, o, n) => { let s = fs.readFileSync(p, "utf8"); if (!s.includes(o)) throw new Error(p + ": " + o.slice(0, 60)); fs.writeFileSync(p, s.replace(o, () => n)); };
const SCOPE = "React, Next.js, JavaScript, TypeScript, modern CSS, web security and performance, and AI tools for developers";
sub("lib/site.ts", "React, Next.js, JavaScript, TypeScript, Tailwind CSS, GSAP, Framer Motion and Git.", "React, Next.js, JavaScript, TypeScript, modern CSS, web security and AI tools for developers.");
sub("app/blog/page.tsx", "React, Next.js, JavaScript, TypeScript, Tailwind CSS, GSAP, Framer Motion and Git.", SCOPE + ".");
sub("app/faq/page.tsx", "React, Next.js, JavaScript, TypeScript, Tailwind CSS, GSAP, Framer Motion and Git.", SCOPE + ".");
sub("app/layout.tsx", '"TypeScript", "Tailwind CSS", "GSAP", "Framer Motion", "Git interview questions",', '"TypeScript interview questions", "modern CSS", "AI tools for developers", "React 19",');
sub("app/opengraph-image.tsx", "React · Next.js · TypeScript · Tailwind · GSAP · Git", "React · Next.js · TypeScript · CSS · AI tools");
sub("components/Hero.tsx", "the latest changes in React, Next.js, Tailwind CSS, GSAP, Git and frontend development.", "the latest changes in React, Next.js, TypeScript, modern CSS and AI tools for developers.");
// about
sub("app/about/page.tsx", `const topics = ["React", "Next.js", "JavaScript", "TypeScript", "Tailwind CSS", "GSAP", "Framer Motion", "Git", "HTML and CSS", "Web performance and accessibility", "Frontend system design", "AI tools for web developers (prompting, code review, MCP)", "Modern CSS"];`, `const topics = ["React and React 19", "Next.js and Server Components", "JavaScript and async code", "TypeScript", "Modern CSS", "Authentication and web security", "Core Web Vitals and performance", "AI tools for web developers (prompting, code review, MCP)"];`);
sub("app/about/page.tsx", "React, Next.js, JavaScript, TypeScript, Tailwind CSS, GSAP, Framer Motion and Git, plus guides", "React, Next.js, JavaScript, TypeScript, modern CSS, web security and performance, plus guides");
// home
sub("app/page.tsx", `  { name: "React", icon: Code2 }, { name: "Next.js", icon: Layers }, { name: "JavaScript", icon: Braces }, { name: "TypeScript", icon: FileType },
  { name: "Tailwind CSS", icon: Palette }, { name: "GSAP", icon: Clapperboard }, { name: "Framer Motion", icon: Sparkles }, { name: "Git", icon: GitBranch },`, `  { name: "React", icon: Code2 }, { name: "Next.js", icon: Layers }, { name: "JavaScript", icon: Braces },
  { name: "TypeScript", icon: FileType }, { name: "Frontend", icon: Palette }, { name: "AI & Tools", icon: Bot },`);
sub("app/page.tsx", 'className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"', 'className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4"');
sub("app/page.tsx", "HTML, CSS, JavaScript and Git come first.", "HTML, CSS and JavaScript come first.");
sub("app/page.tsx", "Try the closures article", "Try the JavaScript guide");
sub("app/page.tsx", 'text: "React, Next.js and TypeScript: rendering, hooks, data fetching and types.", href: "/blog?topic=react"', 'text: "React, Next.js and TypeScript: rendering, hooks, data fetching and types.", href: "/blog?topic=react"');
sub("app/page.tsx", 'text: "Questions and answers"', 'text: "Guides and answers"');
// playground
sub("app/playground/page.tsx", "See <Link href=\"/blog/javascript-interview-questions-and-answers\" className=\"text-teal underline\">closures and the event loop</Link>,", "See the <Link href=\"/blog/javascript-interview-questions-and-answers\" className=\"text-teal underline\">JavaScript interview questions</Link> (closures, the event loop, <code>this</code>),");
// interview prep
sub("app/interview-prep/page.tsx", "React, Next.js, JavaScript, Tailwind CSS, animation and Git interviews.", "React, Next.js, JavaScript, TypeScript, CSS, web security and AI tools interviews.");
sub("app/interview-prep/page.tsx", `  { icon: Palette, name: "Tailwind CSS", items: ["Utility-first approach", "Responsive and dark mode", "Theme customization", "Component extraction"] },
  { icon: Clapperboard, name: "GSAP and Framer Motion", items: ["Timelines and ScrollTrigger", "Cleanup in React", "AnimatePresence and layout", "Reduced motion"] },
  { icon: GitBranch, name: "Git", items: ["Merge vs rebase", "Reset vs revert", "Stash and cherry-pick", "Resolving conflicts"] },`, `  { icon: FileType, name: "TypeScript", items: ["any, unknown and never", "Narrowing and unions", "Generics and utility types", "Typing React code"] },
  { icon: Palette, name: "Modern CSS", items: ["Container queries and :has()", "Cascade layers and nesting", "Grid, subgrid and dvh units", "Reduced motion and contrast"] },
  { icon: ShieldCheck, name: "Security and performance", items: ["Cookies vs tokens, sessions vs JWT", "XSS, CSRF and CORS basics", "LCP, INP and CLS", "Measure before optimising"] },`);
sub("app/interview-prep/page.tsx", "import { Code2, Layers, Braces, Palette, Clapperboard, GitBranch, Check } from \"lucide-react\";", "import { Code2, Layers, Braces, Palette, FileType, ShieldCheck, Check } from \"lucide-react\";");
console.log("ok");
