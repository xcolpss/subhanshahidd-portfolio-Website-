"use client";

import { useState } from "react";
import Image from "next/image";
import { FileDown, ChevronDown } from "lucide-react";
import type { ExperienceItem, SkillItem } from "@/lib/types";
import { EditorialSectionHeader } from "@/components/ui/DirectorMarks";

export default function TimelineAndToolkit({
  experience,
  education,
  skills,
  cvUrl,
}: {
  experience: ExperienceItem[];
  education: ExperienceItem[];
  skills: SkillItem[];
  cvUrl: string;
}) {
  const [openId, setOpenId] = useState<string | null>(experience[0]?.id || null);

  return (
    <section
      id="timeline"
      className="scroll-mt-20 border-b border-rule-strong bg-paper-alt/55 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <EditorialSectionHeader
          index="06"
          kicker="Background & Software"
          title="TIMELINE &"
          accentWord="TOOLKIT."
          subtitle="Commercial and studio production since 2016 — click any entry to expand details."
          rightSlot={
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-ink bg-paper-card px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-ink shadow-hard transition-transform hover:-translate-y-0.5 hover:bg-cobalt hover:text-white"
            >
              <FileDown className="h-4 w-4" />
              Download CV (PDF)
            </a>
          }
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Interactive Expandable Experience Timeline */}
          <div className="lg:col-span-7">
            <div className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-cobalt">
              01 / Professional Experience (Since 2016)
            </div>

            <div className="divide-y divide-rule border border-rule-strong bg-paper-card">
              {experience.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-paper"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-semibold text-coral">
                          {item.period}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">
                          {item.title}
                        </h3>
                        <div className="mt-0.5 font-mono text-xs text-ink-muted">
                          {item.organization}
                        </div>
                      </div>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-cobalt" : ""
                        }`}
                      />
                    </button>

                    {isOpen && item.summary && (
                      <div className="border-t border-rule bg-paper px-5 py-4 text-sm leading-relaxed text-ink-muted">
                        {item.summary}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Education Strip */}
            <div className="mt-8">
              <div className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-cobalt">
                02 / Education
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {education.map((edu) => (
                  <div
                    key={edu.id}
                    className="border border-rule-strong bg-paper-card p-4"
                  >
                    <div className="font-mono text-xs font-semibold text-sage">
                      {edu.period}
                    </div>
                    <div className="mt-1 font-display text-base font-bold text-ink">
                      {edu.title}
                    </div>
                    <div className="font-mono text-xs text-ink-muted">
                      {edu.organization}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Retro-Technical Software Toolkit */}
          <div className="lg:col-span-5">
            <div className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-cobalt">
              03 / Production Pipeline &amp; Software
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {skills.map((skill, idx) => (
                <div
                  key={skill.id}
                  className="group flex items-center justify-between gap-3 border border-rule-strong bg-paper-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:shadow-hard-cobalt"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-rule-strong bg-paper p-1.5">
                      {skill.icon_url ? (
                        <Image
                          src={skill.icon_url}
                          alt={skill.name}
                          width={32}
                          height={32}
                          className="h-8 w-8 object-contain"
                        />
                      ) : (
                        <span className="font-mono text-xs font-bold text-cobalt">
                          {skill.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-display text-sm font-bold text-ink">
                        {skill.name}
                      </div>
                      <div className="truncate font-mono text-xs text-ink-muted">
                        {skill.discipline}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-ink-muted">
                    T0{idx + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
