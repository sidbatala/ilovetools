import Link from "next/link";
import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";
import { categories } from "@/lib/categories";
import { toolCount } from "@/lib/registry";

const description = `Learn what ${SITE_NAME} is, how its browser-based tools work and why privacy and speed are at the heart of the product.`;
const title = "About Us";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/about" },
  openGraph: { title, description, url: "/about", siteName: SITE_NAME },
  twitter: { card: "summary_large_image", title, description },
};

export default function AboutPage() {
  return (
    <LegalPage title="About Us" intro={`${SITE_NAME} is a growing collection of free, browser-based tools for everyday tasks.`}>
      <h2>What we do</h2>
      <p>
        {SITE_NAME} currently offers {toolCount} tools across {categories.length} categories, including PDF utilities, image editors, text helpers, calculators, unit converters, color tools, developer utilities and generators. New tools are added regularly.
      </p>
      <h2>How it works</h2>
      <p>
        Our tools run in your web browser. When you open a PDF or image, it is processed on your own device using technologies such as the Canvas API, the Web Crypto API and open-source libraries including pdf-lib, PDF.js, JSZip and node-qrcode. Your files are not uploaded to our servers for processing.
      </p>
      <h2>Our principles</h2>
      <ul>
        <li><strong>Useful first:</strong> every tool does real work and shows real results.</li>
        <li><strong>Private by default:</strong> processing happens locally wherever possible.</li>
        <li><strong>Honest:</strong> we describe limitations clearly, for example that PDF compression rebuilds pages as images.</li>
        <li><strong>Accessible:</strong> keyboard navigation, visible focus and screen-reader friendly controls.</li>
      </ul>
      <h2>Developer</h2>
      <p>Siddha Batala develops I Love Tools. Email <a href="mailto:sidbatala@gmail.com">sidbatala@gmail.com</a>.</p>
      <h2>Get in touch</h2>
      <p>Found a bug or have an idea for a new tool? Visit the <Link href="/contact">contact page</Link>.</p>
    </LegalPage>
  );
}
