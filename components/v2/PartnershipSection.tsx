"use client";

import { ArrowUpRight, CalendarClock, Repeat, Sparkles, Check } from "lucide-react";
import { EditorialSectionHeader } from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";
import SwipeRail from "./SwipeRail";

const MODELS = [
  {
    id: "weekly",
    badge: "RECURRING WEEKLY",
    title: "Weekly Production Support",
    collaborationType: "Weekly production",
    summary:
      "Consistent weekly production on a predictable budget for creators and channels.",
    highlights: [
      "Reserved weekly editing & production slot",
      "Consistent pacing without re-briefing",
    ],
    cta: "Discuss Weekly Support",
    icon: CalendarClock,
    featured: false,
  },
  {
    id: "monthly",
    badge: "MOST POPULAR",
    title: "Monthly Creative Partnership",
    collaborationType: "Monthly partnership",
    summary:
      "Steady monthly video, thumbnail, and visual production under one reliable creative lead.",
    highlights: [
      "Custom monthly scope & priority scheduling",
      "Editing, thumbnails & design in one workflow",
    ],
    cta: "Discuss Monthly Partnership",
    icon: Repeat,
    featured: true,
  },
  {
    id: "project",
    badge: "PROJECT-BASED",
    title: "Dedicated Project Support",
    collaborationType: "One-time project",
    summary:
      "Tailored production for standout documentaries, commercial edits, 3D/CGI, or VFX.",
    highlights: [
      "Custom quote based on scope & complexity",
      "Clear milestones from brief to final master",
    ],
    cta: "Discuss a Project",
    icon: Sparkles,
    featured: false,
  },
];

export default function PartnershipSection() {
  function selectArrangement(collaborationType: string) {
    triggerHaptic(10);
    window.dispatchEvent(
      new CustomEvent("studio:select-inquiry", {
        detail: { collaborationType },
      })
    );
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <section
      id="partnerships"
      className="scroll-mt-20 border-b-2 border-charcoal bg-offwhite py-8 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <EditorialSectionHeader
          index="08"
          kicker="Long-Term Creative Partnerships"
          title="MORE THAN A"
          accentWord="ONE-TIME PROJECT."
          subtitle="Flexible weekly, monthly, or project-based support tailored to your content cadence."
        />

        {/* Compact Partnership Cards — Native SwipeRail on Mobile, 3-Column Grid on Desktop */}
        <SwipeRail className="flex gap-3 pb-1 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:pb-0">
          {MODELS.map((model) => {
            const Icon = model.icon;
            return (
              <article
                key={model.id}
                className={`group flex w-[78vw] max-w-[290px] shrink-0 select-none flex-col justify-between border-2 p-4 transition-[transform,box-shadow,border-color] duration-300 ease-out active:scale-[0.985] focus-within:ring-2 focus-within:ring-electric sm:p-5 lg:w-auto lg:max-w-none lg:hover:-translate-y-1 ${
                  model.featured
                    ? "border-charcoal bg-charcoal text-white shadow-hard active:border-signal lg:hover:border-signal lg:hover:shadow-[0_14px_30px_rgba(17,24,32,0.3)]"
                    : "border-charcoal bg-white text-charcoal shadow-editorial active:border-electric lg:hover:border-electric lg:hover:shadow-hard-blue"
                }`}
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                        model.featured
                          ? "bg-signal text-charcoal"
                          : "bg-electric/10 text-electric"
                      }`}
                    >
                      {model.badge}
                    </span>
                    <Icon
                      className={`h-4 w-4 transition-transform duration-300 group-hover:scale-110 ${
                        model.featured ? "text-signal" : "text-electric"
                      }`}
                    />
                  </div>

                  <h3 className="font-display text-xl font-extrabold italic uppercase leading-tight sm:text-2xl">
                    {model.title}
                  </h3>
                  <p
                    className={`mt-1.5 text-[13px] leading-snug ${
                      model.featured ? "text-white/80" : "text-ink-muted"
                    }`}
                  >
                    {model.summary}
                  </p>

                  <ul className="mt-3 space-y-1.5 border-t border-current/15 pt-3 text-xs">
                    {model.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            model.featured ? "text-signal" : "text-electric"
                          }`}
                        />
                        <span className={model.featured ? "text-white/90" : "text-charcoal/90"}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 border-t border-current/15 pt-3">
                  <button
                    type="button"
                    onClick={() => selectArrangement(model.collaborationType)}
                    className={`inline-flex min-h-[42px] w-full items-center justify-between border-2 px-3.5 py-2 font-condensed text-xs font-bold uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                      model.featured
                        ? "border-signal bg-signal text-charcoal hover:border-white hover:bg-white active:bg-white"
                        : "border-charcoal bg-offwhite text-charcoal hover:border-electric hover:bg-electric hover:text-white active:bg-electric active:text-white"
                    }`}
                  >
                    <span>{model.cta}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </SwipeRail>

        {/* Personal Positioning & Human-Led, AI-Assisted Craft: About Subhan */}
        <div
          id="about"
          className="mt-6 scroll-mt-24 grid grid-cols-1 items-center gap-5 border-2 border-charcoal bg-white p-5 shadow-editorial sm:p-7 lg:grid-cols-12"
        >
          <div className="lg:col-span-8">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-electric">
              ABOUT SUBHAN SHAHID // HUMAN CREATIVITY. REAL CRAFT. SMART TOOLS.
            </div>
            <h3 className="mt-1.5 font-display text-2xl font-extrabold italic uppercase text-charcoal sm:text-3xl">
              Human-Led by Default. AI-Assisted When It Makes the Work Better.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Every project is led by real creative thinking and personal
              execution—you work directly with Subhan from brief to final master,
              not an anonymous pipeline. Since 2016, I&apos;ve combined long-form
              video editing, 3D/CGI, Unreal Engine environments, VFX, and graphic
              design for clients across the US, UK, Canada, UAE, and worldwide.
              When AI tools genuinely add value, streamline a workflow, or a client
              wants them involved, I use them thoughtfully as part of the craft.
            </p>
          </div>
          <div className="flex flex-col gap-2 border-t border-charcoal/15 pt-4 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-charcoal">
              Custom Quotes • Flexible Terms
            </div>
            <p className="text-xs leading-relaxed text-ink-muted">
              Pricing is tailored to workload, complexity, and cadence—never rigid
              cookie-cutter tiers.
            </p>
            <button
              type="button"
              onClick={() => selectArrangement("Long-term production support")}
              className="mt-1 inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-charcoal bg-electric px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-charcoal active:scale-[0.98]"
            >
              Request a Tailored Proposal
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
