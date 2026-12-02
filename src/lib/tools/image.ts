import type { ToolDef } from "../types";

export const imageTools: ToolDef[] = [
  {
    id: "image-compressor", name: "Image Compressor", icon: "compress", pop: 5, feat: true, impl: "img-compress",
    desc: "Reduce JPG, PNG and WebP file sizes while keeping them sharp.",
    kw: "compress image,reduce image size,optimize photo,shrink jpg,smaller png,image optimizer",
    what: "Image Compressor re-encodes pictures at a lower quality setting to shrink their file size. It supports JPG and WebP output with an adjustable quality slider and shows the saving for each file.",
    steps: ["Add one or more images.", "Set the quality and, optionally, a maximum width.", "Click Compress and download each image or all files as a ZIP."],
    faqs: [
      ["Which quality setting should I use?", "A quality of 70–80% typically gives a large size reduction with little visible difference for photos. Check the preview before downloading."],
      ["Why can't I choose PNG quality?", "PNG is lossless and has no quality parameter in browsers. Choose JPG or WebP output for compression; the tool can convert PNGs for you."],
      ["Can a compressed file be bigger?", "Occasionally, if the source was already highly optimized. The result list shows the size change so you can discard larger files."],
    ],
  },
  {
    id: "image-resizer", name: "Image Resizer", icon: "resize", impl: "img-resize",
    desc: "Resize images to exact pixel dimensions or a percentage of their size.",
    kw: "resize photo,change dimensions,scale image,thumbnail,pixels,width height",
    what: "Image Resizer changes the pixel dimensions of a picture. Enter a new width and height, or scale by percentage, and keep the aspect ratio locked to avoid distortion.",
    steps: ["Add one or more images.", "Choose pixels or percent, then enter the new size; lock the aspect ratio if needed.", "Click Resize and download the results."],
    faqs: [
      ["Will resizing reduce the file size?", "Usually yes, because fewer pixels mean less data. Making an image larger will increase size without adding real detail."],
      ["What does 'keep aspect ratio' do?", "It calculates the second dimension from the first so the picture isn't stretched or squashed."],
      ["Which output format is used?", "By default the original format (JPG, PNG or WebP) is kept; you can pick another one."],
    ],
  },
  {
    id: "jpg-to-png", name: "JPG to PNG Converter", icon: "convert", impl: "img-convert:png",
    desc: "Convert JPG images to lossless PNG format.",
    kw: "jpeg to png,convert jpg,png converter,image converter",
    what: "This converter re-saves JPG images as PNG files. PNG is lossless and supports transparency, but converting from JPG does not restore detail already lost to JPG compression.",
    steps: ["Add one or more JPG images.", "Click Convert to PNG.", "Download each PNG or all files as a ZIP."],
    faqs: [
      ["Will the PNG look better than the JPG?", "No. It will look identical, because the JPG's compression loss can't be reversed. PNG files are usually larger."],
      ["Why convert JPG to PNG?", "PNG is useful when you need lossless editing, repeated saves without quality loss, or compatibility with workflows that require PNG."],
      ["Does the PNG have a transparent background?", "No. JPG has no transparency, so the PNG will be fully opaque."],
    ],
  },
  {
    id: "png-to-jpg", name: "PNG to JPG Converter", icon: "convert", impl: "img-convert:jpeg",
    desc: "Convert PNG images to smaller JPG files with an adjustable quality.",
    kw: "png to jpeg,convert png,make png smaller,flatten transparency",
    what: "PNG to JPG converts lossless PNG pictures into compact JPG files. Transparent areas are filled with white, because JPG does not support transparency.",
    steps: ["Add one or more PNG images.", "Set the JPG quality (default 90%).", "Click Convert to JPG and download the files."],
    faqs: [
      ["What happens to transparent areas?", "They are filled with white before saving, since JPG cannot store transparency."],
      ["Why are JPG files smaller?", "JPG uses lossy compression tuned for photographs, while PNG stores every pixel exactly."],
      ["Is it good for screenshots?", "For text-heavy screenshots PNG often looks crisper. Use a high JPG quality if you must convert them."],
    ],
  },
  {
    id: "webp-to-jpg", name: "WebP to JPG Converter", icon: "convert", impl: "img-convert:jpeg",
    desc: "Convert WebP images to widely compatible JPG files.",
    kw: "webp to jpeg,convert webp,open webp,webp converter",
    what: "WebP to JPG turns modern WebP pictures into JPG files that open in virtually any app. The conversion is done by drawing the image on a canvas and re-encoding it.",
    steps: ["Add one or more WebP images.", "Set the JPG quality.", "Click Convert and download the JPG files."],
    faqs: [
      ["Why convert WebP to JPG?", "Some older editors, email clients and upload forms don't accept WebP, while JPG is universally supported."],
      ["Are animated WebP files supported?", "Only the first frame is converted, because JPG can't store animation."],
      ["Does conversion reduce quality?", "JPG is lossy, so a small quality loss is possible. Use quality 90% or higher to keep it minimal."],
    ],
  },
  {
    id: "png-to-webp", name: "PNG to WebP Converter", icon: "convert", impl: "img-convert:webp",
    desc: "Convert PNG or JPG images to modern, lightweight WebP.",
    kw: "jpg to webp,convert to webp,webp maker,next-gen image format",
    what: "This tool converts PNG and JPG images to WebP, a format that typically produces smaller files than both while supporting transparency. It's popular for speeding up websites.",
    steps: ["Add PNG or JPG images.", "Adjust the WebP quality.", "Click Convert to WebP and download the files."],
    faqs: [
      ["Does WebP support transparency?", "Yes. Transparent PNGs keep their transparency when converted to WebP."],
      ["Do all browsers support WebP?", "All current major browsers do. Very old software and some editors may not open WebP files."],
      ["Is WebP always smaller than PNG?", "Often, but not always. Compare file sizes in the results list."],
    ],
  },
  {
    id: "rotate-flip-image", name: "Rotate & Flip Image", icon: "flip", impl: "img-rotate",
    desc: "Rotate images by 90°, 180° or 270° and flip them horizontally or vertically.",
    kw: "rotate photo,mirror image,flip picture,turn image,fix orientation",
    what: "Rotate & Flip Image turns pictures by quarter turns and mirrors them on either axis. It re-encodes the image at its original dimensions, swapped when rotated by 90° or 270°.",
    steps: ["Add one or more images.", "Choose a rotation and optionally enable horizontal or vertical flip.", "Click Apply and download the results."],
    faqs: [
      ["Does rotating reduce quality?", "PNG output is lossless. JPG output is re-encoded at the quality you choose (default 92%), so very small losses are possible."],
      ["Can I rotate by an arbitrary angle?", "This tool supports quarter turns (90°, 180°, 270°), which are lossless in pixel layout and keep the image rectangular."],
      ["Will EXIF orientation be respected?", "Modern browsers apply EXIF orientation when decoding images, so the result matches how the photo is displayed."],
    ],
  },
  {
    id: "image-filters", name: "Image Filter Editor", icon: "sliders", impl: "img-filter",
    desc: "Apply grayscale, sepia, blur, brightness or contrast adjustments to photos.",
    kw: "black and white,grayscale,sepia,blur image,brightness,contrast,photo effects,invert",
    what: "Image Filter Editor applies a CSS-style filter, such as grayscale, sepia, blur or invert, to your picture and saves the result as a new image. A live preview shows the effect before you download.",
    steps: ["Add one or more images.", "Pick a filter and adjust its strength.", "Click Apply filter and download the processed images."],
    faqs: [
      ["How do I make a black and white photo?", "Choose the Grayscale filter and set the amount to 100%."],
      ["Does the editor change the original file?", "No. A new image is generated and your original stays untouched."],
      ["Are the filters the same as in Photoshop?", "They are simple canvas filters, great for quick edits but not a replacement for a professional editor."],
    ],
  },
  {
    id: "image-to-base64", name: "Image to Base64", icon: "binary", impl: "img-base64",
    desc: "Convert an image into a Base64 data URL for HTML, CSS or JSON.",
    kw: "data uri,data url,embed image,base64 encoder,inline image",
    what: "Image to Base64 encodes a picture as text so it can be embedded directly in HTML, CSS or JSON. The output is a data URL that starts with 'data:image/...;base64,'.",
    steps: ["Add an image file.", "Choose whether to copy the full data URL or only the raw Base64 string.", "Copy the result or download it as a text file."],
    faqs: [
      ["Why is the Base64 text larger than the image?", "Base64 represents binary data using 4 characters for every 3 bytes, so it is about 33% larger than the original."],
      ["When should I embed images as Base64?", "It suits tiny icons or email templates. Large images are better served as separate files so they can be cached."],
      ["Is my image uploaded?", "No. The file is read locally with the FileReader API."],
    ],
  },
  {
    id: "image-to-pdf", name: "Image to PDF", icon: "imagepdf", impl: "jpg-to-pdf",
    desc: "Create a PDF from photos, screenshots or scans in any common image format.",
    kw: "photos to pdf,screenshots to pdf,png to pdf,webp to pdf,scan",
    what: "Image to PDF places each picture on its own PDF page. It works with JPG, PNG and WebP files and supports page-size and margin options.",
    steps: ["Add your pictures and arrange their order.", "Choose a page size, orientation and margin.", "Click Create PDF and download the document."],
    faqs: [
      ["Is this different from JPG to PDF?", "It uses the same engine, but the page is presented for any image type including PNG and WebP."],
      ["Can I make a multi-page PDF?", "Yes. Each added image becomes one page."],
      ["Will large photos make a big PDF?", "JPG files are embedded as they are, so the PDF is roughly the combined size of the images. Compress them first if needed."],
    ],
  },
];
