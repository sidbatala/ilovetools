import type { ToolDef } from "../types";

export const generatorTools: ToolDef[] = [
  {
    id: "qr-code-generator", name: "QR Code Generator", icon: "qr", pop: 6, feat: true, impl: "gen:qr",
    desc: "Create QR codes for links, text, Wi-Fi or contact details and download as PNG or SVG.",
    kw: "qr code maker,create qr,qr code url,barcode,scan code,wifi qr",
    what: "QR Code Generator encodes text or a URL into a static QR code you can download as PNG or SVG. The code is generated in your browser and doesn't depend on any redirect service, so it never expires.",
    steps: ["Enter the text or URL, or choose Wi-Fi to enter network details.", "Pick the size, error correction level and colors.", "Download the QR code as PNG or SVG and test it with your phone."],
    faqs: [
      ["Do these QR codes expire?", "No. They are static: the data is encoded directly in the image, so they work as long as the content is valid."],
      ["Which error correction level should I choose?", "Higher levels (Q or H) let a code be scanned even if partly damaged or covered by a logo, but make the pattern denser."],
      ["Can I use it commercially?", "Yes. You own the QR codes you generate. Make sure there is enough contrast between foreground and background so they scan reliably."],
    ],
  },
  {
    id: "password-generator", name: "Password Generator", icon: "lock", pop: 19, feat: true, impl: "gen:password",
    desc: "Generate strong random passwords with the characters you need.",
    kw: "random password,secure password,strong password,passphrase,password maker",
    what: "Password Generator creates random passwords using your browser's cryptographically secure random number generator (crypto.getRandomValues). Choose length and character sets; nothing is stored or transmitted.",
    steps: ["Set the length and choose which character types to include.", "Click Generate to create a new password.", "Copy the password and save it in a password manager."],
    faqs: [
      ["How long should my password be?", "At least 14–16 characters for important accounts. Length matters more than complexity."],
      ["Is this generator truly random?", "It uses crypto.getRandomValues with rejection sampling to avoid modulo bias, which is suitable for password generation."],
      ["Is the password saved anywhere?", "No. It exists only in this page until you close or refresh it."],
    ],
  },
  {
    id: "uuid-generator", name: "UUID Generator", icon: "fingerprint", impl: "gen:uuid",
    desc: "Generate random version 4 UUIDs in bulk.",
    kw: "guid generator,unique id,uuid v4,random id,bulk uuid",
    what: "UUID Generator creates version 4 UUIDs (universally unique identifiers) from random numbers using the browser's crypto.randomUUID() function. Generate one or up to 1,000 at a time.",
    steps: ["Choose how many UUIDs you need.", "Select the format options such as uppercase or no hyphens.", "Click Generate and copy the list."],
    faqs: [
      ["What is a UUID v4?", "A 128-bit identifier where 122 bits are random, written as 32 hexadecimal digits in five groups, e.g. 123e4567-e89b-42d3-a456-426614174000."],
      ["Can two UUIDs collide?", "Collisions are astronomically unlikely, so v4 UUIDs are widely used as unique keys."],
      ["Are GUIDs the same as UUIDs?", "GUID is Microsoft's name for the same identifier format."],
    ],
  },
  {
    id: "lorem-ipsum-generator", name: "Lorem Ipsum Generator", icon: "alignleft", impl: "gen:lorem",
    desc: "Generate placeholder paragraphs, sentences or words for layouts.",
    kw: "placeholder text,dummy text,filler text,lipsum,sample copy",
    what: "Lorem Ipsum Generator produces pseudo-Latin placeholder text for mockups and layouts. Choose paragraphs, sentences or words and optionally begin with the classic 'Lorem ipsum dolor sit amet'.",
    steps: ["Choose paragraphs, sentences or words and how many.", "Decide whether to start with 'Lorem ipsum…'.", "Click Generate and copy the text."],
    faqs: [
      ["What is lorem ipsum?", "A scrambled passage derived from a work by Cicero, used since the 1500s as placeholder text so readers focus on design rather than content."],
      ["Is it real Latin?", "It's altered Latin that doesn't form meaningful sentences."],
      ["Will each generation be different?", "Yes, apart from the optional classic opening."],
    ],
  },
  {
    id: "random-number-generator", name: "Random Number Generator", icon: "dice", impl: "gen:random",
    desc: "Pick random integers or decimals in any range, with optional unique values.",
    kw: "rng,dice,lottery,random picker,random integer",
    what: "Random Number Generator returns one or many random numbers between a minimum and maximum you set. You can require unique values (no repeats) and choose integers or decimals.",
    steps: ["Enter the minimum, maximum and how many numbers you need.", "Choose integers or decimals and whether values must be unique.", "Click Generate."],
    faqs: [
      ["Is the generator secure?", "It uses crypto.getRandomValues, which is suitable for fair draws, though it isn't audited for gambling or regulated lotteries."],
      ["What happens if unique numbers exceed the range?", "The tool shows an error, since there aren't enough distinct integers."],
      ["Are the min and max included?", "Yes, both ends are included for integers."],
    ],
  },
  {
    id: "hash-generator", name: "Hash Generator (SHA)", icon: "hash", impl: "gen:hash",
    desc: "Generate SHA-1, SHA-256, SHA-384 and SHA-512 hashes of text or files.",
    kw: "sha256,checksum,file hash,digest,sha1,sha512",
    what: "Hash Generator computes cryptographic digests of text or a file using the browser's Web Crypto API. Hashes are one-way fingerprints, commonly used for integrity checks.",
    steps: ["Type text or choose a file.", "The SHA-1, SHA-256, SHA-384 and SHA-512 hashes are computed.", "Copy the hash you need."],
    faqs: [
      ["Is MD5 supported?", "No. The Web Crypto API doesn't implement MD5, and MD5 isn't considered secure anyway."],
      ["Can a hash be reversed?", "No. Hash functions are one-way, but weak or common inputs can be guessed, so don't hash simple passwords for storage."],
      ["Can I verify a downloaded file?", "Yes. Select the file, then compare the SHA-256 value to the checksum published by the vendor."],
    ],
  },
  {
    id: "random-name-picker", name: "Random Name Picker", icon: "shuffle", impl: "gen:picker",
    desc: "Pick one or more winners at random from a list of names.",
    kw: "raffle,giveaway,draw,random chooser,team picker,lottery",
    what: "Random Name Picker chooses one or several entries at random from a list, with fairness provided by the browser's secure random generator. It's handy for giveaways, classrooms and team decisions.",
    steps: ["Enter one name per line.", "Choose how many winners to pick.", "Click Pick and see the results; picks are listed in the history."],
    faqs: [
      ["Is every name equally likely?", "Yes. Each entry has the same chance and, when picking several, an entry can only win once per draw."],
      ["Does it remove duplicates?", "Duplicate names are treated as separate entries, so paste a unique list if each person should only have one chance."],
      ["Is the list stored?", "No. It is only kept in this page."],
    ],
  },
];

