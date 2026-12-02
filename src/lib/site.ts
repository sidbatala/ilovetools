export const SITE_NAME = "I Love Tools";
export const SITE_TAGLINE = "Free Online Tools for PDFs, Images, Text and More";
export const SITE_DESCRIPTION =
  "Free, fast and private online tools for your everyday tasks. Convert, calculate, edit and create directly in your browser.";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://shrishabatala.com.np").replace(/\/$/, "");

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
