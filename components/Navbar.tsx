"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, FileDown } from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { useActiveSection } from "@/lib/useActiveSection";

interface NavbarProps {
  brandMark?: string;
  cvUrl?: string;
}

const PRIMARY_DESKTOP_LINKS = [
  { href: "/#showreel", id: "showreel", label: "Showreel" },
  { href: "/#services", id: "services", label: "What I Create" },
  { href: "/#work", id: "work", label: "Selected Work" },
  { href: "/#video-testimonials", id: "video-testimonials", label: "Testimonials" },
  { href: "/#partnerships", id: "partnerships", label: "Partnerships" },
] as const;

const SECONDARY_DESKTOP_LINKS = [
  { href: "/#reviews", id: "reviews", label: "Reviews" },
  { href: "/#collaborators", id: "collaborators", label: "Clients & Collaborators" },
  { href: "/#about", id: "about", label: "About" },
  { href: "/#toolkit", id: "toolkit", label: "Toolkit" },
  { href: "/#faq", id: "faq", label: "FAQ" },
] as const;

const MOBILE_NAV_LINKS = [
  { href: "/#showreel", id: "showreel", label: "Showreel" },
  { href: "/#services", id: "services", label: "Services" },
  { href: "/#work", id: "work", label: "Selected Work" },
  { href: "/#video-testimonials", id: "video-testimonials", label: "Testimonials" },
  { href: "/#reviews", id: "reviews", label: "Reviews" },
  { href: "/#collaborators", id: "collaborators", label: "Clients & Collaborators" },
  { href: "/#partnerships", id: "partnerships", label: "Partnerships" },
  { href: "/#about", id: "about", label: "About" },
  { href: "/#toolkit", id: "toolkit", label: "Toolkit" },
  { href: "/#faq", id: "faq", label: "FAQ" },
] as const;

const TRACKED_SECTIONS = [
  "hero",
  "showreel",
  "services",
  "work",
  "video-testimonials",
  "reviews",
  "collaborators",
  "partnerships",
  "about",
  "toolkit",
  "faq",
  "contact",
] as const;

const SECONDARY_IDS = new Set<string>(SECONDARY_DESKTOP_LINKS.map((l) => l.id));

