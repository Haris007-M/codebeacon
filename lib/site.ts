export const SITE_URL = "https://codebeacon.site";
export const SITE_NAME = "CodeBeacon";
// Google AdSense publisher ID. It is public, and must match the one in public/ads.txt.
export const ADSENSE_CLIENT = "ca-pub-2844196832218613";
export const SITE_DESC = "CodeBeacon is a software house: custom websites, web apps and ready-made products, plus free interview prep for full stack, frontend, backend and Flutter developers.";
// Change this to your real email address.
export const EMAIL = "support@codebeacon.site";
// Product orders open a WhatsApp chat with this number. Country code first, digits only.
export const WHATSAPP = "923479022747";
export const WHATSAPP_LABEL = "+92 347 9022747";
export const whatsappLink = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
// Used by the author avatar, author boxes and structured data.
export const AUTHOR = {
  name: "Haris Khan",
  initials: "HK",
  role: "Web developer, 10+ years of experience",
  bio: "Haris is a web developer with more than ten years of experience building websites and web applications. He runs CodeBeacon and writes every guide on it: each answer starts short enough to say out loud, then explains the reasoning so you can handle the follow-up question.",
  linkedin: "https://www.linkedin.com/in/muhammad-haris09/",
};
