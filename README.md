# CodeBeacon

Next.js 14 (App Router) + TypeScript + Tailwind + GSAP + Lucide. Pages: home, blog, blog topics, interview prep, practice, mock interview, playground, products, FAQ, about, contact, privacy policy. Products and prices live in `lib/products.ts`, topic page text in `lib/topics.ts`. Posts live in `content/posts/*.md`. Change the email in `app/contact/page.tsx`.

```
npm install
npm run dev
```

Add a post: create a new `.md` file in `content/posts` with the same front matter as the others.
Ads: AdSense needs a privacy policy page and approval. Put your ad code in `components/AdSlot.tsx`.
Deploy: push to GitHub and import into Vercel, then point codebeacon.site at it.
