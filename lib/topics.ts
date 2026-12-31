import type { Topic } from "@/lib/practice";

// Text for the topic pages (/blog/topic/<slug>). The slug must match the slug of a post category.
export type TopicInfo = { slug: string; name: string; title: string; description: string; intro: string[]; checks: string[]; cards: Topic[]; next: [string, string][] };

export const TOPIC_INFO: TopicInfo[] = [
  {
    slug: "react", name: "React", title: "React Interview Questions and Guides",
    description: "React interview guides and quick answers: rendering, hooks, keys, context, performance and what changed in React 19, with code examples.",
    intro: ["React questions nearly always come back to one idea: what makes a component render again, and what React does with the result. If you can explain that clearly, questions about keys, memoisation, effects and context become variations of the same answer.", "Start with the core questions, then read the React 19 guide. Interviewers now ask about Actions, useActionState and the use API, even at companies that have not upgraded yet."],
    checks: ["Explain a re-render without saying “the virtual DOM is fast”", "Write an effect with correct cleanup", "Say when memo does not help", "Describe one React 19 Action from form to error state"],
    cards: ["React"], next: [["/blog/topic/next-js", "Next.js guides"], ["/practice", "React flashcards"]],
  },
  {
    slug: "next-js", name: "Next.js", title: "Next.js Interview Questions and Guides",
    description: "Next.js interview guides and quick answers: App Router, Server and Client Components, SSG, SSR, ISR, caching and Server Actions.",
    intro: ["Next.js interviews are mostly about where code runs and when. You will be asked which parts of a page render on the server, which are sent to the browser, and what is cached in between.", "The Server Components guide covers the boundary that trips most people up. The main question list covers rendering strategies, caching, middleware and metadata."],
    checks: ["Choose between static, dynamic and revalidated rendering for a real page", "Explain what “use client” does and does not do", "Validate and authorise a Server Action", "Name two reasons a page became dynamic by accident"],
    cards: ["Next.js"], next: [["/blog/topic/react", "React guides"], ["/mock-interview", "Timed mock interview"]],
  },
  {
    slug: "javascript", name: "JavaScript", title: "JavaScript Interview Questions and Guides",
    description: "JavaScript interview guides and quick answers: closures, this, the event loop, promises, async/await and coding problems with solutions.",
    intro: ["JavaScript fundamentals decide more frontend interviews than any framework. Expect to predict the output of a short snippet, explain why it behaves that way, and then write a small utility such as debounce or memoize.", "Work through the core questions first, move on to promises and async/await, and finish with the coding problems. You can run the same kind of problem with automatic tests in the playground."],
    checks: ["Predict the order of a promise, a timer and a synchronous log", "Explain this for four ways of calling a function", "Write debounce from memory", "Say why fetch does not reject on a 404"],
    cards: ["JavaScript"], next: [["/playground", "Coding playground"], ["/blog/topic/typescript", "TypeScript guides"]],
  },
  {
    slug: "typescript", name: "TypeScript", title: "TypeScript Interview Questions and Guides",
    description: "TypeScript interview guide and quick answers: unknown vs any, narrowing, generics, utility types, mapped types and typing React.",
    intro: ["TypeScript questions are rarely about syntax. Interviewers want to see that you use types to make wrong states impossible, rather than to silence the compiler.", "Be ready to compare any, unknown and never, to narrow a union safely, and to write one small generic function. For React roles, add props, events and refs to that list."],
    checks: ["Narrow unknown data from an API safely", "Write a generic with a constraint", "Model loading, error and success as one union", "Explain Pick, Omit, Partial and Record with an example"],
    cards: ["TypeScript"], next: [["/blog/topic/react", "React guides"], ["/practice", "TypeScript flashcards"]],
  },
  {
    slug: "frontend", name: "Frontend", title: "Frontend Interview Guides: CSS, Security and Performance",
    description: "Frontend interview guides beyond the framework: a study roadmap, modern CSS, authentication and web security, and Core Web Vitals.",
    intro: ["Good frontend interviews go past the framework. They ask how a layout adapts, how a login is kept safe, and why a page feels slow. These guides cover the platform knowledge that every framework depends on.", "Not sure where to begin? The roadmap puts the topics in order and gives you a four-week plan."],
    checks: ["Build a responsive card without a media query", "Choose where to store a session and defend the choice", "Tell XSS and CSRF apart, with one defence for each", "Name the usual cause of a poor LCP, INP and CLS"],
    cards: ["CSS & HTML", "Web & Security"], next: [["/interview-prep", "Interview checklist"], ["/blog/topic/javascript", "JavaScript guides"]],
  },
  {
    slug: "ai-tools", name: "AI & Tools", title: "AI Tools for Web Developers: Guides and Interview Questions",
    description: "Guides to working with AI as a web developer: writing prompts that give usable code, reviewing generated code and understanding MCP.",
    intro: ["Teams now ask how you work with AI assistants, not whether you do. A strong answer shows judgement: what you hand over, what context you provide, and how you check the result before it ships.", "These guides cover prompting, reviewing generated code, and the Model Context Protocol, which connects assistants to real tools and data."],
    checks: ["Turn a vague request into a prompt with context and checks", "List the mistakes you look for in generated code", "Explain MCP in two sentences", "Say what you would never paste into an assistant"],
    cards: ["AI for developers"], next: [["/practice", "AI flashcards"], ["/blog/topic/frontend", "Frontend guides"]],
  },
];
export const getTopic = (slug: string) => TOPIC_INFO.find((t) => t.slug === slug);
/** Every category has a page; a new category without text here falls back to the blog. */
export const topicHref = (slug: string) => (getTopic(slug) ? `/blog/topic/${slug}` : "/blog");
