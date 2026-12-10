"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDownRight, Play, FileDown } from "lucide-react";
import type { SiteProfile, StatItem } from "@/lib/types";
import {
  FilmCameraIcon,
  YellowStrokeAccent,
  YellowViewfinderBrackets,
} from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";

const PORTRAIT_FALLBACK =
  "/images/portraits/Original high-resolution professional portrait.png";

export default function HeroSection({
  profile,
  stats = [],
}: {
  profile: SiteProfile;
  stats?: StatItem[];
}) {
  const [mobileRibbonOpen, setMobileRibbonOpen] = useState(false);
  const [desktopHovered, setDesktopHovered] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const portraitSrc = profile.hero_image_url || PORTRAIT_FALLBACK;

  function handleDesktopMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  }

  return (
    <section
      id="hero"
      className="relative overflow-x-clip bg-offwhite pt-3 pb-7 sm:pt-5 sm:pb-10 lg:pt-8 lg:pb-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* ==================== DEDICATED MOBILE HERO (< lg) ==================== */}
        <div className="lg:hidden">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 bg-charcoal px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-signal">
              <span className="h-2 w-2 rounded-full bg-signal animate-pulse" />
              Available for Work
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-electric">
              <FilmCameraIcon className="h-4 w-4 text-charcoal" />
              EST. 2016
            </span>
          </div>

          <div className="mb-3">
            <div className="font-condensed text-xs font-bold uppercase tracking-[0.15em] text-electric">
              YOUR RELIABLE CREATIVE PRODUCTION PARTNER
            </div>
            <h1 className="font-display text-[2.5rem] font-extrabold italic leading-[0.88] uppercase text-charcoal sm:text-6xl">
              SUBHAN <span className="text-electric">SHAHID</span>
            </h1>
          </div>

          {/* Mobile Portrait Stage with Yellow Film Strips Emerging BEHIND Frame on Warm Off-White */}
          <div className="relative mx-auto my-3 max-w-[380px]">
            {/* Outer Yellow Film Strip 1 — Emerges BEHIND frame on warm off-white */}
            <div
              aria-hidden="true"
              className={`yellow-film-ribbon pointer-events-none absolute -left-4 top-6 z-[4] w-[112%] -rotate-3 py-1 transition-all duration-500 ease-out ${
                mobileRibbonOpen
                  ? "-translate-x-2 -translate-y-2 opacity-100"
                  : "translate-x-0 opacity-90"
              }`}
            >
              <div className="yellow-film-sprockets h-1.5 w-full" />
              <div className="px-4 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.2em] text-charcoal">
                24 FPS • SUBHAN STUDIO • 35MM • DIRECTOR CUT
              </div>
              <div className="yellow-film-sprockets h-1.5 w-full" />
            </div>

            {/* Outer Yellow Film Strip 2 — Emerges BEHIND lower edge on warm off-white */}
            <div
              aria-hidden="true"
              className={`yellow-film-ribbon pointer-events-none absolute -right-4 bottom-5 z-[4] w-[112%] rotate-2 py-1 transition-all duration-700 ease-out ${
                mobileRibbonOpen
                  ? "translate-x-2 translate-y-2 opacity-100"
                  : "translate-x-0 opacity-90"
              }`}
            >
              <div className="yellow-film-sprockets h-1.5 w-full" />
              <div className="px-4 py-0.5 text-right font-mono text-[8px] font-bold uppercase tracking-[0.2em] text-charcoal">
                KODAK 5219 • 3D / VFX • UNREAL ENGINE 5
              </div>
              <div className="yellow-film-sprockets h-1.5 w-full" />
            </div>

            {/* Electric Blue Portrait Card (z-10, cleanly in front of outer yellow film strips!) */}
            <div
              onClick={() => {
                triggerHaptic(8);
                setMobileRibbonOpen((v) => !v);
              }}
              role="button"
              tabIndex={0}
              aria-label="Toggle outer yellow film strip reveal"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setMobileRibbonOpen((v) => !v);
              }}
              className="group relative z-10 cursor-pointer overflow-hidden border-2 border-charcoal bg-electric shadow-hard"
            >
              <div className="halftone-dots-light pointer-events-none absolute inset-0 opacity-50" />

              {/* Vivid Signal Yellow SS Monogram Behind Portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-6 z-[5] flex items-center justify-center"
              >
                <Image
                  src="/images/branding/LOGO.png"
                  alt=""
                  width={420}
                  height={210}
                  className="w-[92%] max-w-[360px] object-contain opacity-95 drop-shadow-[6px_8px_0px_rgba(17,24,32,0.4)]"
                />
              </div>

              <YellowViewfinderBrackets
                className="z-30 m-2.5 animate-viewfinder"
                size="h-5 w-5"
              />

              <div className="absolute left-3.5 top-3 z-30 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                <span className="h-2 w-2 rounded-full bg-signal" />
                24FPS // 35MM
              </div>

              {/* Transparent Portrait Cutout (z-20 — always unobstructed) */}
              <div className="relative z-20 mx-auto h-[285px] w-full max-w-[350px] pt-2 sm:h-[330px]">
                <Image
                  src={portraitSrc}
                  alt={profile.name}
                  fill
                  priority
                  sizes="(max-width: 640px) 350px, 420px"
                  className="scale-[1.1] object-contain object-bottom drop-shadow-[0_18px_28px_rgba(17,24,32,0.55)]"
                />
              </div>
            </div>
          </div>

          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-muted">
            Long-form video editing, ongoing YouTube &amp; channel production,
            3D/CGI, VFX, and graphic support for creators and businesses worldwide.
          </p>
          <p className="mt-2 border-l-2 border-signal pl-2.5 font-mono text-[11px] font-medium text-charcoal/85">
            Human-led by default. AI-assisted when it makes the work better.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <a
              href="#contact"
              onClick={() => triggerHaptic(10)}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border-2 border-charcoal bg-electric px-3 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-white shadow-hard active:translate-y-0.5"
            >
              Start a Project
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href="#showreel"
              onClick={() => triggerHaptic(10)}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border-2 border-charcoal bg-signal px-3 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-charcoal shadow-hard active:translate-y-0.5"
            >
              <Play className="h-3.5 w-3.5 fill-charcoal" />
              Watch Showreel
            </a>
          </div>

          {stats.length > 0 && (
            <div className="mt-3.5 grid grid-cols-4 gap-1.5 border-y border-charcoal/20 py-2.5">
              {stats.map((s) => (
                <div key={s.id} className="text-center">
                  <div className="font-display text-lg font-extrabold italic text-charcoal sm:text-xl">
                    {s.value}
                  </div>
                  <div className="font-mono text-[9px] font-medium uppercase tracking-wider text-ink-muted">
                    {s.label.split(" ")[0]}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ==================== DESKTOP CAMPAIGN-SCALE HERO (lg+) ==================== */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 xl:gap-10">
          {/* LEFT 6 COLUMNS */}
          <div className="relative z-20 col-span-6">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 bg-charcoal px-3 py-1 font-condensed text-xs font-bold uppercase tracking-[0.16em] text-signal">
                <FilmCameraIcon className="h-4 w-4 text-signal" />
                CREATIVE STUDIO • EST. 2016
              </span>
              <span className="inline-flex items-center gap-2 border border-charcoal/25 bg-white px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-charcoal">
                <span className="h-2 w-2 rounded-full bg-electric animate-pulse" />
                Open for Ongoing &amp; Project Work
              </span>
            </div>

            <h1 className="font-display hf-hero-name uppercase text-charcoal">
              <span className="block">SUBHAN</span>
              <span className="relative inline-block text-electric">
                SHAHID
                <YellowStrokeAccent className="mt-1 w-full" />
              </span>
            </h1>

            <p className="mt-4 font-display text-xl font-extrabold italic uppercase tracking-wide text-charcoal sm:text-2xl">
              Your Reliable Creative Production Partner.
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-condensed text-sm font-bold uppercase tracking-[0.12em] text-charcoal/85">
              <span>Long-Form Video Editing</span>
              <span className="text-electric">/</span>
              <span>Ongoing Channel Support</span>
              <span className="text-electric">/</span>
              <span>3D, CGI &amp; VFX</span>
              <span className="text-electric">/</span>
              <span>Thumbnails &amp; Design</span>
            </div>

            <p className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-ink-muted">
              Video editing, visual production, and ongoing creative support for
              creators, documentary channels, agencies, and businesses looking
              for quality, consistency, and a dependable long-term collaborator.
            </p>

            <p className="mt-3 inline-flex items-center gap-2 border-l-[3px] border-signal bg-white/80 px-3 py-1.5 font-mono text-xs font-medium text-charcoal">
              <span className="h-1.5 w-1.5 rounded-full bg-electric" />
              Human-led by default. AI-assisted when it makes the work better.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#contact"
                onClick={() => triggerHaptic(10)}
                className="inline-flex items-center gap-2 border-2 border-charcoal bg-electric px-6 py-3.5 font-condensed text-sm font-bold uppercase tracking-[0.12em] text-white shadow-hard transition-all hover:-translate-y-0.5 hover:bg-charcoal active:translate-y-0"
              >
                Start a Project
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <a
                href="#showreel"
                onClick={() => triggerHaptic(10)}
                className="inline-flex items-center gap-2 border-2 border-charcoal bg-signal px-6 py-3.5 font-condensed text-sm font-bold uppercase tracking-[0.12em] text-charcoal shadow-hard transition-all hover:-translate-y-0.5 hover:bg-white active:translate-y-0"
              >
                <Play className="h-4 w-4 fill-charcoal" />
                Watch Showreel
              </a>

              <a
                href={profile.cv_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-charcoal transition-colors hover:text-electric"
              >
                <FileDown className="h-4 w-4" />
                CV PDF
              </a>
            </div>

            {stats.length > 0 && (
              <div className="mt-8 grid grid-cols-4 gap-4 border-t-2 border-charcoal/15 pt-5">
                {stats.map((stat) => (
                  <div key={stat.id} className="border-l-[3px] border-electric pl-3">
                    <div className="font-display text-3xl font-extrabold italic text-charcoal">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs text-ink-muted">
              <a href={profile.upwork_url} target="_blank" rel="noopener noreferrer" className="font-medium text-charcoal hover:text-electric">
                Upwork ↗
              </a>
              <a href={profile.instagram_url} target="_blank" rel="noopener noreferrer" className="font-medium text-charcoal hover:text-electric">
                Instagram ↗
              </a>
              <a href={profile.whatsapp_url} target="_blank" rel="noopener noreferrer" className="font-medium text-charcoal hover:text-electric">
                WhatsApp ↗
              </a>
              <a href={`mailto:${profile.email}`} className="font-medium text-charcoal hover:text-electric">
                {profile.email}
              </a>
            </div>
          </div>

          {/* RIGHT 6 COLUMNS: Portrait Frame + Staggered Yellow Film Strips Emerging BEHIND Against Warm Off-White */}
          <div
            onMouseEnter={() => setDesktopHovered(true)}
            onMouseMove={handleDesktopMove}
            onMouseLeave={() => {
              setDesktopHovered(false);
              setParallax({ x: 0, y: 0 });
            }}
            className="group relative col-span-6"
          >
            {/* OUTER YELLOW FILM STRIP 1 — Top-Left / Upper Outer Edge against Warm Off-White (z-[4] behind blue frame z-10!) */}
            <div
              aria-hidden="true"
              style={{
                transform: desktopHovered
                  ? `translate3d(${-44 + parallax.x * -12}px, ${-14 + parallax.y * -8}px, 0) rotate(-6deg)`
                  : "translate3d(18px, 6px, 0) rotate(-3deg)",
              }}
              className={`yellow-film-ribbon pointer-events-none absolute -left-8 top-14 z-[4] w-[114%] py-1.5 transition-all duration-500 ease-out ${
                desktopHovered ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="yellow-film-sprockets h-2 w-full" />
              <div className="flex items-center justify-around py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal">
                <span>01A • 24 FPS</span>
                <span>SUBHAN STUDIO</span>
                <span>DIRECTOR&apos;S CUT</span>
                <span>4K MASTER</span>
              </div>
              <div className="yellow-film-sprockets h-2 w-full" />
            </div>

            {/* OUTER YELLOW FILM STRIP 2 — Middle-Right Outer Edge against Warm Off-White (Staggered delay 75ms) */}
            <div
              aria-hidden="true"
              style={{
                transform: desktopHovered
                  ? `translate3d(${42 + parallax.x * 14}px, ${parallax.y * 10}px, 0) rotate(4deg)`
                  : "translate3d(-18px, 0px, 0) rotate(1deg)",
              }}
              className={`yellow-film-ribbon pointer-events-none absolute -right-8 top-1/2 z-[4] w-[114%] -translate-y-1/2 py-1.5 transition-all delay-75 duration-600 ease-out ${
                desktopHovered ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="yellow-film-sprockets h-2 w-full" />
              <div className="flex items-center justify-around py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal">
                <span>KODAK 5219</span>
                <span>3D / VFX / CGI</span>
                <span>UNREAL ENGINE 5</span>
                <span>EST. 2016</span>
              </div>
              <div className="yellow-film-sprockets h-2 w-full" />
            </div>

            {/* OUTER YELLOW FILM STRIP 3 — Lower-Left / Bottom Outer Edge against Warm Off-White (Staggered delay 150ms) */}
            <div
              aria-hidden="true"
              style={{
                transform: desktopHovered
                  ? `translate3d(${-36 + parallax.x * -10}px, ${18 + parallax.y * 12}px, 0) rotate(2.5deg)`
                  : "translate3d(16px, -8px, 0) rotate(0deg)",
              }}
              className={`yellow-film-ribbon pointer-events-none absolute -left-6 bottom-12 z-[4] w-[112%] py-1.5 transition-all delay-150 duration-700 ease-out ${
                desktopHovered ? "opacity-95" : "opacity-0"
              }`}
            >
              <div className="yellow-film-sprockets h-2 w-full" />
              <div className="flex items-center justify-around py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal">
                <span>FRAME 0048</span>
                <span>COMMERCIAL EDIT</span>
                <span>CINEMA GRADE</span>
                <span>RAW 35MM</span>
              </div>
              <div className="yellow-film-sprockets h-2 w-full" />
            </div>

            <div
              aria-hidden="true"
              className="diagonal-stripes-yellow pointer-events-none absolute -right-4 -top-4 z-[2] h-28 w-28"
            />
            <div
              aria-hidden="true"
              className="halftone-dots pointer-events-none absolute -bottom-5 -left-5 z-[2] h-32 w-32"
            />

            {/* ELECTRIC BLUE PORTRAIT STAGE (z-10 — Strictly in FRONT of the outer yellow film strips!) */}
            <div className="relative z-10 overflow-hidden border-2 border-charcoal bg-electric shadow-hard">
              {/* Interactive Studio Backlight Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,214,0,0.34),transparent_64%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              <div className="halftone-dots-light pointer-events-none absolute inset-0 opacity-40" />

              {/* Top Camera HUD */}
              <div className="relative z-30 flex items-center justify-between px-5 pt-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-signal animate-pulse" />
                  REC // CAM A • 35MM
                </span>
                <span className="bg-charcoal px-2.5 py-0.5 text-signal">
                  24 FPS • 4K RAW
                </span>
              </div>

              {/* VIVID SIGNAL YELLOW (#FFD600) SS MONOGRAM (z-[5]) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-10 z-[5] flex items-center justify-center transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:scale-105"
              >
                <Image
                  src="/images/branding/LOGO.png"
                  alt=""
                  width={680}
                  height={340}
                  className="w-[104%] max-w-none object-contain opacity-95 drop-shadow-[8px_10px_0px_rgba(17,24,32,0.42)]"
                />
              </div>

              {/* Animated Yellow Viewfinder Framing Brackets (z-30) */}
              <YellowViewfinderBrackets
                className="z-30 m-4 animate-viewfinder transition-transform duration-500 group-hover:scale-[0.98]"
                size="h-8 w-8"
              />

              {/* Dominant Transparent Portrait Cutout (z-20 — ALWAYS completely unobstructed!) */}
              <div className="relative z-20 mx-auto h-[545px] w-full xl:h-[605px]">
                <Image
                  src={portraitSrc}
                  alt={profile.name}
                  fill
                  priority
                  sizes="(max-width: 1280px) 580px, 680px"
                  className="scale-[1.22] origin-bottom object-contain object-bottom drop-shadow-[0_24px_38px_rgba(17,24,32,0.58)] transition-transform duration-700 ease-out group-hover:scale-[1.26] group-hover:-translate-y-1.5"
                />
              </div>

              {/* Bottom Studio Technical Plate */}
              <div className="relative z-30 flex items-center justify-between border-t-2 border-charcoal bg-charcoal px-5 py-3 text-white">
                <div className="flex items-center gap-2.5">
                  <FilmCameraIcon className="h-5 w-5 text-signal" />
                  <div>
                    <div className="font-condensed text-xs font-bold uppercase tracking-[0.14em] text-signal">
                      SUBHAN SHAHID — DIRECTOR
                    </div>
                    <div className="font-mono text-[10px] text-white/70">
                      {profile.location}
                    </div>
                  </div>
                </div>
                <span className="border border-signal/50 px-2 py-0.5 font-mono text-[10px] font-semibold text-signal">
                  EST. 2016
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
