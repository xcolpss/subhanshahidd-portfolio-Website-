"use client";

import { useEffect, useRef, useState } from "react";

const FRAMES = [
  "01A • 24 FPS",
  "SUBHAN STUDIO • EST. 2016",
  "02A • VIDEO EDITING",
  "03A • 3D / CGI",
  "04A • VFX / UE5",
  "05A • GRAPHIC & PHOTO",
  "06A • 4K MASTER",
  "07A • KODAK 5219",
];

export default function FilmStripDivider({
  compact = false,
}: {
  compact?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative w-full overflow-hidden border-y-2 border-charcoal bg-charcoal py-1.5 select-none"
    >
      {/* Top 35mm Sprocket Perforations */}
      <div className="film-sprockets h-2 w-full opacity-90" />

      {/* Moving Film Frame Markings */}
      <div className={`${compact ? "my-1" : "my-1.5"} w-full overflow-hidden`}>
        <div
          className="filmstrip-track items-center gap-8"
          data-paused={inView ? "false" : "true"}
          style={{ "--strip-duration": "34s" } as React.CSSProperties}
        >
          {[...FRAMES, ...FRAMES].map((frame, i) => (
            <div key={i} className="flex shrink-0 items-center gap-6">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal">
                {frame}
              </span>
              <span className="h-1.5 w-1.5 rotate-45 bg-electric" />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom 35mm Sprocket Perforations */}
      <div className="film-sprockets h-2 w-full opacity-90" />
    </div>
  );
}
