"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import SwipeRail from "./SwipeRail";

interface AutoFilmstripProps<T extends { id: string }> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  itemClassName: string;
  durationSec?: number;
  label?: string;
}

export default function AutoFilmstrip<T extends { id: string }>({
  items,
  renderItem,
  itemClassName,
  durationSec = 46,
  label = "Hover any item to focus & pause • Drag or swipe to browse",
}: AutoFilmstripProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const manualScrollRef = useRef<HTMLDivElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const resumeTimerRef = useRef<number | null>(null);

  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [mobilePaused, setMobilePaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, scrollLeft: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Gentle mobile auto-glide that pauses immediately on touch and resumes from current position
  useEffect(() => {
    if (!inView || mobilePaused || items.length < 2) return;
    if (typeof window === "undefined") return;
    if (window.innerWidth >= 768) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 26;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const rail = mobileScrollRef.current;
      if (rail) {
        const maxScroll = rail.scrollWidth - rail.clientWidth;
        if (maxScroll > 10) {
          if (rail.scrollLeft >= maxScroll - 2) {
            rail.scrollLeft = 0;
          } else {
            rail.scrollLeft += speedPxPerSec * dt;
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, mobilePaused, items.length]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    };
  }, []);

  if (!items.length) return null;

  const isPaused = !inView || hovered || manualMode;

  function pauseMobileTemporarily(resumeAfterMs = 4500) {
    setMobilePaused(true);
    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    if (resumeAfterMs > 0) {
      resumeTimerRef.current = window.setTimeout(() => {
        setMobilePaused(false);
      }, resumeAfterMs);
    }
  }

  function nudgeDesktop(dir: -1 | 1) {
    triggerHaptic(8);
    setManualMode(true);
    window.requestAnimationFrame(() => {
      manualScrollRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
    });
  }

  function nudgeMobile(dir: -1 | 1) {
    triggerHaptic(8);
    pauseMobileTemporarily(5000);
    mobileScrollRef.current?.scrollBy({ left: dir * 260, behavior: "smooth" });
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!manualMode) {
      setManualMode(true);
      return;
    }
    const el = manualScrollRef.current;
    if (!el) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, scrollLeft: el.scrollLeft };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || !manualScrollRef.current) return;
    const dx = e.clientX - dragStart.current.x;
    manualScrollRef.current.scrollLeft = dragStart.current.scrollLeft - dx;
  }

  return (
    <div ref={containerRef} className="w-full overflow-x-clip">
      {/* Controls Bar (Visible on BOTH Mobile and Desktop) */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="truncate font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
          <span className="md:hidden">Swipe ← → • {items.length} items</span>
          <span className="hidden md:inline">{label}</span>
        </span>

        {/* Mobile Controls (< md) */}
        <div className="flex shrink-0 items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(6);
              if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
              setMobilePaused((p) => !p);
            }}
            aria-label={mobilePaused ? "Resume auto-scroll" : "Pause auto-scroll"}
            className="inline-flex h-8 items-center gap-1 border border-rule-strong bg-white px-2 font-mono text-[10px] font-semibold text-charcoal active:border-electric active:text-electric"
          >
            {mobilePaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          </button>
          <button
            type="button"
            onClick={() => nudgeMobile(-1)}
            aria-label="Scroll left"
            className="flex h-8 w-8 items-center justify-center border border-rule-strong bg-white text-charcoal active:border-electric active:text-electric"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => nudgeMobile(1)}
            aria-label="Scroll right"
            className="flex h-8 w-8 items-center justify-center border border-rule-strong bg-white text-charcoal active:border-electric active:text-electric"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop Controls (md+) */}
        <div className="hidden shrink-0 items-center gap-1.5 md:flex">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              setManualMode((m) => !m);
            }}
            aria-label={manualMode ? "Resume auto-scroll" : "Pause auto-scroll"}
            className="inline-flex items-center gap-1 border border-rule-strong bg-white px-2.5 py-1.5 font-mono text-[11px] text-charcoal transition-colors hover:border-electric hover:text-electric"
          >
            {manualMode ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            {manualMode ? "Auto" : "Pause"}
          </button>
          <button
            type="button"
            onClick={() => nudgeDesktop(-1)}
            aria-label="Scroll left"
            className="border border-rule-strong bg-white p-1.5 text-charcoal transition-colors hover:border-electric hover:text-electric"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => nudgeDesktop(1)}
            aria-label="Scroll right"
            className="border border-rule-strong bg-white p-1.5 text-charcoal transition-colors hover:border-electric hover:text-electric"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* MOBILE (< md): Pure Native Momentum Touch-Swipe + Mouse Drag (No visible scrollbar or slider bar) */}
      <div className="min-w-0 w-full md:hidden">
        <SwipeRail
          ref={mobileScrollRef}
          onTouchStart={() => pauseMobileTemporarily(0)}
          onTouchMove={() => pauseMobileTemporarily(0)}
          onTouchEnd={() => pauseMobileTemporarily(4500)}
          onPointerDown={() => pauseMobileTemporarily(5000)}
          className="flex gap-3 pb-2"
        >
          {items.map((item) => (
            <div key={item.id} className={`shrink-0 ${itemClassName}`}>
              {renderItem(item)}
            </div>
          ))}
        </SwipeRail>
      </div>

      {/* DESKTOP (md+): Auto-Scrolling Track with Interactive Focus System + Manual Drag */}
      <div
        className="hidden md:block"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setIsDragging(false);
        }}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        {!manualMode && items.length >= 3 ? (
          <div className="w-full overflow-hidden py-3">
            <div
              className="filmstrip-track focus-track gap-4"
              data-paused={isPaused ? "true" : "false"}
              style={
                { "--strip-duration": `${durationSec}s` } as React.CSSProperties
              }
            >
              {items.map((item) => (
                <div
                  key={`${item.id}-a`}
                  className={`focus-card shrink-0 ${itemClassName}`}
                >
                  {renderItem(item)}
                </div>
              ))}
              {items.map((item) => (
                <div
                  key={`${item.id}-b`}
                  className={`focus-card shrink-0 ${itemClassName}`}
                >
                  {renderItem(item)}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div
            ref={manualScrollRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setIsDragging(false)}
            className={`focus-track swipe-rail flex gap-4 overflow-x-auto py-3 no-scrollbar snap-x ${
              isDragging ? "cursor-grabbing select-none" : "cursor-grab"
            }`}
          >
            {items.map((item) => (
              <div
                key={item.id}
                className={`focus-card shrink-0 snap-start ${itemClassName}`}
              >
                {renderItem(item)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
