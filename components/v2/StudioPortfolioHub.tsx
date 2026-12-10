"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Play, Maximize2, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { CategoryItem, ProjectItem, ServiceItem } from "@/lib/types";
import { resolveDisplayImageUrl } from "@/lib/media-url";
import { youtubeThumbUrl } from "@/lib/youtube";
import { EditorialSectionHeader } from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";
import CinemaViewerModal, { type ViewerItem } from "./CinemaViewerModal";
import AutoFilmstrip from "./AutoFilmstrip";
import SwipeRail from "./SwipeRail";

interface StudioPortfolioHubProps {
  categories: CategoryItem[];
  projects: ProjectItem[];
  services: ServiceItem[];
  isFullArchive?: boolean;
}

interface CommercialMeta {
  priorityLabel: string;
  headline: string;
  commercialSummary: string;
  formats: string[];
  inquiryType: string;
}

function getCommercialServiceMeta(svc: ServiceItem): CommercialMeta {
  const key = `${svc.category_slug} ${svc.title}`.toLowerCase();
  if (key.includes("video")) {
    return {
      priorityLabel: "PRIMARY OFFERING // LONG-FORM & RECURRING SUPPORT",
      headline: "Long-Form Video Editing & Ongoing Channel Production",
      commercialSummary:
        "Consistent, retention-focused editing for YouTube creators, documentary & storytelling channels, podcasts, interviews, and educational series—with efficient short-form repurposing and faceless formats available when scoped properly.",
      formats: [
        "YouTube Long-Form",
        "Documentary & Storytelling",
        "Podcasts & Interviews",
        "Talking-Head & Educational",
        "Scoped Short-Form / Reels",
      ],
      inquiryType: "Long-form video editing",
    };
  }
  if (key.includes("3d") || key.includes("cgi")) {
    return {
      priorityLabel: "SPECIALIZED CAPABILITY // 3D & WORLD-BUILDING",
      headline: "3D / CGI Visuals & Custom Environments",
      commercialSummary:
        "Bespoke 3D environments, product visuals, Blender renders, and CGI sequences that elevate documentary narratives, commercial campaigns, and branded storytelling.",
      formats: [
        "3D Environments",
        "CGI Storytelling",
        "Blender & Cinema Rendering",
        "Product & Brand Visuals",
      ],
      inquiryType: "CGI / 3D",
    };
  }
  if (key.includes("vfx") || key.includes("unreal")) {
    return {
      priorityLabel: "SPECIALIZED CAPABILITY // VFX & REAL-TIME ENGINE",
      headline: "VFX, Unreal Engine Environments & Cinematic Production",
      commercialSummary:
        "Unreal Engine 5 real-time worlds, visual effects compositing, and film-grade post-production for production companies, studios, and ambitious visual stories.",
      formats: [
        "Unreal Engine 5 Worlds",
        "VFX Compositing",
        "Film & Cinematic Post",
        "Set Extension & Lighting",
      ],
      inquiryType: "VFX / Unreal Engine",
    };
  }
  return {
    priorityLabel: "CHANNEL & BRAND SUPPORT // DESIGN & THUMBNAILS",
    headline: "Graphic Design, Photoshop & YouTube Thumbnails",
    commercialSummary:
      "High-clarity YouTube thumbnails, editorial Photoshop retouching, campaign key art, and recurring visual assets designed to keep your channel and brand cohesive.",
    formats: [
      "YouTube Thumbnails",
      "Photoshop Retouching",
      "Channel & Brand Graphics",
      "Key Art & Posters",
    ],
    inquiryType: "Graphic design / photo editing",
  };
}

