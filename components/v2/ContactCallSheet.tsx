"use client";

import { useEffect, useState } from "react";
import {
  Send,
  MessageCircle,
  Mail,
  CheckCircle2,
  AlertCircle,
  Globe,
  ChevronDown,
} from "lucide-react";
import type { SiteProfile } from "@/lib/types";
import { EditorialSectionHeader } from "@/components/ui/DirectorMarks";
import { triggerHaptic } from "@/lib/haptics";

const PROJECT_TYPES = [
  "Long-form video editing",
  "Short-form video editing",
  "CGI / 3D",
  "VFX / Unreal Engine",
  "Film / cinematic production",
  "Graphic design / photo editing",
  "YouTube thumbnails",
  "Multiple services",
  "Other",
] as const;

const COLLABORATION_TYPES = [
  "Not sure yet",
  "Weekly production",
  "Monthly partnership",
  "One-time project",
  "Long-term production support",
] as const;

const BUDGET_OPTIONS = [
  "Open to discussing budget",
  "Custom budget",
  "Under $500",
  "$500 – $1,500",
  "$1,500 – $3,000",
  "$3,000+",
] as const;

export default function ContactCallSheet({ profile }: { profile: SiteProfile }) {
  // 4 Primary visible fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState<string>(PROJECT_TYPES[0]);
  const [message, setMessage] = useState("");

  // Optional collapsible details
  const [showOptional, setShowOptional] = useState(false);
  const [company, setCompany] = useState("");
  const [country, setCountry] = useState("");
  const [collaborationType, setCollaborationType] = useState<string>(
    COLLABORATION_TYPES[0]
  );
  const [deliverables, setDeliverables] = useState("");
  const [budget, setBudget] = useState<string>(BUDGET_OPTIONS[0]);
  const [deadline, setDeadline] = useState("");
  const [referenceLinks, setReferenceLinks] = useState("");

  const [hp, setHp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Sync pre-selected service or collaboration model from Services / Partnership CTAs
  useEffect(() => {
    const onSelect = (ev: Event) => {
      const detail = (
        ev as CustomEvent<{ projectType?: string; collaborationType?: string }>
      ).detail;
      if (detail?.projectType) setService(detail.projectType);
      if (detail?.collaborationType) setCollaborationType(detail.collaborationType);
    };
    window.addEventListener("studio:select-inquiry", onSelect);
    return () => window.removeEventListener("studio:select-inquiry", onSelect);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    triggerHaptic(12);
    setSubmitting(true);
    setFeedback(null);

    const trimmedName = name.trim();
    const [firstName, ...restName] = trimmedName.split(/\s+/);
    const lastName = restName.join(" ");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName || trimmedName,
          lastName,
          email,
          company,
          country,
          service,
          collaborationType,
          deliverables,
          budget,
          deadline,
          referenceLinks,
          message,
          hp,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Could not submit your project brief.");
      }
      setFeedback({
        type: "success",
        text: "Project brief received! Subhan will review your message and follow up shortly.",
      });
      setName("");
      setEmail("");
      setCompany("");
      setCountry("");
      setDeliverables("");
      setDeadline("");
      setReferenceLinks("");
      setMessage("");
    } catch (err) {
      // Preserve all entered form data on recoverable errors
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleWhatsApp() {
    triggerHaptic(10);
    const text = [
      `Hi Subhan, I'm ${name || "reaching out"}${company ? ` (${company})` : ""}.`,
      `Need: ${service}.`,
      collaborationType !== "Not sure yet" ? `Arrangement: ${collaborationType}.` : "",
      message ? `Details: ${message}` : "",
    ]
      .filter(Boolean)
      .join(" ");
    const base = profile.whatsapp_url.split("?")[0];
    window.open(
      `${base}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const hasPreselectedCollab = collaborationType !== "Not sure yet";

  return (
    <section id="contact" className="scroll-mt-20 bg-offwhite py-8 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <EditorialSectionHeader
          index="11"
          kicker="Production Call Sheet"
          title="START A"
          accentWord="PROJECT."
          subtitle="Send a quick note about what you need—add extra project details only if you want."
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left 4 cols: Compact Direct Production Desk */}
          <div className="flex flex-col justify-between border-2 border-charcoal bg-charcoal p-5 text-white shadow-hard sm:p-6 lg:col-span-4">
            <div>
              <span className="inline-flex items-center gap-2 bg-signal px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-charcoal">
                <span className="h-1.5 w-1.5 rounded-full bg-charcoal" />
                OPEN FOR NEW PARTNERS
              </span>

              <h3 className="mt-3 font-display text-2xl font-extrabold italic uppercase text-white sm:text-3xl">
                Direct Production Desk
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                Weekly, monthly, or project-based support for creators, agencies,
                and businesses worldwide.
              </p>

              <div className="mt-4 flex items-center gap-2 border border-white/15 bg-charcoal-soft px-3 py-2 font-mono text-[11px] text-white/85">
                <Globe className="h-3.5 w-3.5 shrink-0 text-electric" />
                <span>US • UK • Canada • UAE • Worldwide</span>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-white/15 pt-4 font-mono text-xs">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-2.5 text-white transition-colors hover:text-signal"
                >
                  <Mail className="h-4 w-4 shrink-0 text-signal" />
                  <span className="break-all">{profile.email}</span>
                </a>
                <a
                  href={profile.whatsapp_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-white transition-colors hover:text-signal"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-electric" />
                  <span>WhatsApp: {profile.phone}</span>
                </a>
              </div>
            </div>

            <div className="mt-6 border-t border-white/15 pt-3.5 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-white/70">
              Verified:{" "}
              <a
                href={profile.upwork_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-signal hover:underline"
              >
                Upwork ↗
              </a>{" "}
              &bull;{" "}
              <a
                href={profile.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-signal hover:underline"
              >
                Instagram ↗
              </a>
            </div>
          </div>

          {/* Right 8 cols: Low-Friction 4-Field Primary Form + Collapsible Optional Details */}
          <form
            onSubmit={handleSubmit}
            className="border-2 border-charcoal bg-white p-4 shadow-hard-blue sm:p-6 lg:col-span-8"
          >
            {/* Honeypot spam protection */}
            <input
              type="text"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            {/* Primary 4 Fields (Balanced 2-col on desktop, compact 1-col on mobile) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="inq-name"
                  className="mb-1 block font-mono text-[11px] font-semibold uppercase text-charcoal"
                >
                  Your Name *
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full border border-charcoal/30 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none transition-colors focus:border-electric focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="inq-email"
                  className="mb-1 block font-mono text-[11px] font-semibold uppercase text-charcoal"
                >
                  Email Address *
                </label>
                <input
                  id="inq-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@channel-or-company.com"
                  className="w-full border border-charcoal/30 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none transition-colors focus:border-electric focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="inq-service"
                  className="mb-1 block font-mono text-[11px] font-semibold uppercase text-charcoal"
                >
                  What Do You Need? *
                </label>
                <select
                  id="inq-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full border border-charcoal/30 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none transition-colors focus:border-electric focus:bg-white"
                >
                  {PROJECT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="inq-message"
                  className="mb-1 block font-mono text-[11px] font-semibold uppercase text-charcoal"
                >
                  Tell Me About Your Project *
                </label>
                <textarea
                  id="inq-message"
                  rows={3}
                  required
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share what you're creating, your goals, and whether you need one-time or ongoing support..."
                  className="w-full border border-charcoal/30 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none transition-colors focus:border-electric focus:bg-white"
                />
              </div>
            </div>

            {/* Collapsible Optional Qualification Details */}
            <div className="mt-3.5 border border-charcoal/20 bg-offwhite/60">
              <button
                type="button"
                aria-expanded={showOptional}
                aria-controls="optional-project-details"
                onClick={() => {
                  triggerHaptic(6);
                  setShowOptional((v) => !v);
                }}
                className="flex min-h-[42px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors hover:bg-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-electric"
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-charcoal">
                    Additional Project Details (Optional)
                  </span>
                  {hasPreselectedCollab && (
                    <span className="bg-signal px-1.5 py-0.5 font-mono text-[10px] font-semibold text-charcoal">
                      {collaborationType}
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-charcoal/70 transition-transform duration-200 ${
                    showOptional ? "rotate-180 text-electric" : ""
                  }`}
                />
              </button>

              <div
                id="optional-project-details"
                hidden={!showOptional}
                className="border-t border-charcoal/15 bg-white p-3.5 sm:p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inq-collab"
                      className="mb-1 block font-mono text-[10px] font-semibold uppercase text-ink-muted"
                    >
                      Collaboration Type
                    </label>
                    <select
                      id="inq-collab"
                      value={collaborationType}
                      onChange={(e) => setCollaborationType(e.target.value)}
                      className="w-full border border-charcoal/25 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none focus:border-electric focus:bg-white"
                    >
                      {COLLABORATION_TYPES.map((collab) => (
                        <option key={collab} value={collab}>
                          {collab}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inq-budget"
                      className="mb-1 block font-mono text-[10px] font-semibold uppercase text-ink-muted"
                    >
                      Approximate Budget
                    </label>
                    <select
                      id="inq-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full border border-charcoal/25 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none focus:border-electric focus:bg-white"
                    >
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inq-company"
                      className="mb-1 block font-mono text-[10px] font-semibold uppercase text-ink-muted"
                    >
                      Company / Channel
                    </label>
                    <input
                      id="inq-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Channel, brand, or agency"
                      className="w-full border border-charcoal/25 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none focus:border-electric focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-country"
                      className="mb-1 block font-mono text-[10px] font-semibold uppercase text-ink-muted"
                    >
                      Country
                    </label>
                    <input
                      id="inq-country"
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="US, UK, Canada, UAE..."
                      className="w-full border border-charcoal/25 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none focus:border-electric focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-deliverables"
                      className="mb-1 block font-mono text-[10px] font-semibold uppercase text-ink-muted"
                    >
                      Expected Deliverables
                    </label>
                    <input
                      id="inq-deliverables"
                      type="text"
                      value={deliverables}
                      onChange={(e) => setDeliverables(e.target.value)}
                      placeholder="e.g. 2 long-form videos/week"
                      className="w-full border border-charcoal/25 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none focus:border-electric focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-deadline"
                      className="mb-1 block font-mono text-[10px] font-semibold uppercase text-ink-muted"
                    >
                      Expected Deadline
                    </label>
                    <input
                      id="inq-deadline"
                      type="text"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      placeholder="e.g. Ongoing weekly, next 2 weeks"
                      className="w-full border border-charcoal/25 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none focus:border-electric focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="inq-references"
                      className="mb-1 block font-mono text-[10px] font-semibold uppercase text-ink-muted"
                    >
                      Reference Links
                    </label>
                    <input
                      id="inq-references"
                      type="text"
                      value={referenceLinks}
                      onChange={(e) => setReferenceLinks(e.target.value)}
                      placeholder="YouTube channel, Drive, or style links"
                      className="w-full border border-charcoal/25 bg-offwhite px-3 py-2 text-sm text-charcoal outline-none focus:border-electric focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            {feedback && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-3.5 flex items-center gap-2 border-2 px-3.5 py-2.5 text-xs font-semibold ${
                  feedback.type === "success"
                    ? "border-electric bg-electric/10 text-electric"
                    : "border-red-600 bg-red-50 text-red-700"
                }`}
              >
                {feedback.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border-2 border-charcoal bg-signal px-5 py-2.5 font-condensed text-sm font-bold uppercase tracking-[0.14em] text-charcoal shadow-hard transition-all hover:-translate-y-0.5 hover:bg-electric hover:text-white active:translate-y-0 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Sending..." : "Start a Project"}
              </button>
              <button
                type="button"
                onClick={handleWhatsApp}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-charcoal bg-offwhite px-4 py-2.5 font-condensed text-sm font-bold uppercase tracking-[0.12em] text-charcoal transition-colors hover:bg-charcoal hover:text-signal"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
