"use client";

import { useActiveSection } from "@/lib/useActiveSection";

const SECTION_META: Record<
  string,
  { focal: string; label: string; shortLabel: string; progress: number }
> = {
  hero: { focal: "24mm", label: "HERO", shortLabel: "HERO", progress: 0 },
  showreel: { focal: "35mm", label: "SHOWREEL", shortLabel: "REEL", progress: 12 },
  services: { focal: "35mm", label: "WHAT I CREATE", shortLabel: "CREATE", progress: 24 },
  work: { focal: "50mm", label: "SELECTED WORK", shortLabel: "WORK", progress: 38 },
  "video-testimonials": {
    focal: "50mm",
    label: "TESTIMONIALS",
    shortLabel: "VIDEOS",
    progress: 50,
  },
  reviews: { focal: "85mm", label: "REVIEWS", shortLabel: "REVIEWS", progress: 58 },
  collaborators: { focal: "85mm", label: "CLIENTS", shortLabel: "CLIENTS", progress: 67 },
  partnerships: {
    focal: "85mm",
    label: "PARTNERSHIPS",
    shortLabel: "PARTNER",
    progress: 76,
  },
  about: { focal: "85mm", label: "ABOUT SUBHAN", shortLabel: "ABOUT", progress: 82 },
  toolkit: { focal: "85mm", label: "PROCESS & TOOLS", shortLabel: "TOOLKIT", progress: 88 },
  faq: { focal: "85mm", label: "FAQ", shortLabel: "FAQ", progress: 94 },
  contact: { focal: "85mm", label: "START PROJECT", shortLabel: "CONTACT", progress: 100 },
};

const TRACKED_IDS = Object.keys(SECTION_META);

export default function CameraFocusHud() {
  const activeId = useActiveSection(TRACKED_IDS, "hero");
  const current = SECTION_META[activeId] || SECTION_META.hero;

  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 z-40 flex flex-col gap-1 border-2 border-signal bg-charcoal/95 px-2.5 py-1.5 text-white shadow-[0_10px_24px_rgba(17,24,32,0.5)] backdrop-blur-sm transition-all duration-300 lg:bottom-5 lg:right-5 lg:gap-1.5 lg:px-3.5 lg:py-2.5"
    >
      <div className="flex items-center justify-between gap-2.5 font-mono text-[10px] lg:gap-4 lg:text-[11px]">
        <span className="flex items-center gap-1.5 font-bold text-signal">
          <span className="h-2 w-2 rounded-full bg-electric" />
          {current.focal}
        </span>
        <span
          key={activeId}
          className="animate-panel-enter font-semibold tracking-wider text-white"
        >
          <span className="lg:hidden">{current.shortLabel}</span>
          <span className="hidden lg:inline">{current.label}</span>
        </span>
      </div>

      {/* Compact mobile progress strip */}
      <div className="relative h-1 w-24 overflow-hidden bg-white/15 lg:hidden">
        <span
          style={{ width: `${Math.max(12, current.progress)}%` }}
          className="block h-full bg-signal transition-all duration-300 ease-out"
        />
      </div>

      {/* Desktop Lens Focus-Scale Indicator */}
      <div className="relative hidden h-2.5 w-44 overflow-hidden border-t border-white/20 pt-1 lg:block">
        <div className="flex justify-between font-mono text-[8px] font-semibold text-white/55">
          <span>24</span>
          <span>35</span>
          <span>50</span>
          <span>85</span>
        </div>
        <span
          style={{ transform: `translateX(${current.progress * 1.62}px)` }}
          className="absolute left-0 top-0 h-1.5 w-3.5 bg-signal transition-transform duration-300 ease-out"
        />
      </div>
    </aside>
  );
}
