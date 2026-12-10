/**
 * Extract an 11-character YouTube video ID from any YouTube URL format
 * (watch?v=, youtu.be/, shorts/, embed/) or a raw 11-char ID.
 */
export function extractYouTubeId(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  const match = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  if (match) return match[1];

  try {
    const u = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const v = u.searchParams.get("v");
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
  } catch {
    // ignore malformed URL
  }
  return null;
}

export function isYouTubeShortsUrl(input?: string | null): boolean {
  if (!input) return false;
  return /youtube\.com\/shorts\//i.test(input);
}

export function youtubeThumbUrl(
  youtubeId: string,
  quality: "hqdefault" | "sddefault" | "maxresdefault" = "hqdefault"
): string {
  return `https://i.ytimg.com/vi/${youtubeId}/${quality}.jpg`;
}

export function youtubeEmbedUrl(youtubeId: string, autoplay = true): string {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    ...(autoplay ? { autoplay: "1" } : {}),
  });
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?${params.toString()}`;
}

export function youtubeWatchUrl(youtubeId: string, isShort = false): string {
  return isShort
    ? `https://www.youtube.com/shorts/${youtubeId}`
    : `https://www.youtube.com/watch?v=${youtubeId}`;
}