export default function StudioPortfolioHub({
  categories,
  projects,
  services,
  isFullArchive = false,
}: StudioPortfolioHubProps) {
  const defaultCat = categories[0]?.name || "Video Editing";
  const [activeCategory, setActiveCategory] = useState<string>(
    isFullArchive ? "all" : defaultCat
  );
  const [viewerItem, setViewerItem] = useState<ViewerItem | null>(null);
  const [viewerList, setViewerList] = useState<ProjectItem[]>([]);
  const spotlightScrollRef = useRef<HTMLDivElement>(null);
  const portraitGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      const tab = new URLSearchParams(window.location.search).get("tab")?.toLowerCase();
      const hash = window.location.hash.replace("#", "").toLowerCase();
      const target = hash.startsWith("cat-") ? hash.replace("cat-", "") : tab;
      if (!target) return;
      if (target === "all") {
        setActiveCategory("all");
        return;
      }
      const match = categories.find(
        (c) =>
          c.slug.toLowerCase() === target ||
          c.name.toLowerCase() === target ||
          c.slug.toLowerCase().includes(target)
      );
      if (match) setActiveCategory(match.name);
    };
    syncFromUrl();
    window.addEventListener("hashchange", syncFromUrl);
    return () => window.removeEventListener("hashchange", syncFromUrl);
  }, [categories]);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.name === activeCategory) || null,
    [categories, activeCategory]
  );

  const activeService = useMemo(() => {
    if (!activeCategoryObj) return services[0] || null;
    return (
      services.find(
        (s) =>
          s.category_slug.toLowerCase() === activeCategoryObj.slug.toLowerCase() ||
          s.title.toLowerCase() === activeCategoryObj.name.toLowerCase()
      ) ||
      services[0] ||
      null
    );
  }, [services, activeCategoryObj]);

  const categoryProjects = useMemo(() => {
    if (activeCategory === "all") return projects;
    return projects.filter(
      (p) => p.category.toLowerCase() === activeCategory.toLowerCase()
    );
  }, [activeCategory, projects]);

  // Featured case-study spotlight projects for the selected discipline (prioritizing real described/featured projects)
  const disciplineSpotlights = useMemo(() => {
    const withDesc = categoryProjects.filter((p) => Boolean(p.description));
    const featured = categoryProjects.filter((p) => p.featured && !p.description);
    const others = categoryProjects.filter((p) => !p.featured && !p.description);
    return [...withDesc, ...featured, ...others].slice(0, 3);
  }, [categoryProjects]);

  function openViewer(item: ProjectItem, list: ProjectItem[]) {
    triggerHaptic(10);
    setViewerList(list);
    setViewerItem(item);
  }

  function selectByService(svc: ServiceItem) {
    triggerHaptic(8);
    const matched = categories.find(
      (c) =>
        c.slug.toLowerCase() === svc.category_slug.toLowerCase() ||
        c.name.toLowerCase() === svc.title.toLowerCase()
    );
    if (matched) setActiveCategory(matched.name);
  }

  function viewAllForService(svc: ServiceItem) {
    triggerHaptic(10);
    selectByService(svc);
    const workEl = document.getElementById("work");
    if (workEl) {
      workEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function inquireForService(inquiryType: string) {
    triggerHaptic(10);
    window.dispatchEvent(
      new CustomEvent("studio:select-inquiry", {
        detail: { projectType: inquiryType },
      })
    );
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function nudgeSpotlights(dir: -1 | 1) {
    triggerHaptic(6);
    spotlightScrollRef.current?.scrollBy({ left: dir * 296, behavior: "smooth" });
  }

  function renderProjectCard(item: ProjectItem, list: ProjectItem[]) {
    const isVideo = item.media_type === "video" && Boolean(item.youtube_id);
    const aspectClass =
      item.aspect_ratio === "9:16"
        ? "aspect-[9/16]"
        : item.aspect_ratio === "4:5"
        ? "aspect-[4/5]"
        : item.aspect_ratio === "1:1"
        ? "aspect-square"
        : "aspect-video";
    const thumb =
      resolveDisplayImageUrl(item.thumbnail_url) ||
      (item.youtube_id ? youtubeThumbUrl(item.youtube_id, "hqdefault") : "/photos/p01.jpg");

    return (
      <article
        key={item.id}
        className="group flex h-full flex-col border-2 border-charcoal bg-white transition-colors duration-200 hover:border-electric"
      >
        <button
          type="button"
          onClick={() => openViewer(item, list)}
          className={`relative w-full overflow-hidden bg-charcoal text-left cursor-pointer ${aspectClass}`}
        >
          <img
            src={thumb}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent opacity-65 transition-opacity group-hover:opacity-35" />

          <span className="absolute left-2.5 top-2.5 bg-charcoal/90 px-2 py-0.5 font-mono text-[10px] font-medium uppercase text-signal">
            {isVideo ? "VID" : "IMG"} • {item.aspect_ratio}
          </span>

          <div className="absolute inset-0 flex items-center justify-center">
            {isVideo ? (
              <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-charcoal bg-signal text-charcoal shadow-editorial transition-transform duration-300 group-hover:scale-110">
                <Play className="ml-0.5 h-4 w-4 fill-charcoal" />
              </span>
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-signal bg-charcoal/90 text-signal opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" />
              </span>
            )}
          </div>
        </button>

        <div className="border-t-2 border-charcoal px-3 py-2.5">
          <h4 className="truncate font-display text-base font-extrabold italic uppercase text-charcoal transition-colors group-hover:text-electric">
            {item.title}
          </h4>
          <p className="mt-0.5 truncate font-mono text-[11px] text-ink-muted">
            {[item.role, item.client_name].filter(Boolean).join(" • ") || item.category}
          </p>
        </div>
      </article>
    );
  }

  const isReels = activeCategory.toLowerCase().includes("reel");
  const isGraphicPhoto =
    activeCategory.toLowerCase().includes("graphic") ||
    activeCategory.toLowerCase().includes("photo");
  const is3DOrVfx =
    activeCategory.toLowerCase().includes("3d") ||
    activeCategory.toLowerCase().includes("vfx");

  const portraitVisuals = categoryProjects.filter(
    (p) => p.aspect_ratio === "4:5" || p.aspect_ratio === "9:16"
  );
  const wideVisuals = categoryProjects.filter(
    (p) => p.aspect_ratio !== "4:5" && p.aspect_ratio !== "9:16"
  );

  return (
    <>
      {/* ==================== 03. WHAT I CREATE (MERGED WITH FEATURED CASE STUDIES) ==================== */}
      {!isFullArchive && services.length > 0 && (
        <section
          id="services"
          className="scroll-mt-20 border-b-2 border-charcoal bg-offwhite py-9 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <EditorialSectionHeader
              index="03"
              kicker="Commercial Production Services"
              title="WHAT I"
              accentWord="CREATE."
              subtitle="Built around dependable long-form video editing and ongoing channel support—backed by 3D/CGI, Unreal Engine VFX, thumbnails, and graphic design."
            />

            {/* 4 Bold Interactive Discipline Cards (Mobile: Native Touch + Mouse Swipe | Desktop: 4-Col Grid) */}
            <SwipeRail className="mb-5 flex gap-2.5 pb-1 lg:grid lg:grid-cols-4 lg:gap-3 lg:overflow-visible lg:pb-0">
              {services.map((svc) => {
                const isActive = activeService?.id === svc.id;
                const count = projects.filter(
                  (p) =>
                    p.category.toLowerCase() === svc.title.toLowerCase() ||
                    categories
                      .find((c) => c.slug === svc.category_slug)
                      ?.name.toLowerCase() === p.category.toLowerCase()
                ).length;

                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => selectByService(svc)}
                    className={`group relative flex w-[68vw] max-w-[235px] shrink-0 select-none flex-col justify-between border-2 p-3.5 text-left transition-all duration-200 active:scale-[0.98] sm:p-5 lg:w-auto lg:max-w-none ${
                      isActive
                        ? "border-charcoal bg-electric text-white shadow-hard -translate-y-0.5"
                        : "border-charcoal/30 bg-white text-charcoal hover:border-charcoal hover:-translate-y-0.5"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          isActive ? "bg-signal px-1.5 py-0.5 text-charcoal" : "text-electric"
                        }`}
                      >
                        {svc.number_label}
                      </span>
                      <span
                        className={`font-mono text-[10px] ${
                          isActive ? "text-white/85" : "text-ink-muted"
                        }`}
                      >
                        {count} works
                      </span>
                    </div>

                    <div className="mt-3 font-display text-lg font-extrabold italic uppercase leading-tight sm:text-2xl">
                      {svc.title}
                    </div>
                  </button>
                );
              })}
            </SwipeRail>

            {/* Unified Active Discipline + Featured Case-Study Productions Stage */}
            {activeService && (() => {
              const commercial = getCommercialServiceMeta(activeService);
              return (
              <div
                key={activeService.id}
                className="animate-panel-enter border-2 border-charcoal bg-charcoal p-4 text-white shadow-hard sm:p-6"
              >
                {/* Compact Discipline Header + Commercial Formats */}
                <div className="mb-5 flex flex-col justify-between gap-4 border-b border-white/15 pb-5 lg:flex-row lg:items-end">
                  <div className="max-w-2xl">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-signal">
                      {commercial.priorityLabel}
                    </div>
                    <h3 className="mt-1 font-display text-2xl font-extrabold italic uppercase text-white sm:text-3xl">
                      {commercial.headline}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                      {commercial.commercialSummary}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 lg:max-w-md lg:justify-end">
                    {commercial.formats.map((tag) => (
                      <span
                        key={tag}
                        className="border border-white/20 bg-charcoal-soft px-2.5 py-1 font-mono text-[10px] text-white/90"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Mobile Swipe Hint + Controls for Featured Productions */}
                <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-signal">
                    Swipe ← → • Featured {activeService.title}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => nudgeSpotlights(-1)}
                      aria-label="Previous featured project"
                      className="flex h-8 w-8 items-center justify-center border border-white/25 bg-charcoal-soft text-white active:border-signal active:text-signal"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeSpotlights(1)}
                      aria-label="Next featured project"
                      className="flex h-8 w-8 items-center justify-center border border-white/25 bg-charcoal-soft text-white active:border-signal active:text-signal"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Featured Productions (Mobile: Native Horizontal Touch-Swipe | Desktop: 3-Col Showcase) */}
                <SwipeRail
                  ref={spotlightScrollRef}
                  className="focus-track flex gap-3.5 pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0"
                >
                  {disciplineSpotlights.map((proj) => {
                    const isVideo = proj.media_type === "video" && Boolean(proj.youtube_id);
                    const thumb =
                      resolveDisplayImageUrl(proj.thumbnail_url) ||
                      (proj.youtube_id
                        ? youtubeThumbUrl(proj.youtube_id, "hqdefault")
                        : "/photos/p01.jpg");

                    return (
                      <article
                        key={proj.id}
                        className="focus-card group flex w-[80vw] max-w-[290px] shrink-0 snap-start flex-col border border-white/20 bg-charcoal-soft lg:w-auto lg:max-w-none"
                      >
                        <button
                          type="button"
                          onClick={() => openViewer(proj, categoryProjects)}
                          className="relative aspect-video w-full overflow-hidden bg-black text-left"
                        >
                          <img
                            src={thumb}
                            alt={proj.title}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="h-full w-full select-none object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/15 to-transparent" />
                          <span className="absolute left-2.5 top-2.5 bg-signal px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-charcoal">
                            {proj.role || proj.category}
                          </span>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-charcoal bg-signal text-charcoal shadow-editorial transition-transform duration-300 group-hover:scale-110">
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
                            <h4 className="font-display text-lg font-extrabold italic uppercase leading-tight text-white group-hover:text-signal">
                              {proj.title}
                            </h4>
                            {proj.description && (
                              <p className="mt-1.5 text-xs leading-relaxed text-white/75 line-clamp-3">
                                {proj.description}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => openViewer(proj, categoryProjects)}
                            className="mt-4 inline-flex items-center justify-between border-t border-white/15 pt-3 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-signal transition-colors hover:text-white"
                          >
                            <span>{isVideo ? "Watch Project" : "Inspect Frame"}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </SwipeRail>

                {/* Dynamic View All + Direct Commercial Inquiry CTA */}
                <div className="mt-5 flex flex-col items-stretch justify-between gap-3 border-t border-white/15 pt-4 sm:flex-row sm:items-center">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/65">
                    Showing {disciplineSpotlights.length} featured • {categoryProjects.length} total in {activeService.title}
                  </span>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => inquireForService(commercial.inquiryType)}
                      className="inline-flex items-center justify-center gap-2 border-2 border-white/30 bg-charcoal-soft px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-electric hover:bg-electric"
                    >
                      <span>Discuss This Service</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => viewAllForService(activeService)}
                      className="group inline-flex items-center justify-center gap-2 border-2 border-signal bg-signal px-5 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-charcoal shadow-hard transition-all hover:bg-white hover:border-white active:translate-y-0.5"
                    >
                      <span>View All {activeService.title}</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>
              );
            })()}
          </div>
        </section>
      )}

      {/* ==================== 04. SELECTED WORK: ANIMATED FILMSTRIPS + FOCUS SYSTEM ==================== */}
      <section
        id="work"
        className="scroll-mt-20 border-b-2 border-charcoal bg-offwhite-alt/70 py-9 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <EditorialSectionHeader
            index={isFullArchive ? "ARCHIVE" : "04"}
            kicker={`${projects.length} Published Works`}
            title={isFullArchive ? "COMPLETE" : "SELECTED"}
            accentWord={isFullArchive ? "ARCHIVE." : "WORK."}
            subtitle="Hover to pause & focus on desktop, swipe naturally on mobile, and click any project to watch."
            rightSlot={
              !isFullArchive && (
                <Link
                  href="/showcase"
                  className="inline-flex items-center gap-2 border-2 border-charcoal bg-white px-4 py-2 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-charcoal shadow-hard transition-colors hover:bg-signal"
                >
                  Full Archive ({projects.length})
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )
            }
          />

          {/* Interactive Category Tabs */}
          <SwipeRail
            role="tablist"
            aria-label="Portfolio Categories"
            className="mb-5 flex gap-2 pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0"
          >
            {isFullArchive && (
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === "all"}
                onClick={() => {
                  triggerHaptic(8);
                  setActiveCategory("all");
                }}
                className={`shrink-0 border-2 px-3.5 py-2 font-condensed text-xs font-bold uppercase tracking-[0.1em] transition-all ${
                  activeCategory === "all"
                    ? "border-charcoal bg-electric text-white shadow-hard"
                    : "border-charcoal/30 bg-white text-charcoal hover:border-electric hover:text-electric"
                }`}
              >
                All ({projects.length})
              </button>
            )}
            {categories.map((cat) => {
              const count = projects.filter(
                (p) => p.category.toLowerCase() === cat.name.toLowerCase()
              ).length;
              const isSelected = activeCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    triggerHaptic(8);
                    setActiveCategory(cat.name);
                  }}
                  className={`shrink-0 border-2 px-3.5 py-2 font-condensed text-xs font-bold uppercase tracking-[0.1em] transition-all ${
                    isSelected
                      ? "border-charcoal bg-electric text-white shadow-hard"
                      : "border-charcoal/30 bg-white text-charcoal hover:border-electric hover:text-electric"
                  }`}
                >
                  {cat.name}{" "}
                  <span className={isSelected ? "text-signal" : "text-ink-muted"}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </SwipeRail>

          <div key={activeCategory} className="animate-panel-enter">
            {isFullArchive ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categoryProjects.map((item) =>
                  renderProjectCard(item, categoryProjects)
                )}
              </div>
            ) : isGraphicPhoto ? (
              <div className="space-y-5">
                {portraitVisuals.length > 0 && (
                  <div>
                    <div className="mb-2.5 flex items-center justify-between gap-2 sm:hidden">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                        Swipe ← → • 4:5 Portrait Series ({portraitVisuals.length})
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            triggerHaptic(6);
                            portraitGridRef.current?.scrollBy({ left: -220, behavior: "smooth" });
                          }}
                          aria-label="Previous portrait visual"
                          className="flex h-8 w-8 items-center justify-center border border-rule-strong bg-white text-charcoal active:border-electric active:text-electric"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            triggerHaptic(6);
                            portraitGridRef.current?.scrollBy({ left: 220, behavior: "smooth" });
                          }}
                          aria-label="Next portrait visual"
                          className="flex h-8 w-8 items-center justify-center border border-rule-strong bg-white text-charcoal active:border-electric active:text-electric"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <SwipeRail
                      ref={portraitGridRef}
                      className="focus-track flex gap-3 pb-2 sm:grid sm:grid-cols-4 sm:overflow-visible"
                    >
                      {portraitVisuals.map((item) => (
                        <div key={item.id} className="focus-card w-[58vw] max-w-[215px] shrink-0 sm:w-auto sm:max-w-none">
                          {renderProjectCard(item, categoryProjects)}
                        </div>
                      ))}
                    </SwipeRail>
                  </div>
                )}
                {wideVisuals.length > 0 && (
                  <AutoFilmstrip
                    key="strip-graphic-wide"
                    items={wideVisuals}
                    durationSec={48}
                    label="Key Art & Widescreen Design (16:9) • Swipe or hover to focus"
                    itemClassName="w-[80vw] max-w-[290px] sm:w-[330px] sm:max-w-none"
                    renderItem={(item) => renderProjectCard(item, categoryProjects)}
                  />
                )}
              </div>
            ) : isReels ? (
              <AutoFilmstrip
                key="strip-reels"
                items={categoryProjects}
                durationSec={50}
                label="9:16 Short-Form Reels • Hover to focus or swipe"
                itemClassName="w-[54vw] max-w-[195px] sm:w-[215px] sm:max-w-none"
                renderItem={(item) => renderProjectCard(item, categoryProjects)}
              />
            ) : is3DOrVfx ? (
              <div className="border-2 border-charcoal bg-charcoal p-3.5 text-white sm:p-5">
                <AutoFilmstrip
                  key={`strip-${activeCategory}`}
                  items={categoryProjects}
                  durationSec={56}
                  label={`${activeCategory} • Darkroom Filmstrip • Hover to focus or swipe`}
                  itemClassName="w-[78vw] max-w-[285px] sm:w-[335px] sm:max-w-none"
                  renderItem={(item) => renderProjectCard(item, categoryProjects)}
                />
              </div>
            ) : (
              <AutoFilmstrip
                key="strip-video"
                items={categoryProjects}
                durationSec={52}
                label="Commercial Video Editing • Hover to focus or swipe"
                itemClassName="w-[80vw] max-w-[290px] sm:w-[340px] sm:max-w-none"
                renderItem={(item) => renderProjectCard(item, categoryProjects)}
              />
            )}
          </div>
        </div>
      </section>

      <CinemaViewerModal
        item={viewerItem}
        items={viewerList}
        onClose={() => setViewerItem(null)}
        onSelect={(next) => setViewerItem(next)}
      />
    </>
  );
}
