"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  AlertCircle,
} from "lucide-react";
import type { ProjectItem } from "@/lib/types";
import { resolveDisplayImageUrl } from "@/lib/media-url";
import { youtubeThumbUrl, youtubeWatchUrl } from "@/lib/youtube";
import { YellowViewfinderBrackets } from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";

export interface ViewerItem {
  id: string;
  title: string;
  category: string;
  media_type: "video" | "image";
  aspect_ratio: "16:9" | "9:16" | "4:5" | "1:1";
  thumbnail_url: string;
  youtube_id?: string | null;
  role?: string | null;
  client_name?: string | null;
  description?: string | null;
}

interface CinemaViewerModalProps {
  item: ViewerItem | ProjectItem | null;
  items: Array<ViewerItem | ProjectItem>;
  onClose: () => void;
  onSelect: (next: ViewerItem) => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    PLAYING: number;
    PAUSED: number;
    ENDED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeAPI(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser only"));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevReady) prevReady();
      if (window.YT) resolve(window.YT);
      else reject(new Error("YouTube API unavailable"));
    };
    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => reject(new Error("Failed to load YouTube API"));
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

function formatTimecode(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function CinemaViewerModal({
  item,
  items,
  onClose,
  onSelect,
}: CinemaViewerModalProps) {
  const [mounted, setMounted] = useState(false);
  const [playRequested, setPlayRequested] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const playerHostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset state & destroy any existing YouTube player when item changes or closes
  const cleanupPlayer = useCallback(() => {
    if (playerRef.current) {
      try {
        playerRef.current.destroy();
      } catch {
        // ignore teardown error
      }
      playerRef.current = null;
    }
  }, []);

  useEffect(() => {
    cleanupPlayer();
    setPlayRequested(false);
    setPlayerReady(false);
    setIsPlaying(false);
    setIsMuted(false);
    setCurrentTime(0);
    setDuration(0);
    setVideoError(false);
    setImgError(false);
    setZoomed(false);
    return cleanupPlayer;
  }, [item?.id, cleanupPlayer]);

  // Mount real YouTube IFrame Player ONLY after user clicks Play
  useEffect(() => {
    if (!playRequested || !item?.youtube_id || !playerHostRef.current) return;
    let cancelled = false;

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !playerHostRef.current || !item.youtube_id) return;
        playerHostRef.current.innerHTML = "";
        const mountNode = document.createElement("div");
        mountNode.style.width = "100%";
        mountNode.style.height = "100%";
        playerHostRef.current.appendChild(mountNode);

        playerRef.current = new YT.Player(mountNode, {
          videoId: item.youtube_id,
          playerVars: {
            autoplay: 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            controls: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (ev) => {
              if (cancelled) return;
              setPlayerReady(true);
              const d = ev.target.getDuration?.() || 0;
              setDuration(d);
              setIsMuted(Boolean(ev.target.isMuted?.()));
              try {
                ev.target.playVideo();
              } catch {
                // mobile autoplay fallback handled by native tap
              }
            },
            onStateChange: (ev) => {
              if (cancelled) return;
              const playingState = YT.PlayerState?.PLAYING ?? 1;
              setIsPlaying(ev.data === playingState);
              const d = ev.target.getDuration?.() || 0;
              if (d > 0) setDuration(d);
            },
            onError: () => {
              if (!cancelled) setVideoError(true);
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setVideoError(true);
      });

    return () => {
      cancelled = true;
      cleanupPlayer();
    };
  }, [playRequested, item?.youtube_id, cleanupPlayer]);

  // Poll real currentTime from YouTube player while ready
  useEffect(() => {
    if (!playerReady) return;
    const interval = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      try {
        const t = p.getCurrentTime?.() || 0;
        const d = p.getDuration?.() || 0;
        setCurrentTime(t);
        if (d > 0) setDuration(d);
        setIsMuted(Boolean(p.isMuted?.()));
      } catch {
        // player not ready
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [playerReady]);

  // Track fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const idx = item ? items.findIndex((x) => x.id === item.id) : -1;

  const togglePlayPause = useCallback(() => {
    const p = playerRef.current;
    if (!p) {
      setPlayRequested(true);
      return;
    }
    triggerHaptic(8);
    if (isPlaying) p.pauseVideo();
    else p.playVideo();
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    triggerHaptic(6);
    if (isMuted) {
      p.unMute();
      setIsMuted(false);
    } else {
      p.mute();
      setIsMuted(true);
    }
  }, [isMuted]);

  const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    playerRef.current?.seekTo(nextTime, true);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = stageContainerRef.current;
    if (!el) return;
    triggerHaptic(8);
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Body scroll lock + keyboard Escape / Space / ArrowLeft / ArrowRight
  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " " && item.media_type === "video" && item.youtube_id) {
        e.preventDefault();
        togglePlayPause();
      }
      if (items.length > 1 && idx >= 0) {
        if (e.key === "ArrowRight") {
          onSelect(items[(idx + 1) % items.length]);
        } else if (e.key === "ArrowLeft") {
          onSelect(items[(idx - 1 + items.length) % items.length]);
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [item, items, idx, onClose, onSelect, togglePlayPause]);

  if (!mounted || !item) return null;

  const isVideo = item.media_type === "video" && Boolean(item.youtube_id);
  const isVertical = item.aspect_ratio === "9:16";
  const resolvedThumb =
    resolveDisplayImageUrl(item.thumbnail_url) ||
    (item.youtube_id ? youtubeThumbUrl(item.youtube_id, "hqdefault") : "/photos/p01.jpg");
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0a0f17]/90 p-2.5 backdrop-blur-md sm:p-5"
    >
      <div
        ref={stageContainerRef}
        onClick={(e) => e.stopPropagation()}
        className={`animate-theatre-in relative flex max-h-[94dvh] w-full flex-col overflow-hidden border-2 border-signal bg-charcoal text-offwhite shadow-[0_24px_70px_rgba(0,0,0,0.75)] ${
          isVertical ? "max-w-[390px]" : "max-w-5xl"
        }`}
      >
        {/* Top Film Sprocket Trim */}
        <div className="film-sprockets h-2 w-full bg-charcoal opacity-60" aria-hidden="true" />

        {/* Hero Frequency Screening Header */}
        <div className="flex items-center justify-between gap-2.5 border-b border-white/15 bg-charcoal-soft/95 px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {items.length > 1 && idx >= 0 ? (
              <span className="shrink-0 bg-electric px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                {String(idx + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")}
              </span>
            ) : (
              <span className="shrink-0 bg-signal px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-charcoal">
                SCREENING
              </span>
            )}
            <div className="min-w-0">
              <h3 className="truncate font-display text-base font-extrabold italic uppercase leading-tight text-offwhite sm:text-xl">
                {item.title}
              </h3>
              <p className="truncate font-mono text-[10px] uppercase tracking-wider text-offwhite/65 sm:text-[11px]">
                <span className="text-electric">{item.category}</span> • {item.aspect_ratio}
                {item.role ? ` • ${item.role}` : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {!isVideo && (
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? "Reset zoom" : "Zoom image"}
                className="inline-flex h-9 items-center gap-1 border border-white/25 bg-charcoal px-2.5 font-mono text-xs text-offwhite transition-colors hover:border-signal hover:text-signal"
              >
                {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{zoomed ? "1x" : "Zoom"}</span>
              </button>
            )}
            {item.youtube_id && (
              <a
                href={youtubeWatchUrl(item.youtube_id, isVertical)}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden h-9 items-center gap-1.5 border border-white/25 bg-charcoal px-3 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-offwhite transition-colors hover:border-electric hover:text-electric sm:inline-flex"
              >
                YouTube <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video theatre"
              className="inline-flex h-9 items-center gap-1 border-2 border-signal bg-signal px-2.5 font-condensed text-xs font-bold uppercase tracking-wider text-charcoal transition-colors hover:border-white hover:bg-white"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>
        </div>

        {/* Centered Cinematic Screening Stage */}
        <div className="relative flex flex-1 items-center justify-center overflow-auto bg-[#070b12] p-2.5 sm:p-4">
          {isVideo && item.youtube_id ? (
            <div
              className={`relative overflow-hidden border border-white/15 bg-black shadow-2xl ${
                isVertical
                  ? "aspect-[9/16] h-[54dvh] max-h-[540px] max-w-full w-auto sm:h-[60dvh]"
                  : "aspect-video w-full"
              }`}
            >
              {!playRequested ? (
                /* Poster State: Actual YouTube Thumbnail + Yellow Viewfinder Brackets + Play Trigger */
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(12);
                    setPlayRequested(true);
                  }}
                  aria-label={`Play ${item.title}`}
                  className="group relative block h-full w-full cursor-pointer text-left"
                >
                  <YellowViewfinderBrackets className="z-20 m-3 sm:m-4" size="h-5 w-5 sm:h-6 sm:w-6" />
                  <img
                    src={
                      isVertical
                        ? resolvedThumb
                        : youtubeThumbUrl(item.youtube_id, "maxresdefault")
                    }
                    onError={(e) => {
                      e.currentTarget.src = youtubeThumbUrl(item.youtube_id!, "hqdefault");
                    }}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/20 to-charcoal/15" />

                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-charcoal bg-signal text-charcoal shadow-[0_12px_30px_rgba(255,214,0,0.4)] transition-transform duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
                      <Play className="ml-1 h-7 w-7 fill-charcoal sm:h-8 sm:w-8" />
                    </span>
                    <span className="border border-signal/70 bg-charcoal/90 px-3.5 py-1 font-condensed text-xs font-bold uppercase tracking-[0.18em] text-signal">
                      Play Screening
                    </span>
                  </div>
                </button>
              ) : videoError ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                  <AlertCircle className="h-7 w-7 text-signal" />
                  <p className="font-mono text-xs text-offwhite/80">
                    Playback blocked by browser or video embed settings.
                  </p>
                  <a
                    href={youtubeWatchUrl(item.youtube_id, isVertical)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-signal px-4 py-2 font-condensed text-xs font-bold uppercase tracking-wider text-charcoal"
                  >
                    Watch Directly on YouTube
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <>
                  {!playerReady && (
                    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black">
                      <img
                        src={resolvedThumb}
                        alt=""
                        className="h-full w-full object-cover opacity-35"
                      />
                      <span className="absolute border border-signal/60 bg-charcoal/95 px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider text-signal">
                        Loading Screening...
                      </span>
                    </div>
                  )}
                  <div ref={playerHostRef} className="h-full w-full" />
                </>
              )}
            </div>
          ) : imgError ? (
            <div className="flex flex-col items-center gap-2 py-16 text-center font-mono text-xs text-offwhite/75">
              <AlertCircle className="h-6 w-6 text-signal" />
              <p>Unable to load this image preview.</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
              className="cursor-zoom-in focus:outline-none"
            >
              <img
                src={resolvedThumb}
                alt={item.title}
                onError={() => setImgError(true)}
                className={`transition-transform duration-300 ${
                  zoomed
                    ? "max-h-none w-auto scale-125 cursor-zoom-out sm:scale-150"
                    : "max-h-[66dvh] w-auto max-w-full object-contain"
                }`}
              />
            </button>
          )}
        </div>

        {/* Real Hero Frequency Video Transport Control Deck (Shown when video is active) */}
        {isVideo && playRequested && !videoError && (
          <div className="border-t border-white/15 bg-charcoal px-3.5 py-2.5 sm:px-5">
            {/* Real Interactive Seek / Progress Bar */}
            <div className="mb-2 flex items-center gap-2.5">
              <span className="w-10 font-mono text-[10px] font-semibold text-signal">
                {formatTimecode(currentTime)}
              </span>
              <div className="relative flex flex-1 items-center">
                <div className="h-1.5 w-full overflow-hidden bg-white/15">
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="h-full bg-signal transition-[width] duration-150"
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.5}
                  value={currentTime}
                  onChange={handleSeek}
                  disabled={!playerReady || duration <= 0}
                  aria-label="Seek video timeline"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>
              <span className="w-10 text-right font-mono text-[10px] text-offwhite/65">
                {formatTimecode(duration)}
              </span>
            </div>

            {/* Real Play/Pause, Mute/Unmute, Fullscreen Controls */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  disabled={!playerReady}
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                  className="inline-flex h-8 items-center gap-1.5 border border-signal bg-signal px-3 font-condensed text-xs font-bold uppercase tracking-wider text-charcoal transition-colors hover:bg-white disabled:opacity-50"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-charcoal" />}
                  {isPlaying ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  disabled={!playerReady}
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                  className="inline-flex h-8 w-8 items-center justify-center border border-white/25 bg-charcoal-soft text-offwhite transition-colors hover:border-electric hover:text-electric disabled:opacity-50"
                >
                  {isMuted ? <VolumeX className="h-4 w-4 text-signal" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden font-mono text-[10px] uppercase tracking-wider text-offwhite/50 sm:inline">
                  SPACE: PLAY/PAUSE • ESC: CLOSE
                </span>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                  className="inline-flex h-8 w-8 items-center justify-center border border-white/25 bg-charcoal-soft text-offwhite transition-colors hover:border-signal hover:text-signal"
                >
                  {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Description + Gallery Prev/Next Bar */}
        <div className="flex items-center justify-between gap-3 border-t border-white/15 bg-charcoal-soft/95 px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div className="min-w-0 flex-1 truncate text-xs text-offwhite/75">
            {item.description || item.client_name || "Use ← / → arrows or Prev / Next to browse"}
          </div>

          {items.length > 1 && idx >= 0 && (
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onSelect(items[(idx - 1 + items.length) % items.length]);
                }}
                className="inline-flex h-8 items-center gap-1 border border-white/25 bg-charcoal px-2.5 font-condensed text-xs font-bold uppercase tracking-wider text-offwhite transition-colors hover:border-signal hover:text-signal sm:px-3"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onSelect(items[(idx + 1) % items.length]);
                }}
                className="inline-flex h-8 items-center gap-1 border border-white/25 bg-charcoal px-2.5 font-condensed text-xs font-bold uppercase tracking-wider text-offwhite transition-colors hover:border-signal hover:text-signal sm:px-3"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
