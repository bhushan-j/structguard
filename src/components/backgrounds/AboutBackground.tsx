"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import {
  BACKGROUND_HOST_LAYER_CLASS,
  BACKGROUND_LAYER_CLASS,
  BACKGROUND_TOKENS,
  THEME_TRANSITION,
  useBackgroundTheme,
  usePrefersReducedMotion,
} from "./backgroundTheme";

const DOT_SPACING = 22;
const DATUM_INSET = "max(0.5rem, calc((100vw - 72rem) / 4))";
const TRACK_TOP = 0.14;
const TRACK_SPAN = 0.72;

const dotPattern = (radius: number): CSSProperties => ({
  backgroundImage: `radial-gradient(circle, currentColor ${radius}px, transparent ${radius + 0.6}px)`,
  backgroundSize: `${DOT_SPACING}px ${DOT_SPACING}px`,
});

export default function AboutBackground() {
  const theme = useBackgroundTheme();
  const reduced = usePrefersReducedMotion();
  const tokens = BACKGROUND_TOKENS[theme];
  const layerRef = useRef<HTMLDivElement>(null);
  const datumRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const y = window.innerHeight * (TRACK_TOP + progress * TRACK_SPAN);
      datumRef.current?.style.setProperty("--sg-datum-y", `${y.toFixed(1)}px`);
      const host = layerRef.current;
      if (host) {
        const hostTop = host.getBoundingClientRect().top;
        host.style.setProperty("--sg-lit-y", `${(y - hostTop).toFixed(1)}px`);
      }
      if (labelRef.current) labelRef.current.textContent = `EL +${(progress * 40).toFixed(1)}m`;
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
  }, []);

  const litMask = `radial-gradient(circle 150px at calc(100% - ${DATUM_INSET}) var(--sg-lit-y, 14vh), #000 0%, transparent 100%)`;

  return (
    <>
      <div
        ref={layerRef}
        aria-hidden="true"
        className={BACKGROUND_HOST_LAYER_CLASS}
      >
        <div
          className="absolute inset-0"
          style={{
            ...dotPattern(1.1),
            color: tokens.grid,
            opacity: Math.min(0.4, tokens.gridOpacity.highlight * 1.3),
            transition: THEME_TRANSITION,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            ...dotPattern(1.5),
            color: tokens.accent,
            opacity: 0.75,
            maskImage: litMask,
            WebkitMaskImage: litMask,
            transition: THEME_TRANSITION,
          }}
        />
      </div>

      <div
        ref={datumRef}
        aria-hidden="true"
        className={`${BACKGROUND_LAYER_CLASS} hidden md:block`}
        style={{ "--sg-datum-y": `${TRACK_TOP * 100}vh` } as CSSProperties}
      >
        <div className="absolute inset-y-0" style={{ right: DATUM_INSET }}>
          <div
            className="absolute w-px"
            style={{
              top: `${TRACK_TOP * 100}vh`,
              height: `${TRACK_SPAN * 100}vh`,
              backgroundColor: "currentColor",
              color: tokens.label,
              opacity: tokens.labelOpacity.base,
              transition: THEME_TRANSITION,
            }}
          />
          {[0, 0.25, 0.5, 0.75, 1].map((step) => (
            <span
              key={step}
              className="absolute h-px w-2 -translate-x-1/2"
              style={{
                top: `${(TRACK_TOP + step * TRACK_SPAN) * 100}vh`,
                backgroundColor: "currentColor",
                color: tokens.label,
                opacity: tokens.labelOpacity.base,
                transition: THEME_TRANSITION,
              }}
            />
          ))}

          <div
            className="absolute flex -translate-y-1/2 items-center gap-2"
            style={{ top: "var(--sg-datum-y)", right: "1px", color: tokens.accent, transition: THEME_TRANSITION }}
          >
            <span
              ref={labelRef}
              className="hidden whitespace-nowrap font-mono text-[10px] tracking-[0.16em] min-[1360px]:inline"
              style={{ color: tokens.label, opacity: tokens.labelOpacity.highlight, transition: THEME_TRANSITION }}
            >
              EL +0.0m
            </span>
            <svg width="9" height="9" viewBox="0 0 9 9" className={reduced ? undefined : "sg-bg-datum-pulse"}>
              <path d="M0 0L9 4.5L0 9Z" fill="currentColor" />
            </svg>
          </div>
        </div>
      </div>
    </>
  );
}
