import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

const description = `How ${SITE_NAME} handles your data: tools run in your browser, files are not uploaded, and only contact form messages are stored.`;
const title = "Privacy Policy";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/privacy-policy" },
  openGraph: { title, description, url: "/privacy-policy", siteName: SITE_NAME },
  twitter: { card: "summary_large_image", title, description },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" intro="This policy explains what information is and isn't collected when you use the site.">
      <h2>Files and text you process</h2>
      <p>
        PDF, image, text, calculator, color, developer and generator tools run entirely in your browser. The files, text and values you enter are processed on your device and are not transmitted to our servers.
      </p>
      <h2>Information we store</h2>
      <p>
        If you send a message through the contact form, Web3Forms receives your name, email address, optional subject and message and forwards them to our inbox so we can respond. We don&apos;t use it for marketing.
      </p>
      <h2>Data kept in your browser</h2>
      <p>
        The site saves a few preferences in your browser&apos;s local storage: your theme and currency choices, the sidebar state and a short list of recently used tools for the search box. This information stays on your device and you can clear it at any time through your browser settings.
      </p>
      <h2>Cookies and analytics</h2>
      <p>The site does not set advertising or tracking cookies. Standard server logs (such as IP address and requested URL) may be kept by the hosting provider for security and reliability.</p>
      <h2>Third-party resources</h2>
      <p>Fonts are self-hosted by the application at build time. The tools bundle their libraries rather than loading them from third-party services.</p>
      <h2>Your choices</h2>
      <p>To ask us to delete a message you sent through the contact form, contact us using the same form and mention the email address you used.</p>
      <h2>Changes</h2>
      <p>If this policy changes, the updated version will be published on this page.</p>
    </LegalPage>
  );
}
