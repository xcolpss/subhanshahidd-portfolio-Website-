"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { FileDown, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { ExperienceItem, SkillItem } from "@/lib/types";
import { EditorialSectionHeader } from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";
import SwipeRail from "./SwipeRail";

const DISCIPLINE_TABS = [
  { key: "all", label: "All Tools", focal: "24–85mm" },
  { key: "editing", label: "Editing & Color", focal: "35mm" },
  { key: "3d", label: "3D & CGI", focal: "50mm" },
  { key: "vfx", label: "VFX & Motion", focal: "65mm" },
  { key: "design", label: "Photo & Design", focal: "85mm" },
] as const;

type TabKey = (typeof DISCIPLINE_TABS)[number]["key"];

const PIPELINE_STAGES = [
  {
    num: "01",
    title: "Discovery",
    detail: "Understand your content, goals, references & expectations",
  },
  {
    num: "02",
    title: "Scope & Planning",
    detail: "Agree on deliverables, custom budget, timeline & cadence",
  },
  {
    num: "03",
    title: "Production",
    detail: "Execute editing, CGI/VFX or design with full ownership",
  },
  {
    num: "04",
    title: "Review",
    detail: "Share progress cuts and complete agreed feedback & revisions",
  },
  {
    num: "05",
    title: "Delivery",
    detail: "Deliver final approved masters formatted for your channels",
  },
  {
    num: "06",
    title: "Ongoing Support",
    detail: "Continue seamlessly on weekly or monthly production schedules",
  },
];

function getBrandStyle(name: string): {
  color: string;
  badge: string;
  glow: string;
} {
  const n = name.toLowerCase();
  if (n.includes("blender")) {
    return { color: "#EA7600", badge: "3D / SIM", glow: "rgba(234, 118, 0, 0.22)" };
  }
  if (n.includes("photoshop")) {
    return { color: "#31A8FF", badge: "RETOUCH", glow: "rgba(49, 168, 255, 0.22)" };
  }
  if (n.includes("after")) {
    return { color: "#9999FF", badge: "VFX / COMP", glow: "rgba(153, 153, 255, 0.24)" };
  }
  if (n.includes("premiere")) {
    return { color: "#EA77FF", badge: "EDITORIAL", glow: "rgba(234, 119, 255, 0.22)" };
  }
  if (n.includes("davinci")) {
    return { color: "#FF5C5C", badge: "COLOR", glow: "rgba(255, 92, 92, 0.22)" };
  }
  if (n.includes("unreal")) {
    return { color: "#087CF0", badge: "REAL-TIME", glow: "rgba(8, 124, 240, 0.28)" };
  }
  return { color: "#FFD600", badge: "TOOL", glow: "rgba(255, 214, 0, 0.2)" };
}

function matchesDiscipline(skill: SkillItem, tab: TabKey): boolean {
  if (tab === "all") return true;
  const text = `${skill.name} ${skill.discipline}`.toLowerCase();
  if (tab === "editing") return text.includes("premiere") || text.includes("davinci") || text.includes("edit") || text.includes("color");
  if (tab === "3d") return text.includes("blender") || text.includes("unreal") || text.includes("3d");
  if (tab === "vfx") return text.includes("after") || text.includes("unreal") || text.includes("vfx");
  if (tab === "design") return text.includes("photoshop") || text.includes("retouch") || text.includes("design");
  return true;
}

