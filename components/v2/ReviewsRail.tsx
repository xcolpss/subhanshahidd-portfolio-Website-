"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight, Pause, Play } from "lucide-react";
import type { ReviewItem } from "@/lib/types";
import { EditorialSectionHeader } from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";
import SwipeRail from "./SwipeRail";

export default function ReviewsRail({ reviews }: { reviews: ReviewItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const manualRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const resumeTimerRef = useRef<number | null>(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [mobilePaused, setMobilePaused] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || mobilePaused || Boolean(expandedId) || reviews.length < 2) return;
    if (typeof window === "undefined") return;
    if (window.innerWidth >= 768) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 22;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const rail = mobileRef.current;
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
  }, [inView, mobilePaused, expandedId, reviews.length]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    };
  }, []);

  if (!reviews.length) return null;

  const isPaused = !inView || hovered || Boolean(expandedId) || manualMode;

  function pauseMobileTemporarily(resumeAfterMs = 5000) {
    setMobilePaused(true);
    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    if (resumeAfterMs > 0) {
      resumeTimerRef.current = window.setTimeout(() => {
        setMobilePaused(false);
      }, resumeAfterMs);
    }
  }

  function nudge(dir: -1 | 1) {
    triggerHaptic(8);
    setManualMode(true);
    window.requestAnimationFrame(() => {
      manualRef.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
    });
  }

  function nudgeMobile(dir: -1 | 1) {
    triggerHaptic(8);
    pauseMobileTemporarily(5500);
    mobileRef.current?.scrollBy({ left: dir * 295, behavior: "smooth" });
  }

  function renderCard(review: ReviewItem, keySuffix: string) {
    const isExpanded = expandedId === review.id;
    const isLong = review.review_text.length > 165;

    return (
      <article
        key={`${review.id}-${keySuffix}`}
        className="focus-card flex w-[82vw] max-w-[300px] shrink-0 flex-col justify-between border-2 border-charcoal bg-white p-4 sm:w-[345px] sm:max-w-none sm:p-5"
      >
        <div>
          <div className="mb-3 flex items-center justify-between font-mono text-xs">
            <span className="font-semibold text-charcoal">
              <span className="text-signal drop-shadow-[0_1px_0_#111820]">
                {"★".repeat(Math.round(review.rating))}
              </span>{" "}
              {review.rating.toFixed(1)}
            </span>
            <span className="bg-electric/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-electric">
              {review.source}
            </span>
          </div>

          {review.project_title && (
            <h3 className="mb-2 font-display text-base font-extrabold italic uppercase leading-snug text-charcoal">
              {review.project_title}
            </h3>
          )}

          <blockquote
            className={`text-sm leading-relaxed text-ink-muted ${
              !isExpanded && isLong ? "line-clamp-4" : ""
            }`}
          >
            &ldquo;{review.review_text}&rdquo;
          </blockquote>

          {isLong && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(6);
                setExpandedId(isExpanded ? null : review.id);
              }}
              className="mt-2 font-mono text-xs font-semibold text-electric hover:underline"
            >
              {isExpanded ? "Show less" : "Read full review"}
            </button>
          )}
        </div>

        <div className="mt-4 border-t border-charcoal/15 pt-3">
          <div className="font-condensed text-sm font-bold uppercase tracking-wide text-charcoal">
            {review.client_name}
          </div>
          <div className="font-mono text-[11px] text-ink-muted">
            {review.client_role || review.source}
            {review.date_range ? ` • ${review.date_range}` : ""}
          </div>
        </div>
      </article>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="reviews"
      className="scroll-mt-20 border-b-2 border-charcoal bg-offwhite-alt/65 py-9 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <EditorialSectionHeader
          index="06"
          kicker={`Verified Client Reviews • ${reviews.length} Total`}
          title="WHAT CLIENTS"
          accentWord="SAY."
          subtitle="Hover to focus & pause on desktop, or swipe naturally on mobile. Tap any card to read the full review."
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setManualMode((m) => !m);
                }}
                aria-label={manualMode ? "Resume auto-scroll" : "Pause auto-scroll"}
                className="hidden items-center gap-1.5 border border-charcoal/30 bg-white px-3 py-2 font-mono text-xs text-charcoal hover:border-electric hover:text-electric md:inline-flex"
              >
                {manualMode ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {manualMode ? "Auto" : "Pause"}
              </button>
              <button
                type="button"
                onClick={() => nudge(-1)}
                aria-label="Previous reviews"
                className="hidden border border-charcoal/30 bg-white p-2 text-charcoal hover:border-electric hover:text-electric md:inline-flex"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => nudge(1)}
                aria-label="Next reviews"
                className="hidden border border-charcoal/30 bg-white p-2 text-charcoal hover:border-electric hover:text-electric md:inline-flex"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <Link
                href="/reviews"
                className="inline-flex items-center gap-1.5 border-2 border-charcoal bg-charcoal px-3.5 py-2 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-signal transition-colors hover:bg-electric hover:text-white"
              >
                All {reviews.length}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          }
        />
      </div>

      {/* MOBILE (< md): Native Momentum Touch-Swipe Track + Visible Controls */}
      <div className="md:hidden px-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
            Swipe ← → • {reviews.length} Verified Reviews
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(6);
                if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
                setMobilePaused((p) => !p);
              }}
              aria-label={mobilePaused ? "Resume auto-scroll" : "Pause auto-scroll"}
              className="inline-flex h-8 items-center justify-center border border-charcoal/30 bg-white px-2 text-charcoal active:border-electric active:text-electric"
            >
              {mobilePaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>
            <button
              type="button"
              onClick={() => nudgeMobile(-1)}
              aria-label="Previous review"
              className="flex h-8 w-8 items-center justify-center border border-charcoal/30 bg-white text-charcoal active:border-electric active:text-electric"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => nudgeMobile(1)}
              aria-label="Next review"
              className="flex h-8 w-8 items-center justify-center border border-charcoal/30 bg-white text-charcoal active:border-electric active:text-electric"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <SwipeRail
          ref={mobileRef}
          onTouchStart={() => pauseMobileTemporarily(0)}
          onTouchMove={() => pauseMobileTemporarily(0)}
          onTouchEnd={() => pauseMobileTemporarily(5000)}
          onPointerDown={() => pauseMobileTemporarily(5500)}
          className="flex gap-3 pb-2"
        >
          {reviews.map((r) => (
            <div key={r.id} className="shrink-0">
              {renderCard(r, "mob")}
            </div>
          ))}
        </SwipeRail>
      </div>

      {/* DESKTOP (md+): Auto-Scrolling Focus Track OR Manual Scroll */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="hidden w-full overflow-hidden py-3 md:block"
      >
        {!manualMode ? (
          <div
            className="reviews-marquee-track focus-track gap-5 px-4"
            data-paused={isPaused ? "true" : "false"}
          >
            {reviews.map((r) => renderCard(r, "a"))}
            {reviews.map((r) => renderCard(r, "b"))}
          </div>
        ) : (
          <div
            ref={manualRef}
            className="focus-track swipe-rail mx-auto flex max-w-7xl gap-5 overflow-x-auto px-4 pb-3 no-scrollbar snap-x sm:px-6"
          >
            {reviews.map((r) => (
              <div key={r.id} className="snap-start">
                {renderCard(r, "m")}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