export const seoTools: ToolDef[] = [
  {
    id: "meta-tag-generator", name: "Meta Tag Generator", icon: "tags", pop: 20, impl: "seo:meta",
    desc: "Generate title, description, Open Graph and Twitter Card tags with a search preview.",
    kw: "seo tags,open graph,twitter card,html meta,og tags,snippet preview",
    what: "Meta Tag Generator creates the HTML <title>, meta description, canonical, Open Graph and Twitter Card tags for a page, together with a rough search-result preview and length indicators.",
    steps: ["Enter your page title, description and URL, plus an optional image URL.", "Check the length indicators and the search preview.", "Copy the generated tags into the <head> of your page."],
    faqs: [
      ["How long should a meta description be?", "Around 120–160 characters keeps it from being truncated in most results, though search engines may rewrite it."],
      ["Do meta tags improve rankings?", "The title is a ranking signal and the description influences clicks. Open Graph tags control social previews."],
      ["What image size works for social sharing?", "An image of 1200 × 630 px works well for Open Graph and large Twitter cards."],
    ],
  },
  {
    id: "utm-link-builder", name: "UTM Link Builder", icon: "link", impl: "seo:utm",
    desc: "Add UTM campaign parameters to URLs for accurate analytics tracking.",
    kw: "utm builder,campaign url,tracking link,google analytics,utm parameters",
    what: "UTM Link Builder appends utm_source, utm_medium, utm_campaign, utm_term and utm_content parameters to a URL so analytics tools can attribute visits to specific marketing efforts.",
    steps: ["Enter the destination URL.", "Fill in source, medium and campaign (required) and optional term and content.", "Copy the tagged URL."],
    faqs: [
      ["Which UTM parameters are required?", "utm_source, utm_medium and utm_campaign are the core trio; term and content are optional."],
      ["Should I use lowercase?", "Yes. Analytics treat 'Email' and 'email' as different values, so use consistent lowercase."],
      ["Does it work with existing query strings?", "Yes. Existing parameters and #fragments are preserved."],
    ],
  },
  {
    id: "robots-txt-generator", name: "Robots.txt Generator", icon: "bot", impl: "seo:robots",
    desc: "Create a valid robots.txt with allow, disallow and sitemap rules.",
    kw: "robots file,crawler rules,disallow,sitemap url,googlebot",
    what: "Robots.txt Generator builds a robots.txt file that tells crawlers which paths they may crawl. Add rules for specific user-agents and reference your XML sitemap.",
    steps: ["Choose the user-agent and add Allow or Disallow paths.", "Add your sitemap URL.", "Copy or download the file and place it at the root of your site."],
    faqs: [
      ["Does robots.txt hide pages from Google?", "No. It only asks well-behaved crawlers not to crawl. Use a noindex directive or authentication to keep pages out of search."],
      ["Where do I put the file?", "At the root of your domain, e.g. https://example.com/robots.txt."],
      ["What does 'User-agent: *' mean?", "It applies the rules that follow to all crawlers that don't have a more specific group."],
    ],
  },
  {
    id: "slug-generator", name: "URL Slug Generator", icon: "link", impl: "text:slug",
    desc: "Turn titles into clean, SEO-friendly URL slugs.",
    kw: "permalink,url friendly,seo slug,kebab case,slugify",
    what: "URL Slug Generator converts a title into a lowercase, hyphen-separated slug. Accents are transliterated, punctuation removed and optional stop-words dropped for short, readable URLs.",
    steps: ["Type or paste a title or phrase.", "Choose the separator and whether to drop common stop-words.", "Copy the slug."],
    faqs: [
      ["What makes a good slug?", "Short, descriptive, lowercase, with hyphens between words and no special characters."],
      ["Hyphens or underscores?", "Google recommends hyphens because they're treated as word separators."],
      ["Are accented characters kept?", "They're converted to their base letters, so 'café' becomes 'cafe'."],
    ],
  },
  {
    id: "keyword-density-checker", name: "Keyword Density Checker", icon: "search", impl: "text:keyword-density",
    desc: "Find the most frequent words and phrases in your content.",
    kw: "keyword frequency,seo analysis,word frequency,top keywords,content analysis",
    what: "Keyword Density Checker counts how often words (and optionally two-word phrases) appear in your text and shows each as a percentage of the total. It ignores common English stop-words unless you disable that.",
    steps: ["Paste your article or page copy.", "Choose single words or two-word phrases and the minimum length.", "Review the top terms and their density."],
    faqs: [
      ["What is a good keyword density?", "There is no ideal percentage. Write naturally; repeating a term unnaturally can hurt readability."],
      ["How is density calculated?", "Occurrences of a term divided by the total number of words, multiplied by 100."],
      ["Are stop-words excluded?", "Yes by default. Words like 'the', 'and' and 'of' are skipped."],
    ],
  },
  {
    id: "tweet-character-counter", name: "Tweet Character Counter", icon: "megaphone", impl: "text:tweet-counter",
    desc: "Check post length against the 280-character limit with link and emoji weighting.",
    kw: "twitter character count,x post length,280 characters,social media counter",
    what: "Tweet Character Counter measures your text against the standard 280-character limit for X (Twitter). It follows the platform's weighted rules: URLs count as 23 characters and most emoji count as 2.",
    steps: ["Type or paste your post.", "Watch the remaining character count and weighted length.", "Trim your text until it fits."],
    faqs: [
      ["How does X count characters?", "Most characters count as 1, URLs count as 23 regardless of length, and emoji and many CJK characters count as 2."],
      ["Is this exact?", "It approximates the official rules; verify long posts in the app if you're close to the limit."],
      ["What about Premium longer posts?", "Longer limits for paid accounts aren't tracked here; this tool uses the standard 280 limit."],
    ],
  },
];

