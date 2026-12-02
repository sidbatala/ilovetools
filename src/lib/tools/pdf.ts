import type { ToolDef } from "../types";

export const pdfTools: ToolDef[] = [
  {
    id: "merge-pdf", name: "Merge PDF", icon: "merge", pop: 1, feat: true, impl: "pdf-merge",
    desc: "Combine multiple PDF files into one document in the order you choose.",
    kw: "combine,join,append,concatenate,pdf merger,unite pdf",
    what: "Merge PDF combines two or more PDF files into a single document. The pages of each file are copied one after another into a new PDF, in the order you arrange them.",
    steps: ["Add two or more PDF files by dragging them in or using the Select button.", "Use the arrow buttons to put the files in the order you want them to appear.", "Click Merge PDF, then download the combined document."],
    faqs: [
      ["Are my PDFs uploaded to a server?", "No. Merging runs in your browser with the pdf-lib library, so your files stay on your device."],
      ["Is there a limit on the number of files?", "The site sets no limit. The practical limit is your device's memory, so very large files may take longer."],
      ["Are bookmarks and form fields preserved?", "Page content is preserved. Document-level extras such as bookmarks (outlines) are not carried over to the merged file."],
    ],
  },
  {
    id: "split-pdf", name: "Split PDF", icon: "split", pop: 9, impl: "pdf-split",
    desc: "Separate a PDF into single pages or custom page ranges.",
    kw: "divide,separate,cut pdf,extract pages,pdf splitter,burst",
    what: "Split PDF divides one document into several smaller files. You can export every page as its own PDF or define ranges such as 1-3, 4-6 and 9 to create one file per range.",
    steps: ["Add the PDF you want to split.", "Choose 'Every page' or enter custom ranges separated by commas, for example 1-3, 5, 7-9.", "Click Split PDF. A single range downloads as a PDF; several files download as a ZIP."],
    faqs: [
      ["How do I write page ranges?", "Use page numbers and dashes separated by commas, such as 1-3, 5, 8-10. Each comma-separated part becomes its own output file."],
      ["What if I only want one set of pages in a single file?", "Use the Extract PDF Pages tool, which keeps the selected pages together in a single new PDF."],
      ["Will the output files keep the original page size?", "Yes. Pages are copied as they are, so size, orientation and content are unchanged."],
    ],
  },
  {
    id: "compress-pdf", name: "Compress PDF", icon: "compress", pop: 2, feat: true, impl: "pdf-compress",
    desc: "Reduce PDF file size by re-rendering pages as optimized images.",
    kw: "reduce size,shrink pdf,optimize pdf,smaller pdf,pdf compressor",
    what: "Compress PDF shrinks a document by rendering each page to a JPEG image at the quality you choose and rebuilding the PDF from those images. It works well for scanned or image-heavy files.",
    steps: ["Add a PDF file.", "Pick a compression level: Strong, Balanced or Light.", "Click Compress PDF and compare the new size with the original before downloading."],
    faqs: [
      ["Why does text become unselectable after compression?", "This tool rebuilds each page as an image, which is how browser-only compression achieves a smaller size. Text in the result can't be selected or searched."],
      ["Can the result be larger than the original?", "Yes, for PDFs that are already small or mostly text and vector graphics. The tool shows both sizes so you can keep the original if the result isn't smaller."],
      ["Is my file uploaded?", "No. Pages are rendered with PDF.js and rebuilt with pdf-lib in your browser."],
    ],
  },
  {
    id: "pdf-to-jpg", name: "PDF to JPG", icon: "pdfimage", pop: 3, feat: true, impl: "pdf-to-jpg",
    desc: "Convert every page of a PDF into a high-quality JPG image.",
    kw: "pdf to image,pdf to jpeg,convert pdf,pdf pages to images,export pages",
    what: "PDF to JPG renders each page of a PDF as a JPG image. It uses Mozilla's PDF.js engine to draw the page on a canvas at the resolution you select.",
    steps: ["Add a PDF file.", "Choose the image quality: Standard (150 DPI), High (200 DPI) or Print (300 DPI).", "Click Convert, then download single images or all pages as a ZIP."],
    faqs: [
      ["What resolution are the images?", "You can choose approximately 150, 200 or 300 DPI based on the PDF's page size. Higher settings give sharper but larger images."],
      ["Can I convert only some pages?", "Yes. Enter a page range such as 1-3, or leave it blank to convert all pages."],
      ["Does it work with scanned PDFs?", "Yes. Scanned pages are already images, so they render exactly as they appear."],
    ],
  },
  {
    id: "jpg-to-pdf", name: "JPG to PDF", icon: "imagepdf", pop: 4, feat: true, impl: "jpg-to-pdf",
    desc: "Turn JPG, PNG and WebP images into a single PDF document.",
    kw: "image to pdf,photo to pdf,png to pdf,convert images,create pdf from images,scan to pdf",
    what: "JPG to PDF builds a PDF from one or more images, placing one image on each page. It accepts JPG, PNG and WebP files and lets you choose the page size and margin.",
    steps: ["Add one or more images in the order you want them to appear.", "Choose a page size (Fit to image, A4 or US Letter), orientation and margin.", "Click Create PDF and download the document."],
    faqs: [
      ["Can I mix different image formats?", "Yes. JPG and PNG files are embedded directly; WebP and other formats are converted through a canvas first."],
      ["Will the images be compressed?", "JPG images are embedded without recompression. PNG files stay lossless, so the PDF can be large with big photos."],
      ["How do I change the page order?", "Use the up and down arrows next to each image before creating the PDF."],
    ],
  },
  {
    id: "rotate-pdf", name: "Rotate PDF", icon: "rotate", impl: "pdf-rotate",
    desc: "Rotate all or selected pages of a PDF by 90, 180 or 270 degrees.",
    kw: "turn pdf,flip pdf pages,fix orientation,landscape,portrait",
    what: "Rotate PDF changes the orientation of pages by setting their rotation attribute. You can rotate every page or only the pages you specify.",
    steps: ["Add a PDF file.", "Select the rotation angle and, optionally, the pages to rotate such as 2, 4-6.", "Click Rotate PDF and download the corrected file."],
    faqs: [
      ["Does rotating change the content quality?", "No. Only the page rotation value changes; text and images are untouched."],
      ["Can I rotate only one page?", "Yes. Enter that page number in the 'Pages' field, or leave the field blank to rotate all pages."],
      ["Is rotation permanent?", "The downloaded file has the new orientation saved. Your original file is not modified."],
    ],
  },
  {
    id: "extract-pdf-pages", name: "Extract PDF Pages", icon: "file", impl: "pdf-extract",
    desc: "Keep or remove selected pages and save them as a new PDF.",
    kw: "delete pages,remove pages,select pages,pick pages,crop pages from pdf",
    what: "Extract PDF Pages creates a new PDF containing only the pages you pick, or everything except the pages you remove. It is the quickest way to delete unwanted pages from a document.",
    steps: ["Add a PDF file; the page count is shown.", "Choose 'Keep these pages' or 'Remove these pages' and enter ranges such as 1-3, 7.", "Click Create PDF and download the result."],
    faqs: [
      ["Can I reorder pages with this tool?", "When keeping pages, the output follows the order you typed. For example, '3, 1, 2' creates a PDF with pages 3, 1 and 2 in that order."],
      ["What happens if I remove every page?", "The tool shows an error, because a PDF must contain at least one page."],
      ["Is the original file changed?", "No. A new file is created and downloaded; the original is left untouched."],
    ],
  },
  {
    id: "add-page-numbers-to-pdf", name: "Add Page Numbers to PDF", icon: "listordered", impl: "pdf-numbers",
    desc: "Stamp page numbers on every page of a PDF in the position you choose.",
    kw: "page numbering,number pages,pagination,footer numbers,bates",
    what: "This tool writes page numbers onto each page of your PDF using the standard Helvetica font. Choose the corner or center position, starting number and text size.",
    steps: ["Add a PDF file.", "Choose position, starting number, font size and optional 'Page X of Y' format.", "Click Add numbers and download the numbered PDF."],
    faqs: [
      ["Can I start numbering from a number other than 1?", "Yes. Set the 'Start at' field, for example 5 if the document continues from a previous file."],
      ["Which font is used?", "Helvetica, one of the standard PDF fonts, so no font files are embedded and the file stays small."],
      ["Can I skip the cover page?", "Not directly. Use Extract PDF Pages to remove the cover first, or set the start number accordingly."],
    ],
  },
  {
    id: "pdf-to-text", name: "PDF to Text", icon: "filetext", impl: "pdf-to-text",
    desc: "Extract the text content of a PDF and copy or download it as .txt.",
    kw: "extract text,pdf text,pdf to txt,copy text from pdf,text extraction",
    what: "PDF to Text reads the text layer of a PDF with PDF.js and gives you the content as plain text, page by page. It doesn't perform OCR, so scanned pages without a text layer return no text.",
    steps: ["Add a PDF file.", "Click Extract text and wait for each page to be read.", "Copy the text or download it as a .txt file."],
    faqs: [
      ["Why is the output empty for my PDF?", "The PDF likely contains scanned images rather than real text. This tool does not perform OCR (optical character recognition)."],
      ["Is the layout preserved?", "Reading order and line breaks are approximated. Tables and multi-column layouts may need manual cleanup."],
      ["Is the text sent to a server?", "No. Extraction happens locally in your browser."],
    ],
  },
];
