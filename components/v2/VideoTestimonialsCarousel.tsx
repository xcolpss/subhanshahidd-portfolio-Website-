"use client";

import { useState } from "react";
import Link from "next/link";
import { Play, ArrowRight } from "lucide-react";
import type { VideoTestimonialItem } from "@/lib/types";
import { resolveDisplayImageUrl } from "@/lib/media-url";
import { youtubeThumbUrl } from "@/lib/youtube";
import { EditorialSectionHeader } from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";
import AutoFilmstrip from "./AutoFilmstrip";
import CinemaViewerModal, { type ViewerItem } from "./CinemaViewerModal";

export default function VideoTestimonialsCarousel({
  videoTestimonials,
  showAllLink = true,
}: {
  videoTestimonials: VideoTestimonialItem[];
  showAllLink?: boolean;
}) {
  const [activeViewer, setActiveViewer] = useState<ViewerItem | null>(null);

  if (!videoTestimonials.length) return null;

  const viewerItems: ViewerItem[] = videoTestimonials.map((vt) => ({
    id: vt.id,
    title: `${vt.client_name} — Video Testimonial`,
    category: "Video Testimonial",
    media_type: "video",
    aspect_ratio: vt.aspect_ratio || "9:16",
    thumbnail_url:
      resolveDisplayImageUrl(vt.thumbnail_url) ||
      youtubeThumbUrl(vt.youtube_id, "hqdefault"),
    youtube_id: vt.youtube_id,
    role: vt.client_role || null,
    client_name: vt.company || null,
  }));

  function renderCard(vt: VideoTestimonialItem) {
    const thumb =
      resolveDisplayImageUrl(vt.thumbnail_url) ||
      youtubeThumbUrl(vt.youtube_id, "hqdefault");
    const matchedViewer = viewerItems.find((x) => x.id === vt.id) || viewerItems[0];

    return (
      <article className="group h-full border border-ink bg-paper-card shadow-editorial transition-transform duration-300 hover:-translate-y-1">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(10);
            setActiveViewer(matchedViewer);
          }}
          aria-label={`Watch video testimonial from ${vt.client_name}`}
          className="relative block aspect-[9/14] w-full overflow-hidden bg-darkroom text-left sm:aspect-[9/15]"
        >
          <img
            src={thumb}
            alt={vt.client_name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-darkroom/92 via-darkroom/20 to-transparent" />

          <span className="absolute left-3 top-3 border border-paper/25 bg-darkroom/85 px-2 py-0.5 font-mono text-[10px] font-medium text-paper">
            9:16 CLIENT TAKE
          </span>

          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-charcoal bg-signal text-charcoal shadow-editorial-lg transition-transform duration-300 group-hover:scale-110">
              <Play className="ml-0.5 h-5 w-5 fill-charcoal" />
            </span>
          </div>

          <div className="absolute inset-x-4 bottom-4">
            <div className="font-display text-lg font-bold text-paper">
              {vt.client_name}
            </div>
            {vt.client_role && (
              <div className="font-mono text-xs text-coral">{vt.client_role}</div>
            )}
            {vt.company && (
              <div className="mt-0.5 font-mono text-[11px] text-paper/75">
                {vt.company}
              </div>
            )}
          </div>
        </button>
      </article>
    );
  }

  return (
    <section
      id="video-testimonials"
      className="scroll-mt-20 border-b border-rule-strong bg-paper py-10 sm:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <EditorialSectionHeader
          index="06"
          kicker="On-Camera Client Proof"
          title="VIDEO"
          accentWord="TESTIMONIALS."
          subtitle="Real collaborators speaking directly on camera. Click any card to watch in the screening theater."
          rightSlot={
            showAllLink && (
              <Link
                href="/video-testimonials"
                className="inline-flex items-center gap-1.5 border border-ink bg-paper-card px-4 py-2 font-mono text-xs font-semibold text-ink hover:border-cobalt hover:text-cobalt"
              >
                All Videos ({videoTestimonials.length})
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )
          }
        />

        {/* Desktop: 3 cards visible simultaneously in smooth auto-scrolling rail | Mobile: swipe-friendly */}
        <AutoFilmstrip
          items={videoTestimonials}
          durationSec={36}
          label="Client Video Proof • 3-Card Screening Rail • Hover to pause or drag"
          itemClassName="w-[70vw] max-w-[255px] sm:w-[270px] sm:max-w-none lg:w-[375px]"
          renderItem={renderCard}
        />
      </div>

      <CinemaViewerModal
        item={activeViewer}
        items={viewerItems}
        onClose={() => setActiveViewer(null)}
        onSelect={(next) => setActiveViewer(next)}
      />
    </section>
  );
}
