import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

const description = `The terms that apply when you use the free online tools provided by ${SITE_NAME}.`;
const title = "Terms and Conditions";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/terms-and-conditions" },
  openGraph: { title, description, url: "/terms-and-conditions", siteName: SITE_NAME },
  twitter: { card: "summary_large_image", title, description },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms and Conditions" intro={`By using ${SITE_NAME} you agree to these terms.`}>
      <h2>Use of the service</h2>
      <p>The tools are provided free of charge for personal and commercial use. You agree not to misuse the site, attempt to disrupt it or use it for unlawful purposes.</p>
      <h2>Your content</h2>
      <p>You keep all rights to the files and text you work with. Because tools run in your browser, you are responsible for keeping backups of your original files.</p>
      <h2>No warranty</h2>
      <p>The tools are provided &quot;as is&quot; without warranties of any kind. Results such as calculator outputs, conversions, summaries and analyses are estimates for convenience and are not financial, medical, legal or professional advice. Check important results independently.</p>
      <h2>Limitation of liability</h2>
      <p>To the maximum extent permitted by law, {SITE_NAME} is not liable for any loss or damage arising from the use of, or inability to use, the tools.</p>
      <h2>Changes to the service</h2>
      <p>We may add, change or remove tools and update these terms at any time. Continued use after changes means you accept the updated terms.</p>
      <h2>Contact</h2>
      <p>Questions about these terms can be sent through the <a href="/contact">contact page</a>.</p>
    </LegalPage>
  );
}
