"use client";

import Lenis from "lenis";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { STUDIO_CHAPTERS } from "@/lib/cinema/renderStudioFrame";

const TOTAL_FRAMES = 384;
const FPS = 24;
const HEADER_HEIGHT = 64;
const FRAME_BASE = "https://thinkingods.com/demos/zanshin/frames/f";

const clamp = (v: number, min: number, max: number) =>
  v < min ? min : v > max ? max : v;
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function buildCoarseToFineOrder(): number[] {
  const order: number[] = [];
  const seen = new Uint8Array(TOTAL_FRAMES);

  // Prioritize opening hero slit frames (0..3) first for instant visual reveal
  for (let i = 0; i <= 3; i++) {
    seen[i] = 1;
    order.push(i);
  }

  const strides = [32, 16, 8, 4, 2, 1];
  for (const stride of strides) {
    for (let i = 0; i < TOTAL_FRAMES; i += stride) {
      if (!seen[i]) {
        seen[i] = 1;
        order.push(i);
      }
    }
  }
  return order;
}

export function CinematicShowcase() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const scrimLeftRef = useRef<HTMLDivElement>(null);
  const scrimRightRef = useRef<HTMLDivElement>(null);
  const bladeTopRef = useRef<HTMLDivElement>(null);
  const bladeBottomRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const hudTcRef = useRef<HTMLSpanElement>(null);
  const hudFrRef = useRef<HTMLSpanElement>(null);
  const hudCamRef = useRef<HTMLSpanElement>(null);
  const hudLoadRef = useRef<HTMLSpanElement>(null);
  const outroRef = useRef<HTMLElement>(null);
  const captionRefs = useRef<Array<HTMLElement | null>>([]);
  const driftRefs = useRef<Array<HTMLDivElement | null>>([]);
  const railRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const trackEl = trackRef.current;
    const stageEl = stageRef.current;
    const canvas = canvasRef.current;
    if (!trackEl || !stageEl || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const root = document.documentElement;

    // Generate 160x160 procedural film grain texture
    if (!reducedMotion && grainRef.current) {
      const size = 160;
      const gc = document.createElement("canvas");
      gc.width = size;
      gc.height = size;
      const gctx = gc.getContext("2d");
      if (gctx) {
        const imgData = gctx.createImageData(size, size);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          const v = (Math.random() * 255) | 0;
          data[i] = v;
          data[i + 1] = v;
          data[i + 2] = v;
          data[i + 3] = 255;
        }
        gctx.putImageData(imgData, 0, 0);
        grainRef.current.style.backgroundImage = `url(${gc.toDataURL("image/png")})`;
      }
    }

    // Initialize Lenis smooth scrolling unless reduced motion is preferred
    let lenis: Lenis | null = null;
    if (!reducedMotion) {
      lenis = new Lenis({
        lerp: 0.075,
        wheelMultiplier: 0.85,
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = lenis;
    }

    if (window.location.hash) {
      const initialTarget = document.getElementById(
        window.location.hash.slice(1)
      );
      if (initialTarget) {
        if (lenis) {
          lenis.scrollTo(initialTarget, { immediate: true, offset: -76 });
        } else {
          initialTarget.scrollIntoView();
        }
      }
    }

    // Intercept hash anchor links so Lenis glides smoothly to #toolkit / sections
    const handleAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      const hashIdx = href.indexOf("#");
      if (hashIdx === -1) return;
      const pathPart = href.slice(0, hashIdx);
      if (pathPart && pathPart !== "/" && pathPart !== window.location.pathname) {
        return;
      }
      const targetId = href.slice(hashIdx + 1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      event.preventDefault();
      if (lenis && !reducedMotion) {
        lenis.scrollTo(targetEl, { offset: -76, duration: 1.4 });
      } else {
        targetEl.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    };
    document.addEventListener("click", handleAnchorClick);

    let stageW = window.innerWidth;
    let stageH = stageEl.clientHeight || window.innerHeight - HEADER_HEIGHT;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let needsRedraw = true;
    let disposed = false;

    const resizeCanvas = () => {
      stageW = window.innerWidth;
      stageH = stageEl.clientHeight || window.innerHeight - HEADER_HEIGHT;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.max(1, Math.round(stageW * dpr));
      const bh = Math.max(1, Math.round(stageH * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
        needsRedraw = true;
      }
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    // 384-frame coarse-to-fine loader + sliding ImageBitmap window
    const images = new Array<HTMLImageElement | null>(TOTAL_FRAMES).fill(null);
    const imageReady = new Uint8Array(TOTAL_FRAMES); // 0 pending, 1 loaded, 2 failed
    const bitmaps = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    let activeDecodes = 0;
    let settledCount = 0;
    let currentFrame = 0;

    const getWindowRange = (center: number): [number, number] => {
      const isPhone = stageW < 720;
      const ahead = isPhone ? 10 : 16;
      const behind = isPhone ? 4 : 6;
      return [
        Math.max(0, center - behind),
        Math.min(TOTAL_FRAMES - 1, center + ahead),
      ];
    };

    const scheduleDecodeWindow = (center: number) => {
      if (disposed) return;
      const [minF, maxF] = getWindowRange(center);

      for (const [fIdx, bmp] of bitmaps.entries()) {
        if (fIdx < minF || fIdx > maxF) {
          bmp.close();
          bitmaps.delete(fIdx);
        }
      }

      if (activeDecodes >= 4) return;

      const candidates = [center];
      const maxOffset = Math.max(center - minF, maxF - center);
      for (let d = 1; d <= maxOffset; d++) {
        if (center + d <= maxF) candidates.push(center + d);
        if (center - d >= minF) candidates.push(center - d);
      }

      for (const fIdx of candidates) {
        if (activeDecodes >= 4) break;
        if (bitmaps.has(fIdx) || decoding.has(fIdx) || imageReady[fIdx] !== 1) {
          continue;
        }
        const img = images[fIdx];
        if (!img) continue;

        decoding.add(fIdx);
        activeDecodes++;

        createImageBitmap(img)
          .then((bmp) => {
            decoding.delete(fIdx);
            activeDecodes--;
            if (disposed) {
              bmp.close();
              return;
            }
            const [cMin, cMax] = getWindowRange(currentFrame);
            if (fIdx >= cMin && fIdx <= cMax) {
              bitmaps.set(fIdx, bmp);
              if (fIdx === currentFrame || !bitmaps.has(currentFrame)) {
                needsRedraw = true;
              }
            } else {
              bmp.close();
            }
            scheduleDecodeWindow(currentFrame);
          })
          .catch(() => {
            decoding.delete(fIdx);
            activeDecodes--;
            scheduleDecodeWindow(currentFrame);
          });
      }
    };

    const findNearestDrawable = (
      target: number
    ): ImageBitmap | HTMLImageElement | null => {
      const exactBmp = bitmaps.get(target);
      if (exactBmp) return exactBmp;
      if (imageReady[target] === 1 && images[target]) return images[target];

      let bestBmp: ImageBitmap | null = null;
      let bestDist = Infinity;
      for (const [fIdx, bmp] of bitmaps.entries()) {
        const dist = Math.abs(fIdx - target);
        if (dist < bestDist) {
          bestDist = dist;
          bestBmp = bmp;
        }
      }
      if (bestBmp) return bestBmp;

      for (let d = 1; d < TOTAL_FRAMES; d++) {
        if (target + d < TOTAL_FRAMES && imageReady[target + d] === 1) {
          return images[target + d];
        }
        if (target - d >= 0 && imageReady[target - d] === 1) {
          return images[target - d];
        }
      }
      return null;
    };

    const drawWarriorFrame = (target: number) => {
      const src = findNearestDrawable(target);
      const cw = canvas.width;
      const ch = canvas.height;

      ctx.fillStyle = "#14151b";
      ctx.fillRect(0, 0, cw, ch);

      if (!src) return;

      const iw =
        src instanceof HTMLImageElement ? src.naturalWidth : src.width;
      const ih =
        src instanceof HTMLImageElement ? src.naturalHeight : src.height;
      if (!iw || !ih) return;

      const imgRatio = iw / ih;
      let dw: number;
      let dh: number;

      if (ch > cw) {
        // On portrait screens fit at least 58% of viewport height
        dh = Math.max(ch * 0.58, cw / imgRatio);
        dw = dh * imgRatio;
      } else {
        const scale = Math.max(cw / iw, ch / ih);
        dw = iw * scale;
        dh = ih * scale;
      }

      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;
      ctx.drawImage(src, dx, dy, dw, dh);
    };

    // Start streaming all 384 frames immediately without blocking page scroll
    const queue = buildCoarseToFineOrder();
    let queueCursor = 0;
    let inFlight = 0;
    const maxInFlight = 8;

    const pumpLoader = () => {
      while (!disposed && inFlight < maxInFlight && queueCursor < queue.length) {
        const idx = queue[queueCursor++];
        inFlight++;
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.decoding = "async";
        images[idx] = img;

        const settle = (ok: boolean) => {
          if (disposed) return;
          imageReady[idx] = ok ? 1 : 2;
          inFlight--;
          settledCount++;

          if (hudLoadRef.current) {
            if (settledCount >= TOTAL_FRAMES) {
              hudLoadRef.current.textContent = "4K REEL READY";
            } else {
              const pct = Math.round((settledCount / TOTAL_FRAMES) * 100);
              hudLoadRef.current.textContent = `REEL ${String(pct).padStart(3, "0")}%`;
            }
          }

          if (ok && (idx <= 3 || Math.abs(idx - currentFrame) <= 20)) {
            scheduleDecodeWindow(currentFrame);
            needsRedraw = true;
          }
          pumpLoader();
        };

        img.onload = () => settle(true);
        img.onerror = () => settle(false);
        img.src = `${FRAME_BASE}${String(idx).padStart(3, "0")}.webp`;
      }
    };
    pumpLoader();

    let activeChapter = -1;
    let drawnFrame = -1;
    let prevScrollY = window.scrollY;
    let smoothVelocity = 0;
    let lastTick = performance.now();
    let rafId = 0;
    const captionTimers = new Array<number | null>(STUDIO_CHAPTERS.length).fill(
      null
    );

    const setActiveCaption = (nextIdx: number) => {
      if (nextIdx === activeChapter) return;
      const prevIdx = activeChapter;
      activeChapter = nextIdx;

      if (prevIdx !== -1) {
        const prevEl = captionRefs.current[prevIdx];
        const prevTimer = captionTimers[prevIdx];
        if (prevTimer !== null) {
          window.clearTimeout(prevTimer);
          captionTimers[prevIdx] = null;
        }
        if (prevEl) {
          if (reducedMotion) {
            prevEl.classList.remove("is-in", "is-out");
          } else {
            prevEl.classList.remove("is-in");
            prevEl.classList.add("is-out");
            captionTimers[prevIdx] = window.setTimeout(() => {
              prevEl.classList.remove("is-out");
              captionTimers[prevIdx] = null;
            }, 460);
          }
        }
        railRefs.current[prevIdx]?.classList.remove("is-active");
      }

      if (nextIdx !== -1) {
        const nextEl = captionRefs.current[nextIdx];
        const nextTimer = captionTimers[nextIdx];
        if (nextTimer !== null) {
          window.clearTimeout(nextTimer);
          captionTimers[nextIdx] = null;
        }
        if (nextEl) {
          nextEl.classList.remove("is-out");
          void nextEl.offsetWidth;
          nextEl.classList.add("is-in");
        }
        railRefs.current[nextIdx]?.classList.add("is-active");

        const side = STUDIO_CHAPTERS[nextIdx].side;
        scrimLeftRef.current?.classList.toggle("is-on", side === "left");
        scrimRightRef.current?.classList.toggle("is-on", side === "right");
      } else {
        scrimLeftRef.current?.classList.remove("is-on");
        scrimRightRef.current?.classList.remove("is-on");
      }
    };

    const tick = (now: number) => {
      if (lenis) lenis.raf(now);

      const dt = Math.max(8, now - lastTick);
      lastTick = now;

      const scrollY = lenis ? lenis.scroll : window.scrollY;
      const trackStart =
        trackEl.getBoundingClientRect().top + scrollY - HEADER_HEIGHT;
      const trackSpan = Math.max(1, trackEl.offsetHeight - stageH);
      const p = clamp((scrollY - trackStart) / trackSpan, 0, 1);

      const rawVel = lenis
        ? lenis.velocity
        : ((scrollY - prevScrollY) / dt) * 16.67;
      prevScrollY = scrollY;
      smoothVelocity += (rawVel - smoothVelocity) * 0.14;
      const driftPx = reducedMotion
        ? 0
        : clamp(smoothVelocity * -0.7, -60, 60);

      let frame = 0;
      let chapterIdx = 0;
      let captionIdx = -1;

      if (p <= 0.07) {
        frame = Math.round((p / 0.07) * 3);
        chapterIdx = 0;
      } else if (p < 0.925) {
        const u = (p - 0.07) / (0.925 - 0.07);
        const scaled = u * STUDIO_CHAPTERS.length;
        chapterIdx = Math.min(STUDIO_CHAPTERS.length - 1, Math.floor(scaled));
        const sliceProgress = scaled - chapterIdx;
        const ch = STUDIO_CHAPTERS[chapterIdx];
        const startFrame = chapterIdx === 0 ? 3 : ch.start;
        const endFrame = Math.min(TOTAL_FRAMES - 1, ch.end);
        frame = Math.round(startFrame + sliceProgress * (endFrame - startFrame));
        if (sliceProgress >= 0.05 && sliceProgress <= 0.9) {
          captionIdx = chapterIdx;
        }
      } else {
        frame = TOTAL_FRAMES - 1;
        chapterIdx = STUDIO_CHAPTERS.length - 1;
      }

      const minBand = Math.max(14, stageH * 0.026);
      let band = stageH;
      let openEase = 1;
      let bladeOpacity = 0;

      if (p <= 0.004) {
        band = minBand;
        openEase = 0;
        bladeOpacity = 1;
      } else if (p < 0.07) {
        const t = (p - 0.004) / (0.07 - 0.004);
        openEase = easeInOutCubic(smoothstep(t));
        band = minBand + (stageH - minBand) * openEase;
        bladeOpacity = clamp(1 - openEase * 1.25, 0, 1);
      } else if (p <= 0.94) {
        band = stageH;
        bladeOpacity = 0;
      } else if (p < 0.99) {
        const t = (p - 0.94) / (0.99 - 0.94);
        const s = smoothstep(t);
        band = stageH + (2 - stageH) * s;
        bladeOpacity = clamp(s * 0.95, 0, 0.95);
      } else {
        band = 2;
        bladeOpacity = 0.85;
      }

      const insetPx = Math.max(0, (stageH - band) * 0.5);
      root.style.setProperty("--cinema-inset", `${insetPx.toFixed(2)}px`);
      root.style.setProperty("--cinema-slit", `${band.toFixed(2)}px`);

      const bladeOpStr = bladeOpacity.toFixed(3);
      if (bladeTopRef.current) bladeTopRef.current.style.opacity = bladeOpStr;
      if (bladeBottomRef.current)
        bladeBottomRef.current.style.opacity = bladeOpStr;

      if (heroRef.current) {
        const heroOpacity =
          p <= 0.004 ? 1 : clamp(1 - openEase * 1.15, 0, 1);
        heroRef.current.style.opacity = heroOpacity.toFixed(3);
      }

      const outroT = clamp((p - 0.955) / (0.995 - 0.955), 0, 1);
      if (outroRef.current) {
        outroRef.current.style.opacity = outroT.toFixed(3);
        const interactive = outroT > 0.6;
        outroRef.current.style.pointerEvents = interactive ? "auto" : "none";
        outroRef.current.setAttribute(
          "aria-hidden",
          interactive ? "false" : "true"
        );
      }

      setActiveCaption(captionIdx);
      if (activeChapter !== -1) {
        driftRefs.current[activeChapter]?.style.setProperty(
          "--drift",
          `${driftPx.toFixed(2)}px`
        );
      }

      const sec = Math.floor(frame / FPS);
      const rem = frame % FPS;
      if (hudTcRef.current) {
        hudTcRef.current.textContent = `00:00:${String(sec).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
      }
      if (hudFrRef.current) {
        hudFrRef.current.textContent = `FR ${String(frame + 1).padStart(3, "0")} / 384`;
      }
      const cam = STUDIO_CHAPTERS[chapterIdx].cam;
      if (hudRef.current) {
        hudRef.current.dataset.cam = cam;
        const hudOpacity = p > 0.955 ? clamp(1 - (p - 0.955) / 0.03, 0, 1) : 1;
        hudRef.current.style.opacity = hudOpacity.toFixed(3);
      }
      if (hudCamRef.current) {
        hudCamRef.current.textContent =
          cam === "A" ? "Cam A · Courtyard" : "Cam B · Flower field";
      }

      if (frame !== currentFrame) {
        currentFrame = frame;
        scheduleDecodeWindow(currentFrame);
        needsRedraw = true;
      }

      if (needsRedraw || drawnFrame !== currentFrame) {
        drawWarriorFrame(currentFrame);
        drawnFrame = currentFrame;
        needsRedraw = false;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("click", handleAnchorClick);
      captionTimers.forEach((timerId) => {
        if (timerId !== null) window.clearTimeout(timerId);
      });
      for (const bmp of bitmaps.values()) {
        bmp.close();
      }
      bitmaps.clear();
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  const handleReplay = () => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      window.scrollTo(0, 0);
      return;
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, {
        duration: 3.2,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
      return;
    }
    const startY = window.scrollY;
    const start = performance.now();
    const step = (now: number) => {
      const t = clamp((now - start) / 3200, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      window.scrollTo(0, startY * (1 - eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const handleJumpChapter = (chapterIndex: number) => {
    const trackEl = trackRef.current;
    const stageEl = stageRef.current;
    if (!trackEl || !stageEl) return;

    const stageH = stageEl.clientHeight || window.innerHeight - HEADER_HEIGHT;
    const scrollY = lenisRef.current ? lenisRef.current.scroll : window.scrollY;
    const trackStart =
      trackEl.getBoundingClientRect().top + scrollY - HEADER_HEIGHT;
    const trackSpan = Math.max(1, trackEl.offsetHeight - stageH);
    const sliceCenterP =
      0.07 + ((chapterIndex + 0.35) / STUDIO_CHAPTERS.length) * (0.925 - 0.07);
    const targetY = Math.max(0, trackStart + sliceCenterP * trackSpan);

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      window.scrollTo(0, targetY);
      return;
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.1 });
      return;
    }
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <section
      aria-label="CreateHub AI Samurai Duel Film Edit"
      className="ch-track"
      ref={trackRef}
    >
      <div className="ch-stage" ref={stageRef}>
        <div className="ch-film-wrap">
          <canvas
            ref={canvasRef}
            className="ch-canvas"
            role="img"
            aria-label="CreateHub AI scroll-driven duel showcase across 384 film frames cutting between a golden ginkgo courtyard and a violet flower field."
          />
          <div ref={scrimLeftRef} className="ch-scrim ch-scrim--left" />
          <div ref={scrimRightRef} className="ch-scrim ch-scrim--right" />
          <div className="ch-vignette" />
          <div ref={grainRef} className="ch-grain" aria-hidden="true" />
        </div>

        <div ref={bladeTopRef} className="ch-blade ch-blade--top" aria-hidden="true" />
        <div
          ref={bladeBottomRef}
          className="ch-blade ch-blade--bottom"
          aria-hidden="true"
        />

        <div ref={heroRef} className="ch-hero">
          <p className="ch-hero-kicker">Create. Edit. Convert. Grow.</p>
          <div className="ch-hero-tag" aria-hidden="true">
            残心 · STUDIO
          </div>

          <h1
            className="ch-hero-title"
            aria-label="CreateHub AI — Free online YouTube, Image & AI creative tools"
          >
            <span className="ch-hero-ghost" aria-hidden="true">
              CREATEHUB
            </span>
            <span className="ch-hero-half ch-hero-half--top" aria-hidden="true">
              CREATEHUB
            </span>
            <span
              className="ch-hero-half ch-hero-half--bottom"
              aria-hidden="true"
            >
              CREATEHUB
            </span>
          </h1>

          <div className="ch-hero-actions">
            <div className="ch-hero-cue">
              <span className="ch-cue-line" aria-hidden="true" />
              <span>Scroll to draw</span>
            </div>
            <Link href="/tools" className="ch-skip-pill">
              Open Toolkit →
            </Link>
          </div>

          <div className="ch-hero-meta">
            <div>16 s · 384 frames</div>
            <div>2.33 : 1 · 24 fps</div>
          </div>
        </div>

        <div
          ref={hudRef}
          className="ch-hud"
          data-cam="A"
          aria-label="Film playback telemetry"
        >
          <div className="ch-hud-item ch-hud-tl">
            <span className="ch-hud-tl-mark" aria-hidden="true">
              残心
            </span>
            <span className="ch-hud-tl-title">CreateHub AI</span>
          </div>
          <div className="ch-hud-item ch-hud-tr">
            <span ref={hudLoadRef}>REEL 000%</span>
            <span>· 2.33:1 · 24 fps</span>
          </div>
          <div className="ch-hud-item ch-hud-bl">
            <span ref={hudTcRef} className="hud-tc ch-hud-tc">
              00:00:00:00
            </span>
            <span ref={hudFrRef} className="ch-hud-fr">
              FR 001 / 384
            </span>
          </div>
          <div className="ch-hud-item ch-hud-br">
            <span className="ch-hud-dot" aria-hidden="true" />
            <span ref={hudCamRef}>Cam A · Courtyard</span>
          </div>
        </div>

        <div className="ch-captions" aria-live="polite">
          {STUDIO_CHAPTERS.map((ch, idx) => {
            const shotNum = String(idx + 1).padStart(2, "0");
            const camLabel =
              ch.cam === "A" ? "Cam A · Courtyard" : "Cam B · Flower field";

            return (
              <article
                key={ch.badge}
                ref={(el) => {
                  captionRefs.current[idx] = el;
                }}
                className={`ch-caption ch-caption--${ch.side}`}
              >
                <div
                  ref={(el) => {
                    driftRefs.current[idx] = el;
                  }}
                  className="ch-cap-num-drift"
                >
                  <span className="ch-cap-num" aria-hidden="true">
                    {ch.kanji}
                  </span>
                </div>

                <div className="ch-cap-body">
                  <div className="ch-cap-shot">
                    <strong>Shot {shotNum}</strong> / 09 · {camLabel}
                  </div>
                  <div className="ch-cap-rule" aria-hidden="true" />
                  <h2 className="ch-cap-title" aria-label={ch.title}>
                    {Array.from(ch.title).map((letter, charIdx) => (
                      <span key={charIdx} className="ch-char-mask">
                        <span
                          className="ch-char"
                          aria-hidden="true"
                          style={
                            {
                              "--i": String(charIdx),
                            } as React.CSSProperties
                          }
                        >
                          {letter === " " ? "\u00A0" : letter}
                        </span>
                      </span>
                    ))}
                  </h2>
                  <p className="ch-cap-gloss">{ch.gloss}</p>
                  <p className="ch-cap-line">{ch.line}</p>
                </div>
              </article>
            );
          })}
        </div>

        <nav className="ch-rail" aria-label="Showcase chapters">
          {STUDIO_CHAPTERS.map((ch, idx) => (
            <button
              key={ch.badge}
              type="button"
              onClick={() => handleJumpChapter(idx)}
              aria-label={`Jump to chapter ${ch.badge}: ${ch.title}`}
              className="ch-rail-btn"
            >
              <span className="ch-rail-label">
                {ch.badge} · {ch.title}
              </span>
              <span
                ref={(el) => {
                  railRefs.current[idx] = el;
                }}
                className="ch-rail-tick"
                data-cam={ch.cam}
              />
            </button>
          ))}
        </nav>

        <section
          ref={outroRef}
          className="ch-outro"
          aria-label="Showcase finale"
          aria-hidden="true"
        >
          <div className="ch-outro-top">
            <p className="ch-outro-kicker">終 · Create. Edit. Convert. Grow.</p>
          </div>
          <div className="ch-outro-bottom">
            <div className="ch-outro-title">CreateHub AI</div>
            <p className="ch-outro-credit">
              Crafted for creators—browser-local image tools, YouTube packaging,
              and AI creation ready below.
            </p>
            <div className="ch-outro-actions">
              <Link href="/tools" className="ch-btn-primary">
                Explore Full Toolkit →
              </Link>
              <button
                type="button"
                onClick={handleReplay}
                className="ch-btn-ghost"
              >
                Back to the draw ↑
              </button>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
