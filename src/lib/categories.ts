import type { Category, CategorySlug } from "./types";

export const categories: Category[] = [
  {
    slug: "pdf-tools",
    name: "PDF Tools",
    short: "PDF Tools",
    icon: "pdf",
    color: "#F05D79",
    blurb: "Merge, split, compress, rotate and convert PDF files without leaving your browser.",
    intro:
      "Our free PDF tools let you merge, split, compress, rotate, number and convert PDF documents directly in your browser. Files are processed on your own device with open-source libraries, so there is nothing to install and nothing to upload.",
    details:
      "PDF (Portable Document Format) is the most common format for sharing documents that must look the same on every device. Editing it normally needs desktop software; these utilities cover the everyday jobs such as combining invoices, extracting a few pages, turning pages into JPG images or building a PDF from photos.",
    seoTitle: "Free Online PDF Tools – Merge, Split, Compress & Convert PDFs",
    seoDescription:
      "Merge, split, compress, rotate, number and convert PDF files for free. All PDF tools run in your browser, so your documents are never uploaded.",
    faqs: [
      ["Are the PDF tools really free?", "Yes. Every PDF tool is free to use, with no sign-up, watermark or daily limit imposed by the site."],
      ["Do my PDF files leave my device?", "No. The PDF tools use JavaScript libraries (pdf-lib and PDF.js) that run inside your browser tab. Your documents are not sent to a server."],
      ["Can I work with password-protected PDFs?", "Encrypted PDFs can't be opened by these tools. Remove the password with the software that created the file, then try again."],
    ],
  },
  {
    slug: "image-tools",
    name: "Image Tools",
    short: "Image Tools",
    icon: "image",
    color: "#8B35F0",
    blurb: "Compress, resize, convert, rotate and filter images with the Canvas API.",
    intro:
      "Compress, resize, convert and edit photos with image tools that run entirely in your browser. Switch between JPG, PNG and WebP, shrink files for the web, or rotate and filter pictures in a couple of clicks.",
    details:
      "Smaller images load faster, use less mobile data and fit email attachment limits. Because the work is done with the browser's Canvas API, you get instant previews and your original pictures never leave your device.",
    seoTitle: "Free Online Image Tools – Compress, Resize & Convert Images",
    seoDescription:
      "Compress, resize, convert, rotate and filter JPG, PNG and WebP images online for free. Image processing happens in your browser, privately.",
    faqs: [
      ["Which image formats are supported?", "You can open any format your browser can display, typically JPG, PNG, WebP, GIF and BMP. Output formats are JPG, PNG or WebP depending on the tool."],
      ["Does compressing an image reduce its quality?", "JPG and WebP use lossy compression, so lower quality settings give smaller files with some loss of detail. Use the preview and size comparison to find a balance."],
      ["Are my photos uploaded anywhere?", "No. Images are decoded and re-encoded locally using the Canvas API."],
    ],
  },
  {
    slug: "text-tools",
    name: "Text Tools",
    short: "Text Tools",
    icon: "text",
    color: "#3B82F6",
    blurb: "Count words, change case, clean up lines and transform text instantly.",
    intro:
      "Text tools for writers, students and developers: count words, change letter case, remove duplicate lines, sort lists, find and replace and more. Results update as you type.",
    details:
      "Cleaning and reshaping text by hand is slow and error-prone. These utilities handle the repetitive parts in one click, and because they run locally, pasted text is not stored or transmitted.",
    seoTitle: "Free Online Text Tools – Word Counter, Case Converter & More",
    seoDescription:
      "Count words and characters, convert text case, remove duplicate lines, sort lines and more with free online text tools that work instantly in your browser.",
    faqs: [
      ["Is the text I paste stored anywhere?", "No. Text tools process your input in the browser and nothing is saved or sent to a server."],
      ["Is there a limit on text length?", "There is no limit set by the site. Very large inputs, such as several megabytes, may feel slower depending on your device."],
      ["Do the text tools support non-English text?", "Yes, they work with Unicode text. Some tools, such as the readability checker, are tuned for English."],
    ],
  },
  {
    slug: "calculators",
    name: "Calculators",
    short: "Calculators",
    icon: "calc",
    color: "#10B981",
    blurb: "Finance, health, date and everyday calculators with clear result breakdowns.",
    intro:
      "Plan loans, investments and everyday maths with calculators that validate your inputs and break the result down clearly. EMI, SIP, compound interest, BMI, VAT, GST, percentage and date calculators are all included.",
    details:
      "Each calculator shows its result as a summary, with charts and schedules where they help. Calculations run in your browser using the standard formulas described on each page; results are estimates and not financial advice.",
    seoTitle: "Free Online Calculators – EMI, SIP, BMI, Percentage & More",
    seoDescription:
      "Free EMI, SIP, compound interest, mortgage, BMI, VAT, GST, percentage and date calculators with clear breakdowns and charts. No sign-up needed.",
    faqs: [
      ["Are calculator results accurate?", "They use standard published formulas, but they are estimates. Real-world products such as bank loans may add fees, rounding rules or different compounding."],
      ["Can I change the currency?", "Yes. Finance calculators let you pick a currency symbol; it only changes formatting, not the maths."],
      ["Is my financial data saved?", "No. Values you enter stay in your browser and are not stored or transmitted."],
    ],
  },
  {
    slug: "unit-converters",
    name: "Unit Converters",
    short: "Unit Converters",
    icon: "ruler",
    color: "#F59E0B",
    blurb: "Convert length, weight, temperature, area, volume, speed and more.",
    intro:
      "Convert between metric, imperial and other common units instantly. Type a value, pick the units and see the result along with a table of every other unit.",
    details:
      "Conversions use exact or internationally agreed factors, for example 1 inch = 25.4 mm and 1 pound = 0.45359237 kg, so the results are reliable for cooking, travel, study and engineering estimates.",
    seoTitle: "Free Online Unit Converters – Length, Weight, Temperature & More",
    seoDescription:
      "Convert length, weight, temperature, area, volume, speed, time, pressure and data storage units instantly with free online unit converters.",
    faqs: [
      ["How precise are the conversions?", "Results use the internationally defined conversion factors and are shown with up to 10 significant digits."],
      ["Can I convert to all units at once?", "Yes. Each converter shows a table with the value expressed in every supported unit."],
      ["Do the converters work offline?", "Once the page has loaded, the maths runs in your browser and doesn't need a network connection."],
    ],
  },
  {
    slug: "color-tools",
    name: "Color Tools",
    short: "Color Tools",
    icon: "palette",
    color: "#D946EF",
    blurb: "Convert colors, check contrast, build palettes, gradients and shadows.",
    intro:
      "Color tools for designers and developers: convert between HEX, RGB and HSL, check WCAG contrast, create palettes, design CSS gradients and shadows or pick colors from an image.",
    details:
      "Accessible, consistent color is the backbone of good UI design. These utilities give you copy-ready CSS values and instant visual feedback, all computed in your browser.",
    seoTitle: "Free Online Color Tools – Converter, Contrast Checker & Palettes",
    seoDescription:
      "Convert HEX, RGB and HSL, check WCAG color contrast, generate palettes, CSS gradients and box shadows, or pick colors from images. Free and instant.",
    faqs: [
      ["What color formats are supported?", "HEX, RGB and HSL, each with copy-ready CSS output."],
      ["What contrast ratio do I need for accessibility?", "WCAG 2.1 level AA requires at least 4.5:1 for normal text and 3:1 for large text. Level AAA requires 7:1 and 4.5:1."],
      ["Are images uploaded when I pick colors?", "No. The image is drawn onto a canvas in your browser and pixels are read locally."],
    ],
  },
  {
    slug: "developer-tools",
    name: "Developer Tools",
    short: "Developer Tools",
    icon: "code",
    color: "#0EA5E9",
    blurb: "Format JSON, encode Base64, test regex, decode JWTs and more.",
    intro:
      "Everyday utilities for developers: format and validate JSON, encode and decode Base64 and URLs, test regular expressions, decode JWTs, convert timestamps and compare text.",
    details:
      "These tools run locally, so it's safe to paste snippets and payloads while debugging. They save a trip to the terminal for quick, one-off tasks.",
    seoTitle: "Free Online Developer Tools – JSON Formatter, Regex Tester & More",
    seoDescription:
      "Format JSON, encode and decode Base64 and URLs, test regex, decode JWTs, convert timestamps and diff text with free developer tools that run in your browser.",
    faqs: [
      ["Is it safe to paste API data or tokens?", "The tools run in your browser and don't transmit your input. Still, avoid pasting production secrets on any shared or untrusted computer."],
      ["Does the JWT decoder verify signatures?", "No. It only decodes the header and payload so you can inspect them; verifying a signature requires the secret or public key."],
      ["Which regex flavor does the tester use?", "It uses JavaScript's built-in RegExp engine, so results match what you'd see in browsers and Node.js."],
    ],
  },
  {
    slug: "generators",
    name: "Generators",
    short: "Generators",
    icon: "sparkles",
    color: "#14B8A6",
    blurb: "Create QR codes, strong passwords, UUIDs, hashes, random numbers and placeholder text.",
    intro:
      "Generate QR codes, secure passwords, UUIDs, SHA hashes, random numbers and lorem ipsum text on demand. Randomness comes from the browser's cryptographically secure generator wherever it matters.",
    details:
      "Generated values are created on your device and never leave it, which is especially important for passwords and hashes.",
    seoTitle: "Free Online Generators – QR Code, Password, UUID & Lorem Ipsum",
    seoDescription:
      "Generate QR codes, strong passwords, UUIDs, SHA hashes, random numbers and lorem ipsum text for free. Everything is created locally in your browser.",
    faqs: [
      ["Are generated passwords secure?", "Passwords use the browser's crypto.getRandomValues generator and are never sent anywhere. Use a password manager to store them."],
      ["Do QR codes expire?", "Static QR codes made here encode your data directly and never expire, because they don't depend on a redirect service."],
      ["Which hash algorithms are available?", "SHA-1, SHA-256, SHA-384 and SHA-512, using the browser's Web Crypto API."],
    ],
  },
  {
    slug: "social-seo",
    name: "Social & SEO Tools",
    short: "Social & SEO",
    icon: "share",
    color: "#F97316",
    blurb: "Build meta tags, UTM links, robots.txt files, slugs and check keyword density.",
    intro:
      "Prepare content for search engines and social networks: generate meta and Open Graph tags, build UTM-tagged links, create robots.txt files, make clean slugs, analyze keyword density and count tweet characters.",
    details:
      "These utilities produce standards-based output you can paste straight into your site or campaigns. They help with on-page basics but don't guarantee rankings.",
    seoTitle: "Free Social & SEO Tools – Meta Tags, UTM Builder & Robots.txt",
    seoDescription:
      "Generate meta tags, Open Graph tags, UTM links and robots.txt files, create SEO-friendly slugs and check keyword density with free online SEO tools.",
    faqs: [
      ["Will these tools improve my rankings?", "They help you produce correct markup and consistent campaign links, but rankings depend on many factors including content quality and links."],
      ["How long should a title tag be?", "Search engines typically display around 50–60 characters of a title, though the limit is pixel-based rather than character-based."],
      ["Do I need UTM parameters?", "UTM parameters let analytics tools attribute traffic to a specific campaign, source and medium. They are optional but very useful for marketing."],
    ],
  },
  {
    slug: "ai-tools",
    name: "AI Tools",
    short: "AI Tools",
    icon: "brain",
    color: "#6366F1",
    blurb: "On-device text analysis: summarize, extract keywords, score readability and sentiment.",
    intro:
      "Smart text-analysis utilities that run on your device: extractive summaries, keyword extraction, readability scoring and lexicon-based sentiment. They use classic algorithms rather than a generative AI model.",
    details:
      "Because no external AI service is involved, your text stays private and the tools work offline once loaded. They are best for English text and give quick analysis rather than human-level understanding.",
    seoTitle: "Free On-Device Text Analysis Tools – Summarizer, Keywords & Readability",
    seoDescription:
      "Summarize text, extract keywords, score readability and analyze sentiment with free text-analysis tools that run privately in your browser.",
    faqs: [
      ["Are these tools powered by a large language model?", "No. They use classic algorithms such as word-frequency scoring and the Flesch formulas, which run locally. They don't generate new text."],
      ["Is my text sent to an AI service?", "No. Everything is computed in your browser."],
      ["Which languages work best?", "English. Stop-word lists, syllable counting and the sentiment lexicon are English-based."],
    ],
  },
];

export const categoryMap: Record<CategorySlug, Category> = Object.fromEntries(
  categories.map((c) => [c.slug, c]),
) as Record<CategorySlug, Category>;
