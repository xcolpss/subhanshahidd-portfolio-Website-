import React from "react";

export function YellowViewfinderBrackets({
  className = "",
  size = "h-5 w-5",
}: {
  className?: string;
  size?: string;
}) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      <span className={`absolute left-0 top-0 border-l-[3px] border-t-[3px] border-signal ${size}`} />
      <span className={`absolute right-0 top-0 border-r-[3px] border-t-[3px] border-signal ${size}`} />
      <span className={`absolute bottom-0 left-0 border-b-[3px] border-l-[3px] border-signal ${size}`} />
      <span className={`absolute bottom-0 right-0 border-b-[3px] border-r-[3px] border-signal ${size}`} />
    </div>
  );
}

export function YellowStrokeAccent({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 14" fill="none" className={className} aria-hidden="true">
      <path
        d="M2 10.5C58 4 148 3 218 8.5"
        stroke="#FFD600"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FilmCameraIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 28" fill="none" className={className} aria-hidden="true">
      <circle cx="10" cy="7" r="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="21" cy="7" r="5" stroke="currentColor" strokeWidth="2" />
      <rect x="4" y="12" width="22" height="13" rx="1.5" stroke="currentColor" strokeWidth="2" />
      <path d="M26 15.5L34 12V25L26 21.5V15.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="10" cy="7" r="1.5" fill="currentColor" />
      <circle cx="21" cy="7" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function EditorialSectionHeader({
  index,
  kicker,
  title,
  accentWord,
  subtitle,
  rightSlot,
  dark = false,
}: {
  index: string;
  kicker: string;
  title: string;
  accentWord?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div
      className={`mb-10 flex flex-col justify-between gap-5 border-b pb-6 md:mb-12 lg:flex-row lg:items-end ${
        dark ? "border-white/15" : "border-charcoal/20"
      }`}
    >
      <div className="max-w-2xl">
        <div className="mb-3 flex flex-wrap items-center gap-2.5 font-condensed text-xs font-bold uppercase tracking-[0.14em]">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 ${
              dark
                ? "bg-signal text-charcoal"
                : "bg-charcoal text-signal"
            }`}
          >
            SC. {index}
          </span>
          <span className="text-electric">//</span>
          <span className={dark ? "text-white/75" : "text-ink-muted"}>{kicker}</span>
        </div>
        <h2
          className={`font-display display-section uppercase ${
            dark ? "text-white" : "text-charcoal"
          }`}
        >
          {title}{" "}
          {accentWord && (
            <span className={dark ? "text-signal" : "text-electric"}>
              {accentWord}
            </span>
          )}
        </h2>
        {subtitle && (
          <p
            className={`mt-2.5 text-[15px] leading-relaxed sm:text-base ${
              dark ? "text-white/75" : "text-ink-muted"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

export function RegistrationMarks({ className = "" }: { className?: string }) {
  return <YellowViewfinderBrackets className={className} size="h-4 w-4" />;
}
