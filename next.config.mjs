/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Merged posts: keep old URLs working.
  async redirects() {
    return [
      { source: "/blog/javascript-closures-and-event-loop", destination: "/blog/javascript-interview-questions-and-answers", permanent: true },
      { source: "/blog/javascript-this-prototypes-classes-interview-questions", destination: "/blog/javascript-interview-questions-and-answers", permanent: true },
      { source: "/blog/react-hooks-interview-questions", destination: "/blog/react-interview-questions-and-answers", permanent: true },
      { source: "/blog/react-performance-optimization", destination: "/blog/react-interview-questions-and-answers", permanent: true },
      { source: "/blog/react-state-management-usereducer-context-libraries", destination: "/blog/react-interview-questions-and-answers", permanent: true },
      { source: "/blog/react-testing-library-jest-interview-questions", destination: "/blog/react-interview-questions-and-answers", permanent: true },
      { source: "/blog/nextjs-rendering-ssr-ssg-isr", destination: "/blog/nextjs-interview-questions-and-answers", permanent: true },
      { source: "/blog/nextjs-app-router-vs-pages-router", destination: "/blog/nextjs-interview-questions-and-answers", permanent: true },
      { source: "/blog/typescript-generics-explained", destination: "/blog/typescript-interview-questions-and-answers", permanent: true },
      { source: "/blog/typescript-utility-types-and-type-guards", destination: "/blog/typescript-interview-questions-and-answers", permanent: true },
      { source: "/blog/css-flexbox-vs-grid-interview-questions", destination: "/blog/modern-css-features-interview-questions", permanent: true },
      { source: "/blog/css-interview-questions-specificity-box-model", destination: "/blog/modern-css-features-interview-questions", permanent: true },
      { source: "/blog/responsive-design-interview-questions", destination: "/blog/modern-css-features-interview-questions", permanent: true },
      { source: "/blog/html-interview-questions-and-answers", destination: "/blog/modern-css-features-interview-questions", permanent: true },
      { source: "/blog/tailwind-css-interview-questions", destination: "/blog/modern-css-features-interview-questions", permanent: true },
      { source: "/blog/web-accessibility-interview-questions", destination: "/blog/modern-css-features-interview-questions", permanent: true },
      { source: "/blog/git-interview-questions", destination: "/blog/frontend-developer-interview-roadmap", permanent: true },
      { source: "/blog/git-branching-strategies-github-flow-trunk-based", destination: "/blog/frontend-developer-interview-roadmap", permanent: true },
      { source: "/blog/gsap-animation-interview-questions", destination: "/blog/frontend-developer-interview-roadmap", permanent: true },
      { source: "/blog/framer-motion-vs-gsap", destination: "/blog/frontend-developer-interview-roadmap", permanent: true },
      { source: "/blog/behavioral-interview-questions-for-frontend-developers", destination: "/blog/frontend-developer-interview-roadmap", permanent: true },
      { source: "/blog/frontend-system-design-interview-questions", destination: "/blog/frontend-developer-interview-roadmap", permanent: true },
      { source: "/blog/frontend-developer-interview-questions-and-answers", destination: "/blog/frontend-developer-interview-roadmap", permanent: true },
      { source: "/blog/http-rest-api-interview-questions-for-frontend", destination: "/blog/frontend-authentication-jwt-sessions-oauth-interview-questions", permanent: true },
      { source: "/blog/xss-csrf-cors-explained", destination: "/blog/frontend-authentication-jwt-sessions-oauth-interview-questions", permanent: true },
      { source: "/blog/how-browsers-render-a-page-reflow-repaint", destination: "/blog/core-web-vitals-explained-lcp-inp-cls", permanent: true },
      { source: "/blog/ai-prompt-templates-for-frontend-developers", destination: "/blog/ai-prompting-for-web-developers", permanent: true },
    ];
  },
  async headers() {
    return [{
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  },
};
export default nextConfig;
