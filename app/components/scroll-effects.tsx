"use client";

import { useEffect } from "react";

export function ScrollEffects() {
  useEffect(() => {
    const header = document.querySelector("header");
    const root = document.documentElement;
    const size = header && new ResizeObserver(() => {
      root.style.setProperty("--announcement-height", `${header.offsetHeight}px`);
    });
    if (header && size) size.observe(header);

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const item = entry.target;
        if (item.matches(".reservation-link")) {
          item.classList.toggle("izi-cta-anim", entry.isIntersecting);
        } else if (entry.isIntersecting) {
          if (motion.matches) item.classList.add("is-entering");
          observer.unobserve(item);
        }
      }
    });
    document.querySelectorAll(".reservation-link, [data-reveal]").forEach(item => observer.observe(item));
    return () => {
      observer.disconnect();
      size?.disconnect();
      root.style.removeProperty("--announcement-height");
      document.querySelectorAll(".izi-cta-anim").forEach(item => item.classList.remove("izi-cta-anim"));
    };
  }, []);
  return null;
}
