import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { LegalPage } from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

const description = `Contact the ${SITE_NAME} team to report a bug, suggest a new tool or ask a question.`;
const title = "Contact";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/contact" },
  openGraph: { title, description, url: "/contact", siteName: SITE_NAME },
  twitter: { card: "summary_large_image", title, description },
};

export default function ContactPage() {
  return (
    <LegalPage title="Contact" intro="Report a problem, suggest a tool or ask a question. We read every message.">
      <div className="card" style={{ padding: 24, marginTop: 8 }}>
        <ContactForm />
      </div>
      <p style={{ marginTop: 16, fontSize: 14 }}>
        Web3Forms delivers your message to our inbox. See our <a href="/privacy-policy">Privacy Policy</a> for details.
      </p>
    </LegalPage>
  );
}
