"use client";

import { useState } from "react";
import { Play, ExternalLink } from "lucide-react";
import type { SiteProfile } from "@/lib/types";
import { youtubeThumbUrl, youtubeWatchUrl } from "@/lib/youtube";
import {
  EditorialSectionHeader,
  YellowViewfinderBrackets,
} from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";
import CinemaViewerModal, { type ViewerItem } from "./CinemaViewerModal";

const ANNOTATIONS = [
  "VIDEO EDITING",
  "3D / CGI",
  "VFX / UNREAL ENGINE",
  "COLOR & MOTION",
];

export default function ShowreelTheater({ profile }: { profile: SiteProfile }) {
  const [viewerOpen, setViewerOpen] = useState(false);
  const ytId = profile.intro_reel_youtube_id || "QLIgdqbA7rc";

  const showreelItem: ViewerItem = {
    id: "featured-showreel",
    title: profile.intro_reel_title || "Featured Showreel 2025",
    category: "Featured Showreel",
    media_type: "video",
    aspect_ratio: "16:9",
    thumbnail_url: youtubeThumbUrl(ytId, "maxresdefault"),
    youtube_id: ytId,
    role: profile.intro_reel_subtitle,
  };

  return (
    <section
      id="showreel"
      className="scroll-mt-20 border-b-2 border-signal bg-charcoal py-10 text-white tech-grid-dark sm:py-18"
    >
      <div className="film-sprockets mb-8 h-3 w-full opacity-50" aria-hidden="true" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <EditorialSectionHeader
          index="02"
          kicker="2025 Master Cut"
          title="FEATURED"
          accentWord="SHOWREEL."
          subtitle={profile.intro_reel_subtitle}
          dark
          rightSlot={
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="bg-signal px-3 py-1.5 font-display text-lg text-charcoal">
                2025
              </span>
              <a
                href={youtubeWatchUrl(ytId)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-white/25 bg-white/5 px-4 py-2 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-signal hover:text-signal"
              >
                Watch on YouTube
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          }
        />

        {/* Service Category Annotations Strip */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-condensed text-xs font-bold uppercase tracking-[0.16em] text-white/70">
          <div className="flex flex-wrap items-center gap-2">
            {ANNOTATIONS.map((tag) => (
              <span
                key={tag}
                className="border border-white/15 bg-charcoal-soft px-2.5 py-0.5 text-white/85"
              >
                {tag}
              </span>
            ))}
          </div>
          <span className="text-signal">16:9 MASTER • CLICK TO SCREEN</span>
        </div>

        {/* Large Cinematic Poster Frame (Loads YouTube ONLY when requested in centered Portal Viewer) */}
        <div className="relative border-2 border-white/20 bg-black p-2 shadow-editorial-lg sm:p-3">
          <YellowViewfinderBrackets className="z-20 m-4" size="h-6 w-6" />

          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              setViewerOpen(true);
            }}
            aria-label={`Play ${profile.intro_reel_title}`}
            className="group relative block aspect-video w-full overflow-hidden bg-black text-left"
          >
            <img
              src={youtubeThumbUrl(ytId, "maxresdefault")}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.currentTarget.src = youtubeThumbUrl(ytId, "hqdefault");
              }}
              alt={profile.intro_reel_title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/20 to-charcoal/15 transition-opacity group-hover:opacity-75" />

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3.5">
              <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-charcoal bg-signal text-charcoal shadow-editorial-lg transition-transform duration-300 group-hover:scale-110 sm:h-24 sm:w-24">
                <Play className="ml-1 h-8 w-8 fill-charcoal sm:h-9 sm:w-9" />
              </span>
              <span className="bg-electric px-4 py-1.5 font-condensed text-xs font-bold uppercase tracking-[0.18em] text-white shadow-hard">
                Play 2025 Showreel
              </span>
            </div>
          </button>
        </div>
      </div>

      <div className="film-sprockets mt-8 h-3 w-full opacity-50" aria-hidden="true" />

      <CinemaViewerModal
        item={viewerOpen ? showreelItem : null}
        items={[showreelItem]}
        onClose={() => setViewerOpen(false)}
        onSelect={() => {}}
      />
    </section>
  );
}
