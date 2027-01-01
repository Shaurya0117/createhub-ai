"use client";

import { useEffect, useRef } from "react";

interface Particle {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  tint: string;
}

interface ParticleCloakPlateProps {
  headline?: string;
  caption?: string;
}

export function ParticleCloakPlate({
  headline = "CRAFT AT SPEED",
  caption = "CreateHub AI Services · Browser Image Tools · YouTube Packaging · Edge AI",
}: ParticleCloakPlateProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let step = 16;
    let R = 160;
    let particles: Particle[] = [];

    const isTouchOnly = window.matchMedia(
      "(hover: none) and (pointer: coarse)"
    ).matches;
    let touchPermanent = isTouchOnly;
    let hasEntered = false;
    let pointerInside = false;

    const rawPointer = { x: 0, y: 0 };
    const easedPointer = { x: 0, y: 0 };

    if (touchPermanent && hintRef.current) {
      hintRef.current.textContent = "Breathing particle veil";
    }

    const buildParticles = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      step = Math.max(9, Math.min(width, height) / 22);
      R = 0.34 * Math.min(width, height);

      const next: Particle[] = [];
      for (let y = step * 0.5; y < height + step * 0.25; y += step) {
        for (let x = step * 0.5; x < width + step * 0.25; x += step) {
          const seed = Math.random();
          next.push({
            hx: x,
            hy: y,
            x,
            y,
            vx: 0,
            vy: 0,
            r: 1 + Math.random() * 1.6,
            tint:
              seed < 0.7
                ? "243, 239, 230"
                : seed < 0.88
                  ? "230, 191, 98"
                  : "185, 152, 235",
          });
        }
      }
      particles = next;

      if (!hasEntered) {
        rawPointer.x = width * 0.5;
        rawPointer.y = height * 0.5;
        easedPointer.x = width * 0.5;
        easedPointer.y = height * 0.5;
      }
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        touchPermanent = true;
        return;
      }
      hasEntered = true;
      pointerInside = true;
      const rect = host.getBoundingClientRect();
      rawPointer.x = e.clientX - rect.left;
      rawPointer.y = e.clientY - rect.top;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        touchPermanent = true;
        return;
      }
      hasEntered = true;
      pointerInside = true;
      const rect = host.getBoundingClientRect();
      rawPointer.x = e.clientX - rect.left;
      rawPointer.y = e.clientY - rect.top;
    };

    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "touch" || touchPermanent) return;
      pointerInside = false;
    };

    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", buildParticles, { passive: true });
    buildParticles();

    const startTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const t = (now - startTime) * 0.001;
      const useDrift = touchPermanent || !hasEntered;

      if (useDrift) {
        rawPointer.x = width * 0.5 + Math.sin(t * 0.55) * width * 0.28;
        rawPointer.y = height * 0.5 + Math.sin(t * 0.85 + 0.9) * height * 0.22;
      }

      easedPointer.x += (rawPointer.x - easedPointer.x) * 0.16;
      easedPointer.y += (rawPointer.y - easedPointer.y) * 0.16;

      const activeRepel = useDrift || pointerInside;
      const px = easedPointer.x;
      const py = easedPointer.y;
      const veilRadius = step * 0.88;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (activeRepel) {
          const dx = p.x - px;
          const dy = p.y - py;
          const d = Math.hypot(dx, dy);
          if (d < R && d > 0.001) {
            const f = Math.pow(1 - d / R, 2) * 3.4;
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          } else if (d <= 0.001) {
            p.vx += 1.2;
          }
        }

        p.vx += (p.hx - p.x) * 0.024;
        p.vy += (p.hy - p.y) * 0.024;
        p.vx *= 0.86;
        p.vy *= 0.86;
        p.x += p.vx;
        p.y += p.vy;

        const distFromHome = Math.hypot(p.x - p.hx, p.y - p.hy);
        const alpha = Math.max(0, 0.72 - distFromHome / 70);
        if (alpha <= 0.004) continue;

        const veilAlpha = Math.min(0.92, (alpha / 0.72) * 0.92);
        ctx.fillStyle = `rgba(22, 23, 29, ${veilAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, veilRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${p.tint}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", buildParticles);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="relative grid min-h-[62svh] w-full place-items-center overflow-hidden rounded-3xl border border-gold/25 bg-[radial-gradient(ellipse_70%_55%_at_50%_45%,oklch(.22_.025_275/.55),transparent_72%),oklch(.15_.014_265)] px-6 py-16 shadow-2xl"
    >
      <div className="relative z-10 max-w-4xl text-center select-none">
        <h1 className="font-display text-5xl font-extrabold tracking-tight leading-none text-transparent bg-clip-text bg-gradient-to-br from-[#f3efe6] via-[#e5bf62] to-[#b998eb] sm:text-7xl md:text-8xl">
          {headline}
        </h1>
        <p className="mt-5 font-hud text-xs uppercase tracking-[0.2em] text-[#c3bfb4] sm:text-sm">
          {caption}
        </p>
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 block h-full w-full motion-reduce:hidden"
      />

      <p
        ref={hintRef}
        className="pointer-events-none absolute bottom-5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap font-hud text-[11px] uppercase tracking-[0.18em] text-[#c3bfb4]/80 motion-reduce:hidden"
      >
        Move pointer across the veil to reveal
      </p>
    </div>
  );
}
