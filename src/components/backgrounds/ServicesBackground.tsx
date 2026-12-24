"use client";

import { useEffect, useRef, useState } from "react";
import {
  BACKGROUND_TOKENS,
  THEME_TRANSITION,
  useBackgroundTheme,
  usePrefersReducedMotion,
} from "./backgroundTheme";
import HeroFloorContinuation from "./HeroFloorContinuation";

type WireframeKind = "estimation" | "bim" | "project-management";

type ActiveWireframe = {
  kind: WireframeKind;
  top: number;
  left: number;
  width: number;
  height: number;
};

const KINDS: WireframeKind[] = ["estimation", "bim", "project-management"];

function BimColumns() {
  const cols = [0, 1, 2, 3];
  const rows = [0, 1, 2];
  const iso = (x: number, y: number, z: number) => [120 + (x - y) * 34, 120 + (x + y) * 17 - z];
  const paths: string[] = [];
  for (const r of rows) {
    const [x1, y1] = iso(0, r, 0);
    const [x2, y2] = iso(3, r, 0);
    paths.push(`M${x1} ${y1}L${x2} ${y2}`);
    const [tx1, ty1] = iso(0, r, 70);
    const [tx2, ty2] = iso(3, r, 70);
    paths.push(`M${tx1} ${ty1}L${tx2} ${ty2}`);
  }
  for (const c of cols) {
    const [x1, y1] = iso(c, 0, 0);
    const [x2, y2] = iso(c, 2, 0);
    paths.push(`M${x1} ${y1}L${x2} ${y2}`);
    for (const r of rows) {
      const [bx, by] = iso(c, r, 0);
      const [tx, ty] = iso(c, r, 70);
      paths.push(`M${bx} ${by}L${tx} ${ty}`);
    }
  }
  return paths;
}

function EstimationDimensions() {
  return [
    "M30 150H230",
    "M30 142V158M230 142V158",
    "M30 150l10 -4v8zM230 150l-10 -4v8z",
    "M60 40H200V120H60Z",
    "M60 40L200 120",
    "M215 40V120M209 40H221M209 120H221",
    "M90 20V40M170 20V40M90 26H170",
  ];
}

function TimelinePulse() {
  return [
    "M20 120H240",
    "M20 120H70L82 92L96 140L110 70L124 120H240",
    "M40 112l8 8l-8 8l-8 -8zM130 112l8 8l-8 8l-8 -8zM220 112l8 8l-8 8l-8 -8z",
    "M40 40H120V52H40Z",
    "M100 62H190V74H100Z",
    "M160 84H230V96H160Z",
  ];
}

const SHAPES: Record<WireframeKind, () => string[]> = {
  bim: BimColumns,
  estimation: EstimationDimensions,
  "project-management": TimelinePulse,
};

export default function ServicesBackground() {
  const theme = useBackgroundTheme();
  const reduced = usePrefersReducedMotion();
  const layerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<ActiveWireframe | null>(null);
  const [drawn, setDrawn] = useState(false);
  const tokens = BACKGROUND_TOKENS[theme];

  useEffect(() => {
    const layer = layerRef.current;
    const host = layer?.parentElement;
    if (!layer || !host) return;

    let current: WireframeKind | null = null;
    let frame = 0;

    const activate = (target: EventTarget | null) => {
      const article = (target as Element | null)?.closest?.("article[id]");
      const kind = article && KINDS.includes(article.id as WireframeKind) ? (article.id as WireframeKind) : null;
      if (kind === current) return;
      current = kind;
      cancelAnimationFrame(frame);
      if (!kind || !article) {
        setDrawn(false);
        return;
      }
      const hostRect = host.getBoundingClientRect();
      const rect = article.getBoundingClientRect();
      const column = article.querySelector(".sg-split > :first-child");
      const mark = column?.querySelector("svg");
      if (!column || !mark) return;
      const columnRect = column.getBoundingClientRect();
      const freeTop = mark.getBoundingClientRect().bottom + 24;
      const freeHeight = rect.bottom - freeTop - 16;
      const width = Math.min(columnRect.width * 0.9, 340, (freeHeight * 260) / 180);
      const height = width * (180 / 260);
      if (width < 120 || columnRect.width > rect.width * 0.8) {
        current = null;
        setDrawn(false);
        return;
      }
      setDrawn(false);
      setActive({
        kind,
        width,
        height,
        left: columnRect.left - hostRect.left + (columnRect.width - width) / 2,
        top: freeTop - hostRect.top + Math.min((freeHeight - height) / 2, 48),
      });
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setDrawn(true));
      });
    };

    const onOver = (event: Event) => activate(event.target);
    const onLeave = () => activate(null);

    host.addEventListener("pointerover", onOver);
    host.addEventListener("focusin", onOver);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("focusout", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointerover", onOver);
      host.removeEventListener("focusin", onOver);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("focusout", onLeave);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-clip"
    >
      <HeroFloorContinuation reduced={reduced} theme={theme} />

      {active ? (
        <svg
          viewBox="0 0 260 180"
          className="absolute"
          style={{
            top: active.top,
            left: active.left,
            width: active.width,
            height: active.height,
            color: tokens.accent,
            opacity: drawn ? 0.7 : 0,
            transition: reduced ? THEME_TRANSITION : `${THEME_TRANSITION}, opacity 0.6s ease`,
          }}
        >
          {SHAPES[active.kind]().map((d, index) => (
            <path
              key={`${active.kind}-${index}`}
              d={d}
              pathLength={1}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              style={{
                strokeDasharray: 1,
                strokeDashoffset: drawn || reduced ? 0 : 1,
                transition: reduced
                  ? "none"
                  : `stroke-dashoffset 1.4s cubic-bezier(0.22, 1, 0.36, 1) ${index * 0.07}s`,
              }}
            />
          ))}
          {active.kind === "project-management" && !reduced ? (
            <circle r="3" fill="currentColor" className="sg-bg-timeline-pulse">
              <animateMotion dur="8s" repeatCount="indefinite" path="M20 120H70L82 92L96 140L110 70L124 120H240" />
            </circle>
          ) : null}
        </svg>
      ) : null}
    </div>
  );
}
