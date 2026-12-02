import type { ToolDef } from "../types";

export const colorTools: ToolDef[] = [
  {
    id: "color-converter", name: "Color Converter", icon: "palette", pop: 16, impl: "color:converter",
    desc: "Convert colors between HEX, RGB and HSL with a built-in picker.",
    kw: "hex to rgb,rgb to hex,hsl,color picker,css color,color code",
    what: "Color Converter translates a color between HEX, RGB and HSL notations and gives you copy-ready CSS values. Use the picker or type any of the formats.",
    steps: ["Pick a color or type a HEX, RGB or HSL value.", "The other formats update instantly.", "Copy the value you need with one click."],
    faqs: [
      ["What is the difference between RGB and HSL?", "RGB mixes red, green and blue light (0–255 each). HSL describes hue (0–360°), saturation and lightness, which is often more intuitive for adjusting colors."],
      ["Does it support 3-digit HEX codes?", "Yes. Shorthand such as #0af is expanded to #00aaff."],
      ["Does it support transparency?", "This converter handles opaque colors; add alpha manually in CSS with rgb(r g b / 50%)."],
    ],
  },
  {
    id: "contrast-checker", name: "Color Contrast Checker", icon: "contrast", feat: true, impl: "color:contrast",
    desc: "Check WCAG contrast ratio between text and background colors.",
    kw: "wcag,accessibility,a11y,contrast ratio,aa aaa,text readability",
    what: "The contrast checker calculates the WCAG 2.1 contrast ratio between a foreground and a background color, then reports whether it passes AA and AAA for normal and large text.",
    steps: ["Choose a text (foreground) color and a background color.", "Check the ratio and the pass/fail badges for each WCAG level.", "Adjust colors until the combination meets your target level."],
    faqs: [
      ["What contrast ratio is required?", "WCAG AA needs 4.5:1 for normal text and 3:1 for large text (18pt, or 14pt bold). AAA needs 7:1 and 4.5:1."],
      ["How is the ratio calculated?", "It's (L1 + 0.05) ÷ (L2 + 0.05) where L1 and L2 are the relative luminance of the lighter and darker colors."],
      ["Does it apply to icons and buttons?", "WCAG 2.1 requires at least 3:1 for essential UI components and graphical objects."],
    ],
  },
  {
    id: "gradient-generator", name: "CSS Gradient Generator", icon: "blend", impl: "color:gradient",
    desc: "Design linear and radial CSS gradients and copy the code.",
    kw: "linear gradient,radial gradient,background gradient,css generator,color stops",
    what: "CSS Gradient Generator builds linear and radial gradients with two to four color stops. You see a live preview and can copy the background property straight into your stylesheet.",
    steps: ["Choose linear or radial and set the angle.", "Edit the colors and their positions.", "Copy the generated CSS."],
    faqs: [
      ["What does the angle mean?", "In a linear gradient, 0deg points up, 90deg points right, 180deg points down."],
      ["Do I need vendor prefixes?", "No. Modern browsers support unprefixed linear-gradient() and radial-gradient()."],
      ["Can I add more colors?", "Yes, add up to four color stops."],
    ],
  },
  {
    id: "color-palette-generator", name: "Color Palette Generator", icon: "swatch", impl: "color:palette",
    desc: "Build shades, tints and harmonious palettes from a single base color.",
    kw: "color scheme,complementary,analogous,triadic,shades and tints,design palette",
    what: "Color Palette Generator starts from a base color and produces a ramp of shades and tints plus classic color-harmony sets: complementary, analogous, triadic and split-complementary.",
    steps: ["Pick a base color.", "Review the shade ramp and the harmony palettes.", "Click any swatch to copy its HEX code."],
    faqs: [
      ["What is a complementary color?", "The color directly opposite the base on the color wheel (180° hue difference), producing strong contrast."],
      ["What are shades and tints?", "Shades mix a color with black; tints mix it with white."],
      ["Can I export the palette?", "Use 'Copy all' to copy every HEX code of a palette as a list."],
    ],
  },
  {
    id: "image-color-picker", name: "Image Color Picker", icon: "pipette", impl: "color:image-picker",
    desc: "Pick exact colors from any image and extract its dominant palette.",
    kw: "eyedropper,extract colors,dominant colors,pixel color,color from photo",
    what: "Image Color Picker lets you click anywhere on a picture to read the exact pixel color. It also suggests a small palette of dominant colors found in the image.",
    steps: ["Add an image.", "Click anywhere on the image to pick a color, or use the dominant color suggestions.", "Copy HEX or RGB values of the picked colors."],
    faqs: [
      ["Is my image uploaded?", "No. It is drawn on a canvas in your browser and pixels are read locally."],
      ["Why are the colors slightly different from the original design?", "Image compression and color profiles can shift pixel values slightly."],
      ["How are dominant colors found?", "Colors are grouped into coarse buckets and the most common groups are shown."],
    ],
  },
  {
    id: "box-shadow-generator", name: "CSS Box Shadow Generator", icon: "box", impl: "color:shadow",
    desc: "Create layered-looking box shadows visually and copy the CSS.",
    kw: "drop shadow,css shadow,elevation,inset shadow,box-shadow",
    what: "CSS Box Shadow Generator lets you adjust offset, blur, spread, color and opacity with live feedback, then gives you the box-shadow declaration to paste into your CSS.",
    steps: ["Move the sliders for offset, blur and spread.", "Pick the shadow color and opacity; toggle inset if needed.", "Copy the generated CSS."],
    faqs: [
      ["What does spread do?", "Spread grows (positive) or shrinks (negative) the shadow before blur is applied."],
      ["What is an inset shadow?", "An inset shadow is drawn inside the element's border instead of outside."],
      ["How can I get a soft, modern look?", "Use a low opacity (5–15%), a larger blur and a small vertical offset."],
    ],
  },
];
