"use client";

import { useEffect, useRef } from "react";
import {
  BACKGROUND_LAYER_CLASS,
  BACKGROUND_TOKENS,
  useBackgroundTheme,
  usePrefersReducedMotion,
} from "./backgroundTheme";

type Node = { x: number; y: number; vx: number; vy: number };
type Rgb = [number, number, number];

const LINK_DISTANCE = 140;
const CURSOR_DISTANCE = 190;
const FRAME_INTERVAL = 1000 / 30;
const MAX_DPR = 1.5;

const hexToRgb = (hex: string): Rgb => {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const rgba = ([r, g, b]: Rgb, alpha: number) =>
  `rgba(${r.toFixed(0)}, ${g.toFixed(0)}, ${b.toFixed(0)}, ${alpha.toFixed(3)})`;

export default function CareersBackground() {
  const theme = useBackgroundTheme();
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<{ node: Rgb; accent: Rgb; opacity: number }>({
    node: hexToRgb(BACKGROUND_TOKENS.dark.label),
    accent: hexToRgb(BACKGROUND_TOKENS.dark.accent),
    opacity: 0.12,
  });
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    const tokens = BACKGROUND_TOKENS[theme];
    targetRef.current = {
      node: hexToRgb(tokens.label),
      accent: hexToRgb(tokens.accent),
      opacity: Math.min(0.22, tokens.gridOpacity.highlight * 0.8),
    };
    redrawRef.current();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let frame = 0;
    let last = 0;
    const pointer = { x: -9999, y: -9999 };
    const current = {
      node: [...targetRef.current.node] as Rgb,
      accent: [...targetRef.current.accent] as Rgb,
      opacity: targetRef.current.opacity,
    };

    const seed = () => {
      const count = Math.min(70, Math.round((width * height) / 22000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const blend = (step: number) => {
      const target = targetRef.current;
      for (let i = 0; i < 3; i += 1) {
        current.node[i] += (target.node[i] - current.node[i]) * step;
        current.accent[i] += (target.accent[i] - current.accent[i]) * step;
      }
      current.opacity += (target.opacity - current.opacity) * step;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const { opacity } = current;

      ctx.lineWidth = 0.6;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance > LINK_DISTANCE) continue;
          ctx.strokeStyle = rgba(current.node, opacity * (1 - distance / LINK_DISTANCE));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      ctx.lineWidth = 0.8;
      for (const node of nodes) {
        const distance = Math.hypot(node.x - pointer.x, node.y - pointer.y);
        if (distance > CURSOR_DISTANCE) continue;
        ctx.strokeStyle = rgba(current.accent, 0.42 * (1 - distance / CURSOR_DISTANCE));
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();
      }

      ctx.fillStyle = rgba(current.node, Math.min(0.26, opacity * 1.2));
      for (const node of nodes) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = (dt: number) => {
      const scale = dt / 16.67;
      for (const node of nodes) {
        node.x += node.vx * scale;
        node.y += node.vy * scale;
        if (node.x < -20) node.x = width + 20;
        else if (node.x > width + 20) node.x = -20;
        if (node.y < -20) node.y = height + 20;
        else if (node.y > height + 20) node.y = -20;
      }
    };

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      if (document.hidden) return;
      const dt = time - last;
      if (dt < FRAME_INTERVAL) return;
      last = time;
      step(Math.min(dt, 100));
      blend(0.08);
      draw();
    };

    const staticDraw = () => {
      blend(1);
      draw();
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (reduced) staticDraw();
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      if (reduced) staticDraw();
    };
    const onResize = () => {
      resize();
      if (reduced) staticDraw();
    };

    resize();
    redrawRef.current = reduced ? staticDraw : () => {};
    if (reduced) staticDraw();
    else frame = requestAnimationFrame(loop);

    const onScroll = () => {
      if (reduced) staticDraw();
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    return () => {
      cancelAnimationFrame(frame);
      redrawRef.current = () => {};
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [reduced]);

  return (
    <div ref={layerRef} aria-hidden="true" className={BACKGROUND_LAYER_CLASS}>
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
