"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { ChannelItem } from "@/lib/types";
import { EditorialSectionHeader } from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";
import SwipeRail from "./SwipeRail";

function ChannelAvatar({ channel }: { channel: ChannelItem }) {
  const [failed, setFailed] = useState(false);
  const initials = channel.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (channel.avatar_url && !failed) {
    return (
      <img
        src={channel.avatar_url}
        alt={channel.name}
        loading="lazy"
        draggable={false}
        onError={() => setFailed(true)}
        className="h-full w-full select-none object-cover transition-transform duration-300 group-hover:scale-110"
      />
    );
  }
  return (
    <span className="font-display text-sm font-extrabold italic text-electric">
      {initials}
    </span>
  );
}

export default function CollaboratorsSection({
  channels,
}: {
  channels: ChannelItem[];
}) {
  const mobileRailRef = useRef<HTMLDivElement>(null);

  if (!channels.length) return null;

  function nudge(dir: -1 | 1) {
    triggerHaptic(6);
    mobileRailRef.current?.scrollBy({ left: dir * 248, behavior: "smooth" });
  }

  return (
    <section
      id="collaborators"
      className="scroll-mt-20 border-b-2 border-charcoal bg-offwhite py-9 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <EditorialSectionHeader
          index="07"
          kicker="Creative Network"
          title="CLIENTS &"
          accentWord="COLLABORATORS."
          subtitle="Channels, creators, and brands I've partnered with across YouTube and Instagram."
        />

        {/* Compact Network Strip: Horizontal Touch-Swipe + Controls on Mobile/Tablet, 4-Col Focus Grid on Desktop */}
        <div className="relative border-2 border-charcoal bg-white p-3.5 tech-grid shadow-hard sm:p-5">
          {/* Mobile/Tablet Swipe Bar */}
          <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
              Swipe ← → • All {channels.length} Collaborators
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => nudge(-1)}
                aria-label="Previous collaborator"
                className="flex h-8 w-8 items-center justify-center border border-charcoal/30 bg-white text-charcoal active:border-electric active:text-electric"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => nudge(1)}
                aria-label="Next collaborator"
                className="flex h-8 w-8 items-center justify-center border border-charcoal/30 bg-white text-charcoal active:border-electric active:text-electric"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <SwipeRail
            ref={mobileRailRef}
            className="focus-track flex gap-3 pb-1 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0"
          >
            {channels.map((ch) => {
              const isYouTube = ch.platform.toLowerCase() === "youtube";
              return (
                <a
                  key={ch.id}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  draggable={false}
                  className="focus-card group flex w-[72vw] max-w-[245px] shrink-0 select-none items-center gap-3 border-2 border-charcoal/20 bg-white px-3.5 py-3 transition-all duration-200 hover:border-charcoal active:scale-[0.98] lg:w-auto lg:max-w-none"
                >
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden border-2 border-charcoal bg-offwhite">
                    <ChannelAvatar channel={ch} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <h3 className="truncate font-display text-sm font-extrabold italic uppercase text-charcoal transition-colors group-hover:text-electric">
                        {ch.name}
                      </h3>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-electric" />
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[11px] text-ink-muted">
                        {ch.handle}
                      </span>
                      <span
                        className={`shrink-0 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                          isYouTube
                            ? "bg-[#FF0000]/10 text-[#CC0000]"
                            : "bg-electric/10 text-electric"
                        }`}
                      >
                        {ch.platform}
                      </span>
                    </div>
                  </div>
                </a>
              );
            })}
          </SwipeRail>
        </div>
      </div>
    </section>
  );
}
