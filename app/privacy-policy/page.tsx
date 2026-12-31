import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = pageMeta({ title: "Privacy Policy", description: "How CodeBeacon handles data, cookies and advertising.", path: "/privacy-policy", image: "/images/banners/privacy.webp" });

export default function Privacy() {
  return (
    <>
      <PageHeader art="privacy" title="Privacy Policy" intro="Last updated: December 2026" />
      <div className="prose-post mx-auto px-6 py-16">
        <h2>Information we collect</h2>
        <p>CodeBeacon does not require an account, and you can read everything without giving your name, email or phone number. Our servers and hosting provider may record standard technical data such as IP address, browser type and pages visited.</p>
        <p>If you write to us or order a product, we use the details you send (such as your name, email, business name and city) to reply, to prepare the order and to deliver it. Product orders are sent through WhatsApp, so WhatsApp also handles those messages under its own privacy policy.</p>
        <h2>Cookies and analytics</h2>
        <p>We may use cookies and analytics tools to understand how visitors use the site and to improve it. You can disable cookies in your browser settings.</p>
        <p>We use <strong>Google Analytics 4</strong>, provided by Google, to measure traffic: which pages are read, how long visitors stay and roughly where they come from (country level). Google Analytics uses cookies and similar identifiers. You can opt out with the <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer">Google Analytics opt-out browser add-on</a>.</p>
        <h2>Third-party services we use</h2>
        <ul>
          <li><strong>Google AdSense (Google LLC):</strong> displays advertising and may use cookies, web beacons and advertising identifiers to show ads and measure them. See <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">how Google uses data from sites that use its services</a>.</li>
          <li><strong>Google Analytics 4 (Google LLC):</strong> website analytics, described above.</li>
          <li><strong>Adsterra:</strong> an advertising network whose banner or native ads may appear on some pages. Adsterra may set cookies to serve and measure ads. See the <a href="https://adsterra.com/privacy-policy/" rel="noopener noreferrer">Adsterra privacy policy</a>.</li>
          <li><strong>Vercel Inc.:</strong> hosts the website and may process technical data such as IP addresses to deliver pages and protect the service.</li>
        </ul>
        <h2>Advertising</h2>
        <p>Third-party vendors, including Google, may use cookies to serve ads based on your previous visits to this and other websites. You can opt out of personalized advertising at Google Ads Settings. Third-party vendors have their own privacy policies.</p>
        <p>Google uses advertising cookies to serve ads based on your visits to this and other sites. You can manage personalised ads in <a href="https://adssettings.google.com" rel="noopener noreferrer">Google Ads Settings</a>, or opt out of many third-party vendors' use of cookies for personalised advertising at <a href="https://www.aboutads.info" rel="noopener noreferrer">aboutads.info</a> and <a href="https://www.youronlinechoices.com" rel="noopener noreferrer">youronlinechoices.com</a>. Visitors in the European Economic Area, the United Kingdom and Switzerland may be shown a consent message before personalised ads are served.</p>
        <p>Ads are always kept separate from article content and we do not change content because of an advertiser.</p>
        <h2>Affiliate links</h2>
        <p>Some links may be affiliate links. If you buy through them we may earn a commission at no extra cost to you.</p>
        <h2>External links</h2>
        <p>The site links to other websites. We are not responsible for their content or privacy practices.</p>
        <h2>Your rights</h2>
        <p>Depending on where you live (for example the EEA, United Kingdom or California) you may have the right to ask what data we hold, to have it corrected or deleted, and to object to certain processing. Apart from messages and orders you send us, we do not collect personal details such as your name or email, so most data is held by the services listed above; you can use their tools to manage it. For any request, contact us using the details below.</p>
        <h2>Data retention and security</h2>
        <p>We do not keep a user database. Analytics data is retained according to the settings of our analytics provider. The site is served over HTTPS.</p>
        <h2>Children</h2>
        <p>CodeBeacon is not directed at children under 13 and we do not knowingly collect their data.</p>
        <h2>Changes</h2>
        <p>We may update this policy and will change the date above when we do.</p>
        <h2>Contact</h2>
        <p>Questions about this policy? Email us from the <a href="/contact">Contact page</a> or write to support@codebeacon.site.</p>
      </div>
    </>
  );
}