export default function CameraToolkit({
  skills,
  experience,
  education,
  cvUrl,
}: {
  skills: SkillItem[];
  experience: ExperienceItem[];
  education: ExperienceItem[];
  cvUrl: string;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const skillsRailRef = useRef<HTMLDivElement>(null);
  const workflowRailRef = useRef<HTMLDivElement>(null);
  const creditsRailRef = useRef<HTMLDivElement>(null);

  const visibleSkills = useMemo(
    () => skills.filter((s) => matchesDiscipline(s, activeTab)),
    [skills, activeTab]
  );

  function nudgeRail(ref: React.RefObject<HTMLDivElement>, dir: -1 | 1) {
    triggerHaptic(6);
    ref.current?.scrollBy({ left: dir * 220, behavior: "smooth" });
  }

  return (
    <section
      id="toolkit"
      className="scroll-mt-20 border-b-2 border-charcoal bg-charcoal py-10 text-white tech-grid-dark sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <EditorialSectionHeader
          index="09"
          kicker="Production Process & Gear"
          title="HOW I WORK &"
          accentWord="TOOLKIT."
          subtitle="A clear six-stage workflow backed by industry-standard editing, 3D/CGI, VFX, and design tools active since 2016."
          dark
          rightSlot={
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border-2 border-signal bg-signal px-4 py-2 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-charcoal transition-colors hover:bg-white"
            >
              <FileDown className="h-4 w-4" />
              Download CV (PDF)
            </a>
          }
        />

        {/* Discipline Filter Tabs */}
        <SwipeRail className="mb-5 flex gap-2 pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {DISCIPLINE_TABS.map((tab) => {
            const active = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setActiveTab(tab.key);
                }}
                className={`shrink-0 border px-3.5 py-2 font-condensed text-xs font-bold uppercase tracking-[0.12em] transition-all ${
                  active
                    ? "border-signal bg-signal text-charcoal"
                    : "border-white/20 bg-charcoal-soft text-white/80 hover:border-electric hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`ml-2 font-mono text-[10px] ${
                    active ? "text-charcoal/70" : "text-electric"
                  }`}
                >
                  {tab.focal}
                </span>
              </button>
            );
          })}
        </SwipeRail>

        {/* Mobile Swipe Hint for Software Stack */}
        <div className="mb-2.5 flex items-center justify-between gap-2 sm:hidden">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/60">
            Swipe ← → • {visibleSkills.length} Tools
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => nudgeRail(skillsRailRef, -1)}
              aria-label="Previous tool"
              className="flex h-7 w-7 items-center justify-center border border-white/25 bg-charcoal-soft text-white active:border-signal active:text-signal"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => nudgeRail(skillsRailRef, 1)}
              aria-label="Next tool"
              className="flex h-7 w-7 items-center justify-center border border-white/25 bg-charcoal-soft text-white active:border-signal active:text-signal"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Brand-Colored Software Cards (Irrelevant apps disappear completely!) */}
        <SwipeRail
          key={activeTab}
          ref={skillsRailRef}
          className="animate-panel-enter flex gap-3 pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-6"
        >
          {visibleSkills.map((skill) => {
            const brand = getBrandStyle(skill.name);
            return (
              <div
                key={skill.id}
                style={{
                  borderTopColor: brand.color,
                }}
                className="group relative flex w-[46vw] max-w-[175px] shrink-0 snap-start select-none flex-col items-center justify-between overflow-hidden border border-white/15 border-t-[3px] bg-charcoal-soft p-4 text-center transition-all duration-300 hover:-translate-y-1.5 active:scale-[0.97] active:border-signal sm:w-auto sm:max-w-none"
              >
                {/* Brand Hover Glow */}
                <div
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(circle at 50% 35%, ${brand.glow}, transparent 72%)`,
                  }}
                  className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-300 group-hover:opacity-100"
                />

                <span
                  style={{ color: brand.color }}
                  className="relative z-10 font-mono text-[9px] font-semibold uppercase tracking-[0.16em]"
                >
                  {brand.badge}
                </span>

                <div className="relative z-10 my-3 flex h-12 w-12 items-center justify-center rounded-sm bg-white/5 p-2 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  {skill.icon_url ? (
                    <Image
                      src={skill.icon_url}
                      alt={skill.name}
                      width={38}
                      height={38}
                      draggable={false}
                      className="h-9 w-9 select-none object-contain"
                    />
                  ) : (
                    <span
                      style={{ color: brand.color }}
                      className="font-mono text-xs font-bold"
                    >
                      {skill.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="relative z-10">
                  <div className="font-condensed text-sm font-bold uppercase tracking-wide text-white">
                    {skill.name}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-white/60">
                    {skill.discipline}
                  </div>
                </div>
              </div>
            );
          })}
        </SwipeRail>

        {/* 6-Stage Client Production Workflow */}
        <div className="mt-8 border-t border-white/15 pt-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-signal">
              PRODUCTION WORKFLOW // DISCOVERY TO ONGOING SUPPORT
            </div>
            <div className="flex items-center gap-1.5 sm:hidden">
              <button
                type="button"
                onClick={() => nudgeRail(workflowRailRef, -1)}
                aria-label="Previous workflow stage"
                className="flex h-7 w-7 items-center justify-center border border-white/25 bg-charcoal-soft text-white active:border-signal active:text-signal"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => nudgeRail(workflowRailRef, 1)}
                aria-label="Next workflow stage"
                className="flex h-7 w-7 items-center justify-center border border-white/25 bg-charcoal-soft text-white active:border-signal active:text-signal"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <SwipeRail
            ref={workflowRailRef}
            className="flex gap-3 pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3"
          >
            {PIPELINE_STAGES.map((stage, i) => (
              <div
                key={stage.num}
                className="group relative flex w-[72vw] max-w-[235px] shrink-0 snap-start select-none flex-col justify-between overflow-hidden border border-white/15 bg-charcoal-soft p-4 transition-all duration-300 hover:-translate-y-1 hover:border-signal hover:bg-charcoal hover:shadow-[0_12px_24px_rgba(0,0,0,0.4)] active:scale-[0.98] active:border-signal sm:w-auto sm:max-w-none"
              >
                {/* Animated Signal Yellow Progress Bar on Hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-signal transition-transform duration-300 group-hover:scale-x-100"
                />

                <div className="flex items-center justify-between">
                  <span className="bg-electric px-2 py-0.5 font-mono text-[10px] font-semibold text-white transition-colors duration-300 group-hover:bg-signal group-hover:text-charcoal">
                    STAGE {stage.num}
                  </span>
                  {i < PIPELINE_STAGES.length - 1 ? (
                    <ArrowRight className="h-3.5 w-3.5 text-signal/70 transition-all duration-300 group-hover:translate-x-1.5 group-hover:text-signal" />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-signal/60 transition-all duration-300 group-hover:scale-125 group-hover:bg-signal group-hover:shadow-[0_0_8px_#FFD600]" />
                  )}
                </div>
                <div className="mt-3 font-display text-lg font-extrabold italic uppercase text-white transition-colors duration-200 group-hover:text-signal">
                  {stage.title}
                </div>
                <p className="mt-1 text-xs text-white/70 transition-colors duration-200 group-hover:text-white/90">
                  {stage.detail}
                </p>
              </div>
            ))}
          </SwipeRail>
        </div>

        {/* Compact Production-Annotated Studio Experience (2016–Present) + Education */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/15 pt-5 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="font-mono text-[11px] uppercase tracking-wider text-signal">
                ● PRODUCTION CREDITS &amp; EXPERIENCE (2016 – PRESENT)
              </div>
              <div className="flex items-center gap-1.5 sm:hidden">
                <button
                  type="button"
                  onClick={() => nudgeRail(creditsRailRef, -1)}
                  aria-label="Previous credit"
                  className="flex h-7 w-7 items-center justify-center border border-white/25 bg-charcoal-soft text-white active:border-signal active:text-signal"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => nudgeRail(creditsRailRef, 1)}
                  aria-label="Next credit"
                  className="flex h-7 w-7 items-center justify-center border border-white/25 bg-charcoal-soft text-white active:border-signal active:text-signal"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <SwipeRail
              ref={creditsRailRef}
              className="flex gap-2.5 pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible"
            >
              {experience.map((exp) => (
                <div
                  key={exp.id}
                  className="group relative w-[72vw] max-w-[235px] shrink-0 snap-start select-none border border-white/15 border-l-2 border-l-signal bg-charcoal-soft px-3.5 py-3 transition-all duration-300 hover:-translate-y-1 hover:border-signal hover:bg-charcoal hover:shadow-[0_10px_20px_rgba(0,0,0,0.35)] active:scale-[0.98] active:border-signal sm:w-auto sm:max-w-none"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold text-signal">
                      {exp.period}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-signal/60 transition-all duration-300 group-hover:scale-125 group-hover:bg-signal group-hover:shadow-[0_0_10px_#FFD600]"
                    />
                  </div>
                  <div className="mt-1 font-condensed text-sm font-bold uppercase text-white transition-colors duration-200 group-hover:text-signal">
                    {exp.title}
                  </div>
                  <div className="font-mono text-[10px] text-white/65 transition-colors duration-200 group-hover:text-white/90">
                    {exp.organization}
                  </div>
                </div>
              ))}
            </SwipeRail>
          </div>

          <div className="lg:col-span-4">
            <div className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-electric">
              EDUCATION
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {education.map((edu) => (
                <div
                  key={edu.id}
                  className="group border border-white/15 border-l-2 border-l-electric bg-charcoal-soft px-3 py-3 transition-all duration-300 hover:-translate-y-1 hover:border-electric hover:bg-charcoal"
                >
                  <div className="font-mono text-[10px] text-signal">{edu.period}</div>
                  <div className="mt-1 font-condensed text-sm font-bold uppercase text-white transition-colors group-hover:text-electric">
                    {edu.title}
                  </div>
                  <div className="font-mono text-[10px] text-white/65 group-hover:text-white/85">
                    {edu.organization}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
