import type { ToolFaq } from "@/types/tools";

export interface ToolEditorialDoc {
  intro: string;
  steps: string[];
  specs: Array<{ label: string; value: string }>;
  examples: string[];
  faqs: ToolFaq[];
}

export const TOOL_DOCS: Record<string, ToolEditorialDoc> = {
  "image-compressor": {
    intro:
      "Use the CreateHub AI Image Compressor to shrink JPG, PNG, and WebP file sizes directly in your browser. Whether you are optimizing hero banners for faster Core Web Vitals, preparing product photos, or meeting strict upload limits on job and scholarship portals, your image never leaves your device.",
    steps: [
      "Drop a JPG, PNG, or WebP file (up to 20 MB), or click 'Load Sample Photo' to preview how compression works.",
      "Choose either Quality slider mode (10%–100%) or Target File Size mode (e.g., 50 KB or 100 KB) and select JPG, WebP, or PNG output.",
      "Compare original vs. compressed sharpness with the interactive split-screen slider, then click Download Compressed Image.",
    ],
    specs: [
      { label: "Supported Inputs", value: "JPG, JPEG, PNG, WebP (up to 20 MB)" },
      { label: "Output Formats", value: "WebP, JPG, PNG (strips EXIF GPS data)" },
      { label: "Target KB Precision", value: "Binary-search quality tuning (10 KB – 2,000 KB)" },
      { label: "Privacy Guarantee", value: "100% client-side HTML5 Canvas processing" },
    ],
    examples: [
      "Website speed optimization: Convert a 1.6 MB DSLR product photo to WebP at 82% quality to drop below 140 KB with virtually invisible visual loss.",
      "Portal & email uploads: Lock Target Size to 100 KB or 200 KB so application forms never reject your photo for exceeding file limits.",
    ],
    faqs: [
      {
        question: "Are my images uploaded to a server when compressing?",
        answer:
          "No. Compression runs locally inside your browser using HTML5 Canvas. Your original files are never uploaded or stored externally.",
      },
      {
        question: "Which format gives the smallest file size: JPG, PNG, or WebP?",
        answer:
          "WebP usually produces the smallest files (25–35% smaller than comparable JPGs) while keeping crisp detail. Use JPG if a legacy portal strictly requires .jpg files, and PNG only when you need lossless graphics or transparency.",
      },
      {
        question: "Why can Target KB mode look softer on very large photos?",
        answer:
          "If a 4000×3000 photo is forced down to 40 KB, quality alone cannot fit all pixels. Enable 'Auto-cap max width' (e.g., 1600px) so the compressor shrinks dimensions cleanly instead of introducing heavy artifacts.",
      },
      {
        question: "Does compressing here remove camera EXIF location metadata?",
        answer:
          "Yes. Re-encoding through the browser canvas strips embedded EXIF GPS coordinates and camera serial tags automatically.",
      },
    ],
  },
  "passport-photo-maker": {
    intro:
      "Create compliant passport, visa, and official ID photos right inside your browser—with instant sizing presets for Nepal, India, the United States, the United Kingdom, and Schengen visas, plus a print-ready A4 8-photo sheet with subtle cut marks.",
    steps: [
      "Select your target document preset (Nepal 35×45 mm, India 35×45 mm, US 2×2 in, UK/Schengen 35×45 mm) and upload a well-lit front-facing portrait.",
      "Drag to center your face inside the alignment guides and adjust Zoom and Background Tint (pure white or light studio blue).",
      "Download either a single high-resolution digital photo or a print-ready A4 / 4×6 multi-photo sheet ready for any photo lab or home printer.",
    ],
    specs: [
      { label: "Country Presets", value: "Nepal, India, US (2×2 in), UK, Schengen (35×45 mm)" },
      { label: "Print Resolution", value: "300 DPI equivalent canvas output" },
      { label: "Print Layouts", value: "Single ID Photo, 4×6 Sheet (4–6 copies), A4 Sheet (8 copies)" },
      { label: "Privacy", value: "Processed locally in-browser—no personal IDs stored" },
    ],
    examples: [
      "Nepal & Schengen applications: Export crisp 35×45 mm (413×531 px at 300 DPI) headshots arranged 8-up on an A4 sheet to print affordably at any shop.",
      "US Visa / DV / Passport portals: Export a single square 2×2 inch (600×600 px) digital file with clean white borders.",
    ],
    faqs: [
      {
        question: "What dimensions are used for Nepal and Schengen passport photos?",
        answer:
          "Both Nepal MRP/e-Passport and Schengen visas follow the 35×45 mm standard (413×531 pixels at 300 DPI), with your head centered and roughly 70–80% of the vertical frame height.",
      },
      {
        question: "Are my personal portraits saved anywhere?",
        answer:
          "Never. All cropping, framing, and A4 sheet assembly happens inside your browser memory and disappears as soon as you close the tab.",
      },
      {
        question: "How should I photograph myself at home for best results?",
        answer:
          "Stand facing a bright window or soft indoor light, avoid harsh shadows behind your ears, keep a neutral expression, and leave room above your head so the oval alignment guide frames cleanly.",
      },
      {
        question: "Should I print the A4 sheet with 'Actual Size' enabled?",
        answer:
          "Yes. When printing the exported A4 or 4×6 PNG/JPG, choose '100% / Actual Size' (not 'Fit to Page') so the 35×45 mm or 2×2 inch cut dimensions remain accurate.",
      },
    ],
  },
  "signature-resizer": {
    intro:
      "Government exam portals, bank applications, and university admissions often reject smartphone photos of signatures because of gray paper shadows, wrong pixel ratios, or strict KB ceilings (such as 10 KB – 20 KB). This tool cleans paper contrast and hits exact pixel and KB limits locally.",
    steps: [
      "Upload a clear photo or scan of your signature on white paper, or load our built-in sample signature.",
      "Choose a common portal preset (e.g., 140×60 px, 200×80 px, 300×120 px) or enter custom width and height, and set your maximum file size in KB.",
      "Toggle 'Clean White Paper' and fine-tune the Ink Threshold slider until the paper becomes crisp pure white and your ink strokes stay sharp, then download.",
    ],
    specs: [
      { label: "Dimension Presets", value: "140×60, 200×80, 300×120, or custom px" },
      { label: "KB Target Engine", value: "Automatic binary search under strict max KB (e.g. 15–50 KB)" },
      { label: "Paper Cleanup", value: "Luminance thresholding + contrast boost removes phone shadows" },
      { label: "Privacy", value: "100% local in-browser—signatures are never uploaded" },
    ],
    examples: [
      "Exam & civil service portals: Resize a 2 MB camera snap to 200×80 px under 20 KB with clean white paper and dark legible ink.",
      "Digital document signing: Turn a dim phone shot into a crisp high-contrast PNG or JPG ready for PDF insertion.",
    ],
    faqs: [
      {
        question: "How does 'Clean White Paper' remove gray smartphone shadows?",
        answer:
          "It analyzes each pixel's luminance, lifts bright background shades above the threshold straight to pure white (#FFFFFF), and deepens darker ink strokes for clean legibility.",
      },
      {
        question: "Why does the output sometimes stay slightly smaller than my max KB limit?",
        answer:
          "At small pixel dimensions like 140×60 px, even 95% JPG quality can naturally weigh 4–9 KB, which safely satisfies portals requiring 'under 20 KB'.",
      },
      {
        question: "Should I sign with blue or black ink before photographing?",
        answer:
          "Black or dark blue ballpoint/gel ink on unlined white A4 paper produces the cleanest contrast and avoids ruled lines showing up in your final crop.",
      },
      {
        question: "Is it safe to use this tool for legal or official signatures?",
        answer:
          "Yes—your signature file stays exclusively in your browser's RAM and is never transmitted over the network.",
      },
    ],
  },
  "youtube-thumbnail-maker": {
    intro:
      "Design crisp 1280×720 YouTube thumbnails with layered text, outlines, shadows, accent badges, and background imagery—then inspect how your thumbnail and title actually look together in a simulated YouTube Mobile & Desktop feed before exporting.",
    steps: [
      "Pick a starter layout preset (High-Contrast Tech, Creator Story, or Bold Breakdown) or upload your own background photo.",
      "Drag headlines, accent badges, and subject focal cards directly on the 16:9 canvas, and customize font styles, colors, strokes, and drop shadows.",
      "Check the live YouTube Mobile & Desktop Feed Preview panel with your planned video title to verify readability at small widths, then export at 1280×720 PNG or JPG.",
    ],
    specs: [
      { label: "Export Resolution", value: "True 1280 × 720 px (16:9 YouTube standard)" },
      { label: "Feed Preview", value: "Live Mobile Feed (340px) & Desktop Grid with title truncation check" },
      { label: "Safe Zone Overlay", value: "Optional bottom-right timestamp (0:00) occlusion warning box" },
      { label: "Output Formats", value: "PNG (sharp graphics) or JPG (< 2 MB YouTube upload limit)" },
    ],
    examples: [
      "Checking timestamp overlap: Turn on the YouTube Safe Zone overlay to ensure important text never collides with YouTube's bottom-right duration pill.",
      "Testing mobile legibility: Preview your thumbnail alongside a 65-character title at phone width before publishing to catch unreadable subtitles early.",
    ],
    faqs: [
      {
        question: "What size should a YouTube thumbnail be?",
        answer:
          "YouTube recommends 1280 × 720 pixels (16:9 aspect ratio) under 2 MB in JPG, PNG, or GIF format. This tool exports exact 1280×720 assets.",
      },
      {
        question: "Why does this editor include a Mobile Feed Preview?",
        answer:
          "Over half of YouTube impressions happen on mobile screens where thumbnails shrink dramatically and titles truncate around 60–70 characters. Previewing both together helps prevent unreadable text.",
      },
      {
        question: "Does the exported thumbnail include a watermark?",
        answer:
          "No. CreateHub AI exports clean 1280×720 thumbnails with zero watermarks and no sign-up required.",
      },
      {
        question: "Should I export as PNG or JPG?",
        answer:
          "Use PNG for maximum text crispness if file size stays under 2 MB, or switch to JPG (92% quality) for photo-heavy thumbnails to guarantee fast YouTube Studio uploads.",
      },
    ],
  },
};
