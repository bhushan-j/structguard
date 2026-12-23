"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";

function textWidth(el: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().width;
}

function fitWidth(el: HTMLElement, targetWidth: number) {
  for (let i = 0; i < 4; i += 1) {
    const width = textWidth(el);
    if (width < 1 || targetWidth < 1) return;
    if (Math.abs(width - targetWidth) < 0.75) return;
    const current = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = `${current * (targetWidth / width)}px`;
  }
}

export default function HeroTitle() {
  const root = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const title = root.current;
    if (!title) return;

    let fitting = false;

    const fit = () => {
      if (fitting) return;
      fitting = true;

      const estimation = title.querySelector<HTMLElement>("[data-fit='estimation']");
      const bim = title.querySelector<HTMLElement>("[data-fit='bim']");
      const project = title.querySelector<HTMLElement>("[data-fit='project']");
      const shovel = title.querySelector<HTMLElement>("[data-fit='shovel']");

      if (estimation && bim && project && shovel) {
        estimation.style.fontSize = "";
        bim.style.fontSize = "";
        shovel.style.fontSize = "";

        if (window.innerWidth >= 1024) {
          const base = getComputedStyle(title).fontSize;
          estimation.style.fontSize = base;
          bim.style.fontSize = base;
          shovel.style.fontSize = base;
          const targetWidth = textWidth(project);
          fitWidth(estimation, targetWidth);
          fitWidth(shovel, targetWidth);
          fitWidth(bim, targetWidth);
        }
      }

      fitting = false;
    };

    fit();
    void document.fonts?.ready.then(fit);
    const observer = new ResizeObserver(fit);
    observer.observe(document.documentElement);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  return (
    <h1 ref={root} className="sg-h1 sg-hero-title">
      <span className="sg-hero-title-line">
        <span className="sg-hero-title-left">
          <Link href="/#estimation" className="sg-hero-title-link sg-reveal-left" data-fit="estimation">
            Estimation
          </Link>
        </span>
        <span className="sg-hero-title-gap" aria-hidden="true" />
        <span className="sg-hero-title-right">
          <Link href="/#bim" className="sg-hero-title-link sg-reveal-right" data-fit="bim">
            BIM
          </Link>
        </span>
      </span>
      <span className="sg-hero-title-line">
        <span className="sg-hero-title-left">
          <Link href="/#project-management" className="sg-hero-title-link sg-reveal-left sg-reveal-delay-2" data-fit="project">
            Project Management
          </Link>
        </span>
        <span className="sg-hero-title-gap" aria-hidden="true" />
        <span className="sg-hero-title-right sg-hero-title-editorial sg-reveal-right sg-reveal-delay-3" data-fit="shovel">
          before the first shovel
        </span>
      </span>
    </h1>
  );
}
