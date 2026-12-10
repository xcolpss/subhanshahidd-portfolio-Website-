"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { EditorialSectionHeader } from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";

const FAQS = [
  {
    q: "What services do you offer?",
    a: "Primary services include long-form video editing (YouTube, documentary, talking-head, podcasts, interviews, and educational series), ongoing channel production support, scoped short-form video editing, YouTube thumbnails, and graphic/Photoshop design. Specialized capabilities also include 3D/CGI, VFX, Unreal Engine environment creation, and cinematic post-production.",
  },
  {
    q: "Do you work with international clients?",
    a: "Yes. Subhan regularly collaborates with YouTube creators, agencies, production companies, and businesses across the United States, United Kingdom, Canada, United Arab Emirates, and worldwide with clear remote workflows and reliable communication.",
  },
  {
    q: "Can I hire you for ongoing monthly work?",
    a: "Yes. Ongoing monthly creative partnerships are a core focus—ideal for creators, channels, and brands who want one dependable creative partner familiar with their style, pacing, and publishing schedule.",
  },
  {
    q: "Do you work with weekly production budgets?",
    a: "Yes. Flexible weekly production arrangements are available for clients with regular weekly uploads or deliverables who prefer a predictable weekly budget.",
  },
  {
    q: "Can you edit both short-form and long-form content?",
    a: "Yes. Long-form video editing is the main specialty, and short-form edits (Reels, Shorts, TikToks, promotional clips, and repurposed long-form highlights) are available when the scope and budget align cleanly with the production goals.",
  },
  {
    q: "Can you support multiple creative disciplines?",
    a: "Yes. Because Subhan works across video editing, 3D/CGI, Unreal Engine VFX, Photoshop, and YouTube thumbnails, you can combine multiple creative needs under one consistent lead instead of coordinating several separate freelancers.",
  },
  {
    q: "How is project pricing determined?",
    a: "All pricing is custom-quoted based on project complexity, deliverables, production cadence, and timeline. Weekly, monthly, and individual project arrangements are all available—share your brief to receive a tailored proposal.",
  },
  {
    q: "How do revisions work?",
    a: "Review and revision stages are agreed upon clearly during scope planning before production begins, ensuring structured feedback and smooth final delivery without guesswork.",
  },
  {
    q: "How do I start a project?",
    a: "Complete the project inquiry brief below (or reach out via email or WhatsApp) with your project type, preferred collaboration model, and reference links. Subhan will review your brief and follow up to align on scope and next steps.",
  },
  {
    q: "What information do you need before providing a quote?",
    a: "Helpful details include your project type, expected deliverables, whether you need one-time or recurring weekly/monthly support, approximate budget range, target deadline, and 1–2 reference links showing the style or quality you are aiming for.",
  },
];

export default function FaqSection() {
  // All answers collapsed initially for a compact, scannable layout
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <section
      id="faq"
      className="scroll-mt-20 border-b-2 border-charcoal bg-offwhite-alt/70 py-8 sm:py-12"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <EditorialSectionHeader
          index="10"
          kicker="Working Together"
          title="FREQUENTLY ASKED"
          accentWord="QUESTIONS."
          subtitle="Quick answers on ongoing partnerships, international collaboration, pricing, and workflow."
        />

        <div className="divide-y divide-charcoal/15 border border-charcoal/25 bg-white shadow-editorial">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => {
                    triggerHaptic(6);
                    setOpenIdx(isOpen ? null : idx);
                  }}
                  className="flex min-h-[46px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-offwhite/70 active:bg-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-electric sm:px-5 sm:py-3"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="shrink-0 font-mono text-[10px] font-semibold text-electric">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-sans text-[13.5px] font-semibold leading-snug text-charcoal sm:text-[15px]">
                      {item.q}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-charcoal/70 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-electric" : ""
                    }`}
                  />
                </button>
                <div
                  id={panelId}
                  role="region"
                  hidden={!isOpen}
                  className="border-t border-charcoal/10 bg-offwhite/45 px-3.5 py-3 pl-9 text-[13px] leading-relaxed text-ink-muted sm:px-5 sm:pl-12 sm:text-sm"
                >
                  {item.a}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
