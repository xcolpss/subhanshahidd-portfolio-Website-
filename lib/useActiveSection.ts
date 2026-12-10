"use client";

import { useEffect, useState } from "react";

/**
 * Reliable, scroll-position-based active section tracker.
 * Works identically scrolling up or down, across tall & short sections,
 * accounts for the fixed 68px navbar, and handles bottom-of-page cleanly.
 */
export function useActiveSection(sectionIds: readonly string[], fallback = "hero"): string {
  const [activeId, setActiveId] = useState<string>(fallback);

  useEffect(() => {
    let rafId = 0;

    const computeActive = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const viewportH = window.innerHeight;
      const docH = document.documentElement.scrollHeight;

      // If near the very top, always highlight first section (hero)
      if (scrollY < 80) {
        setActiveId(sectionIds[0] || fallback);
        return;
      }

      // If near the very bottom, highlight last present section (contact)
      if (scrollY + viewportH >= docH - 60) {
        for (let i = sectionIds.length - 1; i >= 0; i--) {
          if (document.getElementById(sectionIds[i])) {
            setActiveId(sectionIds[i]);
            return;
          }
        }
      }

      // Probe line: ~30% down from viewport top (below 68px fixed navbar)
      const probeY = Math.max(110, viewportH * 0.3);
      let matched = sectionIds[0] || fallback;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          matched = id;
        }
      }

      setActiveId(matched);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(computeActive);
    };

    computeActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("hashchange", computeActive);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", computeActive);
    };
  }, [sectionIds, fallback]);

  return activeId;
}
