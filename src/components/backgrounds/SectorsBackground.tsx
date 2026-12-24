"use client";

import { useEffect, useRef } from "react";
import {
  BACKGROUND_HOST_LAYER_CLASS,
  BACKGROUND_TOKENS,
  THEME_TRANSITION,
  useBackgroundTheme,
  usePrefersReducedMotion,
} from "./backgroundTheme";

const SILHOUETTES = [
  {
    name: "commercial",
    paths: [
      "M70 400V90L110 60L150 90V400",
      "M150 400V150H220V400",
      "M20 400V210H70",
      "M70 120H150M70 160H150M70 200H150M70 240H150M70 280H150M70 320H150M70 360H150",
      "M150 190H220M150 230H220M150 270H220M150 310H220M150 350H220",
      "M110 60V20",
      "M0 400H260",
    ],
  },
  {
    name: "industrial",
    paths: [
      "M10 400V250L60 220V250L110 220V250L160 220V400",
      "M160 400V180H230V400",
      "M180 180V80H195V180M205 180V110H218V180",
      "M10 300H160M160 240H230M160 300H230",
      "M30 400V340H60V400M90 400V340H120V400",
      "M0 400H260",
    ],
  },
  {
    name: "healthcare",
    paths: [
      "M30 400V170H230V400",
      "M90 170V120H170V170",
      "M122 132H138M130 124V140",
      "M30 210H230M30 250H230M30 290H230M30 330H230",
      "M70 170V400M190 170V400",
      "M110 400V350H150V400",
      "M0 400H260",
    ],
  },
] as const;

const DATUMS = [
  { label: "GRID A-1", className: "left-1 top-[22%] rotate-180" },
  { label: "GRID B-3", className: "right-1 top-[58%]" },
  { label: "GRID C-2", className: "left-1 bottom-[12%] rotate-180" },
];

const SHELL = "min(100%, 72rem)";
const SHELL_LEFT = `calc((100% - ${SHELL}) / 2 + var(--phi-space-3))`;
const LEFT_COLUMN = `calc((${SHELL} - var(--phi-space-3) * 2 - var(--phi-space-4)) * 0.382)`;
const SILHOUETTE_PEAK = 0.2;

export default function SectorsBackground() {
  const theme = useBackgroundTheme();
  const reduced = usePrefersReducedMotion();
  const tokens = BACKGROUND_TOKENS[theme];
  const layerRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const silhouetteRefs = useRef<(SVGSVGElement | null)[]>([]);
  const elevationRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const position = progress * (SILHOUETTES.length - 1);

      silhouetteRefs.current.forEach((node, index) => {
        if (!node) return;
        const weight = Math.max(0, 1 - Math.abs(position - index));
        node.style.opacity = String((weight * SILHOUETTE_PEAK).toFixed(3));
      });

      if (stackRef.current && !reduced) {
        stackRef.current.style.transform = `translate3d(0, ${(-progress * 60).toFixed(1)}px, 0)`;
      }
      if (elevationRef.current) {
        elevationRef.current.textContent = `EL +${(10 + progress * 30).toFixed(0)}m`;
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reduced]);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={BACKGROUND_HOST_LAYER_CLASS}
    >
      <svg
        className="absolute inset-0 h-full w-full"
        style={{ color: tokens.grid, opacity: tokens.gridOpacity.strong, transition: THEME_TRANSITION }}
      >
        <defs>
          <pattern id="sg-bg-sector-grid" width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M64 0H0V64" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sg-bg-sector-grid)" />
      </svg>

      <div className="sticky top-0 h-dvh">
        <div
          className="absolute inset-0 hidden font-mono text-[10px] tracking-[0.18em] [writing-mode:vertical-rl] md:block"
          style={{ color: tokens.label, opacity: tokens.labelOpacity.base, transition: THEME_TRANSITION }}
        >
          {DATUMS.map((datum) => (
            <span key={datum.label} className={`absolute flex items-center gap-2 ${datum.className}`}>
              <svg width="14" height="14" viewBox="0 0 14 14" className="shrink-0">
                <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" />
                <path d="M7 0V14M0 7H14" stroke="currentColor" strokeWidth="0.75" />
              </svg>
              {datum.label}
            </span>
          ))}
          <span className="absolute right-1 top-[18%] flex items-center gap-2">
            <svg width="16" height="10" viewBox="0 0 16 10" className="shrink-0">
              <path d="M0 9H16M4 9L8 1L12 9" fill="none" stroke="currentColor" />
            </svg>
            <span ref={elevationRef}>EL +10m</span>
          </span>
        </div>

        <div
          ref={stackRef}
          className="absolute bottom-[4vh] h-[min(58vh,30rem)] will-change-transform"
          style={{ left: SHELL_LEFT, width: LEFT_COLUMN, color: tokens.label, transition: THEME_TRANSITION }}
        >
          {SILHOUETTES.map((silhouette, index) => (
            <svg
              key={silhouette.name}
              ref={(node) => {
                silhouetteRefs.current[index] = node;
              }}
              viewBox="0 0 260 400"
              preserveAspectRatio="xMidYMax meet"
              className="absolute inset-0 h-full w-full"
              style={{
                opacity: index === 0 ? SILHOUETTE_PEAK : 0,
                transition: reduced ? "none" : "opacity 0.9s ease",
              }}
            >
              {silhouette.paths.map((d) => (
                <path
                  key={d}
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
          ))}
        </div>
      </div>
    </div>
  );
}
