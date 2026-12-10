import type { ProjectItem } from "@/lib/types";

export const CANONICAL_CATEGORIES = [
  "Video Editing",
  "3D / CGI",
  "VFX / Unreal Engine",
  "Graphic Design & Photo Editing",
  "Short-form / Reels",
] as const;

export type CanonicalCategory = (typeof CANONICAL_CATEGORIES)[number];

/**
 * Maps legacy Supabase / seed category names ("Videos", "3D / Unreal", "Photos", "Reels")
 * onto the canonical Hero Frequency V3 category names without losing or fabricating any project.
 */
export function normalizeProjectCategory(
  project: Pick<ProjectItem, "category" | "title" | "role">
): CanonicalCategory {
  const raw = (project.category || "").trim().toLowerCase();
  const hints = `${project.title || ""} ${project.role || ""}`.toLowerCase();

  // Already canonical
  if (raw === "video editing") return "Video Editing";
  if (raw === "3d / cgi") return "3D / CGI";
  if (raw === "vfx / unreal engine") return "VFX / Unreal Engine";
  if (raw === "graphic design & photo editing") return "Graphic Design & Photo Editing";
  if (raw === "short-form / reels") return "Short-form / Reels";

  // Legacy "Reels" / short-form
  if (raw.includes("reel") || raw.includes("short")) {
    return "Short-form / Reels";
  }

  // Legacy "Photos" / graphic / design
  if (raw.includes("photo") || raw.includes("graphic") || raw.includes("design") || raw.includes("thumb")) {
    return "Graphic Design & Photo Editing";
  }

  // Legacy "3D / Unreal" — split cleanly between VFX / Unreal Engine and 3D / CGI based on actual title/role
  if (raw.includes("3d") || raw.includes("unreal") || raw.includes("cgi") || raw.includes("vfx")) {
    if (
      raw.includes("vfx") ||
      hints.includes("unreal") ||
      hints.includes("ue5") ||
      hints.includes("vfx")
    ) {
      return "VFX / Unreal Engine";
    }
    return "3D / CGI";
  }

  // Legacy "Videos" — VFX-specific edits go to VFX / Unreal Engine, all others to Video Editing
  if (raw.includes("video")) {
    if (hints.includes("vfx") || hints.includes("energy burst") || hints.includes("unreal")) {
      return "VFX / Unreal Engine";
    }
    return "Video Editing";
  }

  return "Video Editing";
}

export function matchesCategory(
  project: Pick<ProjectItem, "category" | "title" | "role">,
  targetCategory: string
): boolean {
  if (!targetCategory || targetCategory.toLowerCase() === "all") return true;
  const target = targetCategory.trim().toLowerCase();
  if ((project.category || "").trim().toLowerCase() === target) return true;
  return normalizeProjectCategory(project).toLowerCase() === target;
}
