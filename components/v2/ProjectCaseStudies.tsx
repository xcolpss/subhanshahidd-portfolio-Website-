"use client";

import { useState } from "react";
import { Play, Maximize2, ArrowUpRight } from "lucide-react";
import type { ProjectItem } from "@/lib/types";
import { resolveDisplayImageUrl } from "@/lib/media-url";
import { youtubeThumbUrl } from "@/lib/youtube";
import { EditorialSectionHeader } from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";
import CinemaViewerModal, { type ViewerItem } from "./CinemaViewerModal";

export default function ProjectCaseStudies({
  projects,
}: {
  projects: ProjectItem[];
}) {
  const [viewerItem, setViewerItem] = useState<ViewerItem | null>(null);

  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const cases = featured.length > 0 ? featured : projects.slice(0, 4);

  if (!cases.length) return null;

  return (
    <section
      id="case-studies"
      className="scroll-mt-16 border-b-2 border-charcoal bg-offwhite py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <EditorialSectionHeader
          index="05"
          kicker="Compact Highlights"
          title="PROJECT"
          accentWord="CASE STUDIES."
          subtitle="Featured commercial, 3D, and VFX cuts with verified roles and formats."
        />

        {/* Compact 4-Column Editorial Strip on Desktop, Swipeable Rail on Mobile */}
        <div className="flex gap-4 overflow-x-auto pb-3 no-scrollbar snap-x snap-mandatory lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
          {cases.map((item, idx) => {
            const isVideo = item.media_type === "video" && Boolean(item.youtube_id);
            const thumb =
              resolveDisplayImageUrl(item.thumbnail_url) ||
              (item.youtube_id
                ? youtubeThumbUrl(item.youtube_id, "hqdefault")
                : "/photos/p01.jpg");

            return (
              <article
                key={item.id}
                className="group flex w-[270px] shrink-0 snap-start flex-col border-2 border-charcoal bg-white shadow-hard transition-transform duration-200 hover:-translate-y-1 lg:w-auto"
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    setViewerItem(item);
                  }}
                  className="relative aspect-video w-full overflow-hidden bg-charcoal text-left"
                >
                  <img
                    src={thumb}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />
                  <span className="absolute left-2.5 top-2.5 bg-signal px-2 py-0.5 font-mono text-[10px] font-semibold text-charcoal">
                    CASE 0{idx + 1}
                  </span>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-charcoal bg-signal text-charcoal">
                      {isVideo ? (
                        <Play className="ml-0.5 h-4 w-4 fill-charcoal" />
                      ) : (
                        <Maximize2 className="h-4 w-4" />
                      )}
                    </span>
                  </div>
                </button>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-electric">
                      {item.category}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-extrabold italic uppercase leading-tight text-charcoal group-hover:text-electric">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-ink-muted line-clamp-2">
                      {item.description ||
                        [item.role, item.client_name, `${item.aspect_ratio} Master`]
                          .filter(Boolean)
                          .join(" • ")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setViewerItem(item);
                    }}
                    className="mt-4 inline-flex items-center justify-between border-t border-charcoal/15 pt-3 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-charcoal transition-colors hover:text-electric"
                  >
                    <span>View Project</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <CinemaViewerModal
        item={viewerItem}
        items={cases}
        onClose={() => setViewerItem(null)}
        onSelect={(next) => setViewerItem(next)}
      />
    </section>
  );
}
