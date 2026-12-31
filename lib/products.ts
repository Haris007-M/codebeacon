// Products CodeBeacon sells. Prices are in Pakistani rupees (PKR).
import { whatsappLink } from "@/lib/site";

// Add a product: copy one object, give it a unique slug and put its images in public/images/products.

export type Product = {
  slug: string;
  name: string;
  seoTitle: string;
  category: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  gallery: { src: string; alt: string; width: number; height: number }[];
  prices: { amount: number; per: string; monthly?: boolean }[];
  /** short facts shown on the card */
  facts: string[];
  intro: string[];
  features: { title: string; text: string }[];
  steps: { title: string; text: string }[];
  goodFor: string[];
  faq: [string, string][];
  demo?: string;
  note?: string;
};

export const rupees = (n: number) => `Rs ${n.toLocaleString("en-US")}`;

export const PRODUCTS: Product[] = [
  {
    slug: "google-review-card",
    name: "Google Review Card (QR + NFC)",
    seoTitle: "Google Review Card in Pakistan: NFC + QR, Rs 1,299",
    category: "Review card",
    tagline: "One tap or scan opens your review page",
    description: "A counter card with an NFC chip and a QR code. Customers tap or scan it with their phone and land on your Google review page. Rs 1,299 per card in Pakistan.",
    image: "/images/products/google-review-card.webp",
    imageAlt: "Two Google review cards with a QR code and an NFC tap area",
    gallery: [{ src: "/images/products/google-review-card-front.webp", alt: "Front of the review card: Leave us a review, tap or scan, with QR code and Tap here area", width: 788, height: 1260 }],
    prices: [{ amount: 1299, per: "per card" }],
    facts: ["NFC tap", "QR code", "No app needed"],
    intro: [
      "Most happy customers never leave a review because finding the right page takes too long. This card removes that step. It sits on your counter, table or reception desk, and the customer opens your review page with one tap or one scan.",
      "Each card carries both options on purpose. Phones with NFC open the page by touching the card. Every other phone uses the QR code with its normal camera.",
    ],
    features: [
      { title: "Tap with NFC", text: "The customer holds an NFC phone near the Tap here area and your review page opens." },
      { title: "Scan the QR code", text: "Any phone camera can read the code, so nobody is left out." },
      { title: "No app, no charging", text: "The chip has no battery, and customers do not install anything." },
      { title: "Numbered cards", text: "Every card has its own code, so several counters or branches are easy to tell apart." },
    ],
    steps: [
      { title: "Send your business name", text: "Tell us the name and city of your Google Business Profile and how many cards you need." },
      { title: "We link the card", text: "The NFC chip and the QR code are pointed at your review page." },
      { title: "Put it where people pay", text: "Place it on the counter and ask. The page opens on the customer's own phone." },
    ],
    goodFor: ["Restaurants and cafes", "Salons and clinics", "Gyms", "Shops and showrooms", "Hotels and guest houses", "Workshops and service centres"],
    faq: [
      ["How much does one card cost?", "Rs 1,299 per card. Tell us the quantity and your city when you order and we will confirm the total before you pay."],
      ["What if a customer's phone has no NFC?", "They scan the QR code on the same card with their camera. Both open the same review page."],
      ["Do I need a Google Business Profile?", "Yes. Reviews are attached to your business on Google, so the profile has to exist first."],
      ["Can I offer a discount in return for a review?", "No. Google does not allow reviews that were paid for or rewarded. Ask every customer in the same way and let them write what they think."],
    ],
    note: "CodeBeacon is an independent seller. This product is not made, sponsored or endorsed by Google. Google is a trademark of Google LLC.",
  },
  {
    slug: "gym-management-system",
    name: "Gym Management System",
    seoTitle: "Gym Management System in Pakistan with Free Website",
    category: "Software + website",
    tagline: "Members, payments and check-in, with a free website",
    description: "Gym management software with memberships, payments, attendance and QR check-in, plus a free website for your gym. Rs 10,000 installation and Rs 2,000 per month.",
    image: "/images/products/gym-management-system.webp",
    imageAlt: "The gym website from the Gym Management System on a laptop and a phone",
    gallery: [{ src: "/images/products/gym-management-login.webp", alt: "Login screen of the gym management system", width: 1200, height: 750 }],
    prices: [{ amount: 10000, per: "installation, once" }, { amount: 2000, per: "per month", monthly: true }],
    facts: ["Free website", "QR check-in", "Member portal"],
    intro: [
      "Registers and spreadsheets work until you have to find out who has not paid this month. This system keeps memberships, payments and attendance in one place, and members check in with a QR pass.",
      "Your gym also gets its own website at no extra charge: classes, coaches, membership packages and an enquiry form, designed for phones first. You can open the live demo and look through all of it.",
    ],
    features: [
      { title: "Memberships and payments", text: "See each member's plan and payments without searching through a register." },
      { title: "Attendance with QR check-in", text: "Members use a QR pass at the door and every visit is saved." },
      { title: "Member portal", text: "Members log in to see their own visits and plan." },
      { title: "Workout plans and check-ups", text: "Give members a personal workout plan and record their body check-ups." },
      { title: "Free gym website", text: "Classes, coaches, spaces and packages on a fast site that works well on phones." },
      { title: "Online enquiries", text: "Visitors choose a class, coach and membership, then send the form to your team." },
    ],
    steps: [
      { title: "Try the demo", text: "Open the live website and see what your members would see." },
      { title: "We set it up", text: "Installation adds your gym's name, packages, coaches and contact details." },
      { title: "Your team starts using it", text: "Reception creates member accounts and members begin checking in." },
    ],
    goodFor: ["Neighbourhood gyms", "Fitness studios", "Yoga and pilates studios", "Martial arts clubs", "CrossFit boxes", "Personal training studios"],
    faq: [
      ["What does the gym management system cost?", "Installation is Rs 10,000, paid once. After that it is Rs 2,000 per month."],
      ["Is the website really free?", "Yes. The gym website is included with the system and is not charged separately."],
      ["Can I see it before I buy?", "Yes. The demo website is live and linked on this page. Contact us if you would like to be shown the dashboard as well."],
      ["Can it use my gym's name and packages?", "Yes. Your name, classes, coaches and membership packages are added during installation."],
    ],
    demo: "https://gym-automation-system.vercel.app/",
  },
];

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
/** Opens WhatsApp with the order already written; the buyer fills in the blanks and sends it. */
export const orderLink = (p: Product) => whatsappLink(
  `Hello CodeBeacon, I want to order: ${p.name}\nPrice: ${p.prices.map((x) => `${rupees(x.amount)} ${x.per}`).join(" + ")}\n\nMy name: \nBusiness name: \nCity: ${p.prices.some((x) => x.monthly) ? "" : "\nHow many cards: "}`,
);
