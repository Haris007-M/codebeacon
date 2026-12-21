// Ad unit slot ids from AdSense (Ads > By ad unit > Display ads). Set in .env / Vercel.
export const AD_SLOTS = {
  postTop: process.env.NEXT_PUBLIC_AD_SLOT_POST_TOP,
  postBottom: process.env.NEXT_PUBLIC_AD_SLOT_POST_BOTTOM,
  listing: process.env.NEXT_PUBLIC_AD_SLOT_LISTING,
};

// Adsterra shows only when NEXT_PUBLIC_AD_MODE=live. Anything else (or unset) keeps it off,
// so the site stays clean while AdSense reviews it. Keep it on "review" until AdSense approves the site.
// Popunder ads were removed on purpose: they conflict with AdSense program policies.
export const SHOW_ADSTERRA = process.env.NEXT_PUBLIC_AD_MODE === "live";
