/**
 * Google Drive & external media URL helpers.
 * Supports /file/d/ID, ?id=ID, /open?id=ID, /thumbnail?id=ID.
 */
export function extractGoogleDriveId(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (!/drive\.google\.com|docs\.google\.com/i.test(trimmed)) return null;

  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (fileMatch) return fileMatch[1];

  const dMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (dMatch) return dMatch[1];

  try {
    const u = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const id = u.searchParams.get("id");
    if (id && /^[a-zA-Z0-9_-]{10,}$/.test(id)) return id;
  } catch {
    // ignore malformed
  }
  return null;
}

export function isGoogleDriveUrl(input?: string | null): boolean {
  return Boolean(extractGoogleDriveId(input));
}

export function googleDriveImageUrl(fileId: string, width = 1600): string {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${width}`;
}

export function resolveDisplayImageUrl(input?: string | null): string {
  if (!input) return "";
  const driveId = extractGoogleDriveId(input);
  if (driveId) return googleDriveImageUrl(driveId, 1600);
  return input.trim();
}
