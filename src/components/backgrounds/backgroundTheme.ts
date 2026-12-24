"use client";

import { useEffect, useState } from "react";

export type BackgroundTheme = "dark" | "light";

export const BACKGROUND_TOKENS = {
  dark: {
    grid: "#334155",
    gridOpacity: { faint: 0.06, base: 0.12, strong: 0.18, highlight: 0.26 },
    accent: "#f97316",
    label: "#94a3b8",
    labelOpacity: { faint: 0.35, base: 0.42, strong: 0.5, highlight: 0.62 },
  },
  light: {
    grid: "#6f94c4",
    gridOpacity: { faint: 0.08, base: 0.15, strong: 0.22, highlight: 0.3 },
    accent: "#ea580c",
    label: "#33609a",
    labelOpacity: { faint: 0.4, base: 0.5, strong: 0.6, highlight: 0.7 },
  },
} as const;

export const THEME_TRANSITION = "color 0.45s ease, opacity 0.45s ease";

function readTheme(): BackgroundTheme {
  if (typeof window === "undefined") return "dark";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useBackgroundTheme(): BackgroundTheme {
  const [theme, setTheme] = useState<BackgroundTheme>("dark");

  useEffect(() => {
    const update = () => setTheme(readTheme());
    update();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      media.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);

  return theme;
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

/** Fixed, non-interactive layer that sits behind page content inside an isolated `<main>`. */
export const BACKGROUND_LAYER_CLASS = "pointer-events-none fixed inset-0 -z-10 overflow-hidden";

/** Non-interactive layer that spans (and scrolls with) its isolated host. */
export const BACKGROUND_HOST_LAYER_CLASS = "pointer-events-none absolute inset-0 -z-10 overflow-clip";
