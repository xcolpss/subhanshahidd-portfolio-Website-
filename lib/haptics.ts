/**
 * Explicit interaction-only haptic feedback (never used during scrolling).
 */
export function triggerHaptic(durationMs = 10): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(durationMs);
    } catch {
      // ignore if blocked by browser policy
    }
  }
}