export default function Navbar({
  cvUrl = "/SubhanShahid-CV.pdf",
}: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const activeId = useActiveSection(TRACKED_SECTIONS, "hero");

  // Lock background scroll & support Escape to close mobile menu
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Close desktop "More" dropdown on outside click or Escape
  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  function handleBrandClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (pathname === "/") {
      e.preventDefault();
      triggerHaptic(8);
      setOpen(false);
      setMoreOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const isSecondaryActive = pathname === "/" && SECONDARY_IDS.has(activeId);
  const activeSecondaryLabel = SECONDARY_DESKTOP_LINKS.find(
    (l) => l.id === activeId
  )?.label;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[70] border-b-2 border-signal/90 bg-charcoal/95 text-white shadow-editorial backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between gap-2 px-3.5 sm:h-[68px] sm:px-6">
          {/* SS Logo + Subhan Shahid Wordmark (Smooth Scroll to Top on /) */}
          <Link
            href="/"
            onClick={handleBrandClick}
            className="group flex min-w-0 shrink items-center gap-2 sm:shrink-0 sm:gap-3"
          >
            <div className="relative flex shrink-0 items-center justify-center transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:scale-105">
              <Image
                src="/images/branding/LOGO.png"
                alt="Subhan Shahid SS Monogram"
                width={64}
                height={32}
                className="h-7 w-auto object-contain transition-all duration-300 group-hover:drop-shadow-[0_0_12px_rgba(255,214,0,0.55)] sm:h-10"
                priority
              />
            </div>
            <div className="flex min-w-0 flex-col leading-none">
              <span className="truncate font-display text-base font-extrabold italic tracking-wide text-white transition-colors duration-200 group-hover:text-signal sm:text-2xl">
                SUBHAN SHAHID
              </span>
              <span className="mt-0.5 truncate font-mono text-[8.5px] font-medium uppercase tracking-[0.13em] text-signal sm:text-[10px] sm:tracking-[0.15em]">
                CREATIVE STUDIO / EST. 2016
              </span>
            </div>
          </Link>

          {/* Desktop Navigation — Clean Primary Links + Subtle "More" Dropdown */}
          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            {PRIMARY_DESKTOP_LINKS.map((item) => {
              const isActive = pathname === "/" && activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    triggerHaptic(6);
                    setMoreOpen(false);
                  }}
                  className={`relative px-2.5 py-1.5 font-condensed text-sm font-semibold uppercase tracking-[0.09em] transition-colors xl:px-3 ${
                    isActive ? "text-signal" : "text-white/80 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <>
                      <span className="pointer-events-none absolute left-0 top-0 h-2 w-2 border-l-2 border-t-2 border-signal" />
                      <span className="pointer-events-none absolute right-0 top-0 h-2 w-2 border-r-2 border-t-2 border-signal" />
                      <span className="pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b-2 border-l-2 border-signal" />
                      <span className="pointer-events-none absolute bottom-0 right-0 h-2 w-2 border-b-2 border-r-2 border-signal" />
                    </>
                  )}
                  {item.label}
                </a>
              );
            })}

            {/* Secondary Destinations Dropdown ("More") */}
            <div
              ref={moreRef}
              className="relative"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => {
                  triggerHaptic(6);
                  setMoreOpen((v) => !v);
                }}
                className={`relative inline-flex items-center gap-1 px-2.5 py-1.5 font-condensed text-sm font-semibold uppercase tracking-[0.09em] transition-colors xl:px-3 ${
                  isSecondaryActive || moreOpen
                    ? "text-signal"
                    : "text-white/80 hover:text-white"
                }`}
              >
                {isSecondaryActive && (
                  <>
                    <span className="pointer-events-none absolute left-0 top-0 h-2 w-2 border-l-2 border-t-2 border-signal" />
                    <span className="pointer-events-none absolute right-0 top-0 h-2 w-2 border-r-2 border-t-2 border-signal" />
                    <span className="pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b-2 border-l-2 border-signal" />
                    <span className="pointer-events-none absolute bottom-0 right-0 h-2 w-2 border-b-2 border-r-2 border-signal" />
                  </>
                )}
                <span>{isSecondaryActive && activeSecondaryLabel ? activeSecondaryLabel.split(" ")[0] : "More"}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    moreOpen ? "rotate-180 text-signal" : ""
                  }`}
                />
              </button>

              <div
                role="menu"
                className={`absolute right-0 top-full pt-2 transition-all duration-200 ${
                  moreOpen
                    ? "pointer-events-auto translate-y-0 opacity-100"
                    : "pointer-events-none -translate-y-1 opacity-0"
                }`}
              >
                <div className="w-56 overflow-hidden rounded-xl border border-white/15 bg-[#141a22]/95 p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.5)] backdrop-blur-xl">
                  {SECONDARY_DESKTOP_LINKS.map((item) => {
                    const isItemActive = pathname === "/" && activeId === item.id;
                    return (
                      <a
                        key={item.href}
                        role="menuitem"
                        href={item.href}
                        onClick={() => {
                          triggerHaptic(6);
                          setMoreOpen(false);
                        }}
                        className={`flex items-center justify-between rounded-lg px-3 py-2 font-condensed text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                          isItemActive
                            ? "bg-signal/15 text-signal"
                            : "text-white/85 hover:bg-white/[0.07] hover:text-white"
                        }`}
                      >
                        <span>{item.label}</span>
                        {isItemActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                        )}
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </nav>

          {/* Right Actions + Short Mobile "HIRE ME" CTA + Approved Apple Hamburger-to-X */}
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 border border-white/25 px-3 py-1.5 font-condensed text-xs font-semibold uppercase tracking-[0.12em] text-white/90 transition-colors hover:border-signal hover:text-signal sm:inline-flex"
            >
              <FileDown className="h-3.5 w-3.5" />
              CV
            </a>

            {/* Desktop Primary CTA */}
            <a
              href="/#contact"
              onClick={() => triggerHaptic(10)}
              className={`hidden px-4 py-2 font-condensed text-xs font-bold uppercase tracking-[0.12em] transition-all hover:-translate-y-0.5 sm:inline-flex ${
                pathname === "/" && activeId === "contact"
                  ? "bg-white text-charcoal ring-2 ring-signal"
                  : "bg-signal text-charcoal hover:bg-white"
              }`}
            >
              Start a Project
            </a>

            {/* Compact Mobile CTA ("HIRE ME") — Clean, balanced on 320px–430px */}
            <a
              href="/#contact"
              onClick={() => {
                triggerHaptic(10);
                setOpen(false);
              }}
              className="inline-flex min-h-[36px] items-center justify-center bg-signal px-3 py-1.5 font-condensed text-[11px] font-bold uppercase tracking-[0.12em] text-charcoal transition-transform active:scale-95 sm:hidden"
            >
              Hire Me
            </a>

            {/* Approved Apple-Inspired Hamburger-to-X Toggle */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setOpen((v) => !v);
              }}
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
              aria-controls="mobile-studio-menu"
              className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/80 focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal active:scale-95 lg:hidden ${
                open
                  ? "border-white/25 bg-white/[0.14]"
                  : "border-white/[0.16] bg-white/[0.06] hover:border-white/30 hover:bg-white/[0.11]"
              }`}
            >
              <span className="relative block h-4 w-[18px]" aria-hidden="true">
                <span
                  className={`absolute inset-0 m-auto block h-[1.5px] w-[18px] origin-center rounded-full transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    open
                      ? "translate-y-0 rotate-45 bg-signal"
                      : "-translate-y-[5.5px] rotate-0 bg-white"
                  }`}
                />
                <span
                  className={`absolute inset-0 m-auto block h-[1.5px] w-[18px] origin-center rounded-full bg-white transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    open ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                  }`}
                />
                <span
                  className={`absolute inset-0 m-auto block h-[1.5px] w-[18px] origin-center rounded-full transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    open
                      ? "translate-y-0 -rotate-45 bg-signal"
                      : "translate-y-[5.5px] rotate-0 bg-white"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>
      {/* Spacer matching fixed header height so content never sits underneath */}
      <div className="h-[60px] sm:h-[68px]" aria-hidden="true" />

      {/* Subtle Apple-Style Frosted Backdrop */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden={!open}
        className={`fixed inset-0 z-[55] bg-[#0b0f16]/45 backdrop-blur-sm transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Approved Apple-Inspired Minimal Liquid-Glass Floating Sheet (All 10 Destinations) */}
      <aside
        id="mobile-studio-menu"
        aria-label="Mobile Menu"
        aria-hidden={!open}
        className={`fixed right-3 top-[68px] bottom-3 z-[60] flex w-[calc(100vw-24px)] max-w-[330px] flex-col justify-between overflow-hidden rounded-[22px] border border-white/[0.16] bg-[#141a22]/74 p-4 text-white shadow-[0_24px_60px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl backdrop-saturate-150 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:top-[76px] lg:hidden ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-3 scale-[0.97] opacity-0"
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="mb-2 flex items-center justify-between px-2 pt-0.5 pb-1.5">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">
              Navigation
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
              ESC
            </span>
          </div>

          {/* Clean Scrollable Grouped Navigation List */}
          <nav className="no-scrollbar flex flex-1 flex-col divide-y divide-white/[0.07] overflow-y-auto rounded-2xl border border-white/[0.08] bg-white/[0.03]">
            {MOBILE_NAV_LINKS.map((item, idx) => {
              const isActive = pathname === "/" && activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    triggerHaptic(8);
                    setOpen(false);
                  }}
                  style={{ transitionDelay: open ? `${idx * 20}ms` : "0ms" }}
                  className={`flex min-h-[44px] items-center justify-between px-4 py-2.5 transition-[background-color,color,transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/[0.06] active:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal/70 ${
                    open ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
                        isActive ? "bg-signal" : "bg-white/25"
                      }`}
                    />
                    <span
                      className={`font-sans text-[14px] font-medium tracking-[-0.01em] transition-colors ${
                        isActive ? "text-signal" : "text-white/90"
                      }`}
                    >
                      {item.label}
                    </span>
                  </span>
                  <span
                    className={`font-mono text-[10px] tracking-wider ${
                      isActive ? "text-signal" : "text-white/35"
                    }`}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Minimal Bottom Action Dock (Start a Project + Download CV) */}
        <div className="mt-3 space-y-2">
          <a
            href="/#contact"
            onClick={() => {
              triggerHaptic(10);
              setOpen(false);
            }}
            className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-signal px-4 font-condensed text-sm font-bold uppercase tracking-[0.14em] text-charcoal transition-[background-color,transform] duration-200 hover:bg-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Start a Project
          </a>
          <a
            href={cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.05] px-4 font-sans text-xs font-medium tracking-wide text-white/85 transition-[background-color,border-color,transform] duration-200 hover:border-white/25 hover:bg-white/[0.09] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70"
          >
            <FileDown className="h-3.5 w-3.5 text-signal" />
            Download CV (PDF)
          </a>
        </div>
      </aside>
    </>
  );
}