export const aiTools: ToolDef[] = [
  {
    id: "text-summarizer", name: "Text Summarizer", icon: "sparkle", isNew: true, feat: true, impl: "text:summarizer",
    desc: "Create a short extractive summary of long text, privately on your device.",
    kw: "summarize,tldr,shorten text,key sentences,article summary",
    what: "Text Summarizer picks the most important sentences from your text using word-frequency scoring and returns them in their original order. It's an extractive method, so it selects existing sentences rather than writing new ones.",
    steps: ["Paste an article or document.", "Choose how many sentences you want in the summary.", "Copy the summary."],
    faqs: [
      ["Is this generative AI?", "No. It's a classic extractive algorithm that scores sentences by the frequency of significant words. It doesn't rewrite or invent text."],
      ["How good are the summaries?", "They work best on structured, factual English prose. Always read the source for important decisions."],
      ["Is my text sent to a server?", "No. It's processed in your browser."],
    ],
  },
  {
    id: "keyword-extractor", name: "Keyword Extractor", icon: "tags", isNew: true, impl: "text:keyword-extractor",
    desc: "Extract the most relevant keywords and key phrases from a document.",
    kw: "key phrases,topic extraction,tags from text,important words,seo keywords",
    what: "Keyword Extractor analyzes text with word and phrase frequency, filtering stop-words, and returns the terms that best represent the topic. Phrases of two or three words are scored higher when repeated.",
    steps: ["Paste your text.", "Choose how many keywords to return.", "Copy the keywords as a comma-separated list."],
    faqs: [
      ["How are keywords chosen?", "Stop-words are removed, then single words and short phrases are ranked by frequency and length."],
      ["Does it understand meaning?", "No. It uses statistics only, so synonyms and context aren't understood."],
      ["Can I use the output as tags?", "Yes, but review and edit them to suit your audience."],
    ],
  },
  {
    id: "readability-checker", name: "Readability Checker", icon: "gauge", isNew: true, impl: "text:readability",
    desc: "Score reading ease and grade level with Flesch–Kincaid formulas.",
    kw: "flesch reading ease,grade level,reading level,plain language,text complexity",
    what: "Readability Checker calculates the Flesch Reading Ease score and the Flesch–Kincaid Grade Level from sentence length and syllable counts. Higher reading-ease scores mean easier text.",
    steps: ["Paste your English text.", "Read the scores, word count and average sentence length.", "Shorten long sentences and complex words to improve the score."],
    faqs: [
      ["What is a good Flesch Reading Ease score?", "60–70 is considered plain English. Scores above 80 are easy to read and below 30 are very difficult."],
      ["How are syllables counted?", "By a heuristic that counts vowel groups, which is accurate for most but not all English words."],
      ["Does it work for other languages?", "No. The formulas are calibrated for English."],
    ],
  },
  {
    id: "sentiment-analyzer", name: "Sentiment Analyzer", icon: "heart", isNew: true, impl: "text:sentiment",
    desc: "Estimate whether text sounds positive, negative or neutral using a word lexicon.",
    kw: "tone analysis,positive negative,emotion,opinion mining,review analysis",
    what: "Sentiment Analyzer scores text by matching words against a built-in list of positive and negative terms and accounting for simple negations such as 'not good'. The result is a rough tone estimate.",
    steps: ["Paste a review, comment or message.", "Read the sentiment score and the positive and negative words found.", "Use it as a rough indicator rather than a definitive judgment."],
    faqs: [
      ["How accurate is it?", "It's a simple lexicon approach. Sarcasm, slang and context can fool it, so treat the result as indicative."],
      ["Which languages are supported?", "English only."],
      ["Does it learn from my text?", "No. Nothing is stored or trained; the word lists are fixed."],
    ],
  },
];
