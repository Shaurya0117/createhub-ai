export interface StudioChapter {
  start: number;
  end: number;
  cam: "A" | "B";
  side: "left" | "right";
  kanji: string;
  badge: string;
  title: string;
  gloss: string;
  line: string;
}

/**
 * Exact frame cuts matching the 384-frame two-warrior duel sequence:
 * Cam A = Golden Ginkgo Courtyard | Cam B = Violet Flower Field
 */
export const STUDIO_CHAPTERS: StudioChapter[] = [
  {
    start: 0,
    end: 36,
    cam: "A",
    side: "left",
    kanji: "抜刀",
    badge: "01",
    title: "Thumbnail",
    gloss: "1280×720 precision",
    line: "Design high-CTR YouTube thumbnails with drag-and-drop layers, crisp contrast, and live feed previews.",
  },
  {
    start: 36,
    end: 66,
    cam: "B",
    side: "right",
    kanji: "突撃",
    badge: "02",
    title: "Imagine",
    gloss: "AI text-to-image",
    line: "Turn written ideas into striking visual styles and aspect ratios on rate-limited, key-protected AI endpoints.",
  },
  {
    start: 66,
    end: 132,
    cam: "A",
    side: "left",
    kanji: "火花",
    badge: "03",
    title: "Compress",
    gloss: "zero-upload speed",
    line: "Shrink JPG, PNG, and WebP sizes down to exact KB targets privately inside your browser.",
  },
  {
    start: 132,
    end: 167,
    cam: "B",
    side: "right",
    kanji: "対峙",
    badge: "04",
    title: "Passport",
    gloss: "biometric alignment",
    line: "Frame official Nepal, India, US, UK, and Schengen sizes into ready-to-print A4 and 4×6 sheets.",
  },
  {
    start: 167,
    end: 212,
    cam: "A",
    side: "left",
    kanji: "見切り",
    badge: "05",
    title: "Headlines",
    gloss: "reading the cut",
    line: "Craft curiosity-driven YouTube titles, descriptions, and tags tuned for 70-character mobile feeds.",
  },
  {
    start: 212,
    end: 238,
    cam: "A",
    side: "left",
    kanji: "踏み込み",
    badge: "06",
    title: "Signature",
    gloss: "clean stroke",
    line: "Remove gray paper shadows and compress signatures cleanly under strict 10 KB – 20 KB portal limits.",
  },
  {
    start: 238,
    end: 292,
    cam: "B",
    side: "right",
    kanji: "落花",
    badge: "07",
    title: "Captions",
    gloss: "social velocity",
    line: "Draft Reels captions, Shorts hooks, and brand logo concepts in seconds without switching tabs.",
  },
  {
    start: 292,
    end: 340,
    cam: "A",
    side: "left",
    kanji: "一閃",
    badge: "08",
    title: "Convert",
    gloss: "a single flash",
    line: "Switch cleanly between JPG, PNG, WebP, and ordered multi-page PDF files locally on your device.",
  },
  {
    start: 340,
    end: 384,
    cam: "B",
    side: "right",
    kanji: "残心",
    badge: "09",
    title: "CreateHub",
    gloss: "Create. Edit. Convert. Grow.",
    line: "One unified creative studio built for speed, browser privacy, and everyday digital mastery.",
  },
];
