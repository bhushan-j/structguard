"use client";

import { useEffect, useRef } from "react";
import { BACKGROUND_TOKENS, type BackgroundTheme } from "./backgroundTheme";
import { heroFloorState, RESTING_HERO_FLOOR, type HeroFloorState, type Rgb } from "./heroFloorState";

const FRAME_INTERVAL = 1000 / 30;
const MAX_DPR = 1.5;
const MIN_W = 0.02;
const PIECES = 28;
const BUCKETS = 12;
const RING_STEPS = 160;

type Projected = { x: number; y: number; w: number };

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const rgba = ([r, g, b]: Rgb, alpha: number) =>
  `rgba(${r.toFixed(0)}, ${g.toFixed(0)}, ${b.toFixed(0)}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;

const hexToRgb = (hex: string): Rgb => {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const FALLBACK_GRID_OPACITY: Record<BackgroundTheme, number> = { dark: 0.35, light: 0.4 };

/**
 * Continues the hero's blueprint floor below the hero by projecting the same floor grid
 * through the hero camera, so lines meet the WebGL floor at the section seam.
 */
export default function HeroFloorContinuation({ reduced, theme }: { reduced: boolean; theme: BackgroundTheme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const fallbackGrid = hexToRgb(BACKGROUND_TOKENS[theme].grid);
    const fallbackAccent = hexToRgb(BACKGROUND_TOKENS[theme].accent);

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let visible = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const ownRect = canvas.getBoundingClientRect();
      let hero: HeroFloorState = heroFloorState;
      let ox: number;
      let oy: number;
      if (hero.canvas && hero.width) {
        const heroRect = hero.canvas.getBoundingClientRect();
        ox = heroRect.left - ownRect.left;
        oy = heroRect.top - ownRect.top;
      } else {
        const hostRect = (canvas.parentElement ?? canvas).getBoundingClientRect();
        const heroWidth = hostRect.width;
        const heroHeight = heroWidth / RESTING_HERO_FLOOR.aspect;
        hero = {
          ...heroFloorState,
          width: heroWidth,
          height: heroHeight,
          clipFromFloor: RESTING_HERO_FLOOR.clipFromFloor,
          rings: RESTING_HERO_FLOOR.rings,
          grid: fallbackGrid,
          accent: fallbackAccent,
          gridOpacity: FALLBACK_GRID_OPACITY[theme],
          time: performance.now() / 1000,
        };
        ox = hostRect.left - ownRect.left;
        oy = hostRect.top - heroHeight - ownRect.top;
      }
      const m = hero.clipFromFloor;
      const fade = hero.fade;
      const fadeAt = (r: number) => 1 - smoothstep(fade * 0.3, fade, r);

      const project = (u: number, v: number): Projected => {
        const cx = m[0] * u + m[4] * v + m[12];
        const cy = m[1] * u + m[5] * v + m[13];
        const cw = m[3] * u + m[7] * v + m[15];
        return {
          x: ox + ((cx / cw + 1) / 2) * hero.width,
          y: oy + ((1 - cy / cw) / 2) * hero.height,
          w: cw,
        };
      };

      const clipW = (u: number, v: number) => m[3] * u + m[7] * v + m[15];

      const visibleSegment = (a: Projected, b: Projected) =>
        !(a.y < -2 && b.y < -2) && !(a.y > height + 2 && b.y > height + 2);

      const addSegment = (
        paths: Path2D[],
        u0: number,
        v0: number,
        u1: number,
        v1: number,
        weight: (u: number, v: number) => number,
      ) => {
        for (let i = 0; i < PIECES; i += 1) {
          let ua = u0 + ((u1 - u0) * i) / PIECES;
          let va = v0 + ((v1 - v0) * i) / PIECES;
          let ub = u0 + ((u1 - u0) * (i + 1)) / PIECES;
          let vb = v0 + ((v1 - v0) * (i + 1)) / PIECES;
          const wa = clipW(ua, va);
          const wb = clipW(ub, vb);
          if (wa < MIN_W && wb < MIN_W) continue;
          if (wa < MIN_W || wb < MIN_W) {
            const t = (MIN_W - wa) / (wb - wa);
            const uc = ua + (ub - ua) * t;
            const vc = va + (vb - va) * t;
            if (wa < MIN_W) {
              ua = uc;
              va = vc;
            } else {
              ub = uc;
              vb = vc;
            }
          }
          const level = weight((ua + ub) / 2, (va + vb) / 2);
          if (level <= 0.01) continue;
          const a = project(ua, va);
          const b = project(ub, vb);
          if (!visibleSegment(a, b)) continue;
          const bucket = Math.min(BUCKETS - 1, Math.round(level * (BUCKETS - 1)));
          paths[bucket].moveTo(a.x, a.y);
          paths[bucket].lineTo(b.x, b.y);
        }
      };

      const radialFade = (u: number, v: number) => fadeAt(Math.hypot(u, v));
      const majorPaths = Array.from({ length: BUCKETS }, () => new Path2D());
      const minorPaths = Array.from({ length: BUCKETS }, () => new Path2D());
      const ratio = Math.round(hero.major / hero.minor);
      const steps = Math.ceil(fade / hero.minor);

      for (let k = -steps; k <= steps; k += 1) {
        const c = k * hero.minor;
        if (Math.abs(c) >= fade) continue;
        const span = Math.sqrt(fade * fade - c * c);
        const target = k % ratio === 0 ? majorPaths : minorPaths;
        addSegment(target, c, -span, c, span, radialFade);
        addSegment(target, -span, c, span, c, radialFade);
      }

      for (let i = 0; i < BUCKETS; i += 1) {
        const level = i / (BUCKETS - 1);
        if (level <= 0) continue;
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(hero.grid, hero.gridOpacity * 0.45 * level);
        ctx.stroke(minorPaths[i]);
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = rgba(hero.grid, hero.gridOpacity * level);
        ctx.stroke(majorPaths[i]);
      }

      const crossPaths = Array.from({ length: BUCKETS }, () => new Path2D());
      const arm = hero.major * 0.12;
      const crossReach = fade * 0.4;
      const crossFade = (u: number, v: number) => {
        const r = Math.hypot(u, v);
        return 0.55 * (1 - smoothstep(fade * 0.25, crossReach, r)) * fadeAt(r);
      };
      const crossSteps = Math.ceil(crossReach / hero.major);
      for (let i = -crossSteps; i <= crossSteps; i += 1) {
        for (let j = -crossSteps; j <= crossSteps; j += 1) {
          const u = i * hero.major;
          const v = j * hero.major;
          if (Math.hypot(u, v) > crossReach) continue;
          addSegment(crossPaths, u - arm, v, u + arm, v, crossFade);
          addSegment(crossPaths, u, v - arm, u, v + arm, crossFade);
        }
      }
      ctx.lineWidth = 1.2;
      for (let i = 1; i < BUCKETS; i += 1) {
        ctx.strokeStyle = rgba(hero.accent, i / (BUCKETS - 1));
        ctx.stroke(crossPaths[i]);
      }

      const strokeRing = (radius: number, alpha: number, glow: number) => {
        if (radius <= 0 || alpha <= 0.01) return;
        const path = new Path2D();
        let pen = false;
        for (let s = 0; s <= RING_STEPS; s += 1) {
          const angle = (s / RING_STEPS) * Math.PI * 2;
          const u = Math.cos(angle) * radius;
          const v = Math.sin(angle) * radius;
          if (clipW(u, v) < MIN_W) {
            pen = false;
            continue;
          }
          const p = project(u, v);
          if (pen) path.lineTo(p.x, p.y);
          else path.moveTo(p.x, p.y);
          pen = true;
        }
        ctx.save();
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = rgba(hero.accent, alpha * fadeAt(radius));
        if (glow > 0) {
          ctx.shadowColor = rgba(hero.accent, Math.min(1, alpha * 1.2));
          ctx.shadowBlur = glow;
        }
        ctx.stroke(path);
        ctx.restore();
      };

      strokeRing(hero.rings[0], 0.45, 0);
      strokeRing(hero.rings[1], 0.45, 0);
      for (let i = 0; i < 3; i += 1) {
        const t = (hero.time / hero.ringPeriod + i / 3) % 1;
        strokeRing(t * hero.ringMax, 0.8 * (1 - t) * smoothstep(0, 0.08, t), 10);
      }
    };

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      if (time - last < FRAME_INTERVAL) return;
      last = time;
      draw();
    };

    const start = () => {
      if (reduced) draw();
      else if (!frame) frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    observer.observe(canvas.parentElement ?? canvas);

    const onScroll = () => {
      if (reduced && visible) draw();
    };
    const onResize = () => {
      resize();
      if (visible) draw();
    };

    resize();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, [reduced, theme]);

  return <canvas ref={canvasRef} className="sticky top-0 block h-dvh w-full" />;
}
