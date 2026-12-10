"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-offwhite px-4 py-16 text-charcoal">
      <div className="w-full max-w-lg border-2 border-charcoal bg-white p-6 shadow-hard sm:p-8">
        <div className="font-mono text-xs font-semibold uppercase tracking-wider text-electric">
          STUDIO // RECOVERY MODE
        </div>
        <h1 className="mt-2 font-display text-3xl font-extrabold italic uppercase text-charcoal">
          Something Interrupted Playback.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          An unexpected error occurred while rendering this view. Your content is
          safe—try reloading this section or return to the homepage.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="border-2 border-charcoal bg-signal px-5 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-charcoal transition-colors hover:bg-electric hover:text-white"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="border-2 border-charcoal bg-offwhite px-5 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-charcoal transition-colors hover:bg-charcoal hover:text-signal"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
