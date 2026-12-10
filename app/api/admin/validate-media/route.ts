import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { extractGoogleDriveId, googleDriveImageUrl } from "@/lib/media-url";
import { extractYouTubeId, youtubeThumbUrl } from "@/lib/youtube";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { url?: string; kind?: "drive" | "youtube" };
    const rawUrl = (body.url || "").trim();
    if (!rawUrl) {
      return NextResponse.json({ ok: false, error: "Please enter a URL to test." }, { status: 400 });
    }

    if (body.kind === "youtube") {
      const ytId = extractYouTubeId(rawUrl);
      if (!ytId) {
        return NextResponse.json({
          ok: false,
          accessible: false,
          error: "Could not extract a valid 11-character YouTube video ID.",
        });
      }
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${ytId}&format=json`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (!oembedRes.ok) {
        return NextResponse.json({
          ok: true,
          accessible: false,
          youtubeId: ytId,
          thumbnailUrl: youtubeThumbUrl(ytId, "hqdefault"),
          error: "YouTube video appears private, deleted, or embed-restricted.",
        });
      }
      const meta = (await oembedRes.json()) as { title?: string; author_name?: string };
      return NextResponse.json({
        ok: true,
        accessible: true,
        youtubeId: ytId,
        title: meta.title || null,
        thumbnailUrl: youtubeThumbUrl(ytId, "hqdefault"),
        message: `Verified YouTube video: "${meta.title || ytId}"`,
      });
    }

    // Google Drive or Direct Image URL validation
    const driveId = extractGoogleDriveId(rawUrl);
    const targetUrl = driveId ? googleDriveImageUrl(driveId, 1200) : rawUrl;

    if (!/^https?:\/\//i.test(targetUrl) && !targetUrl.startsWith("/")) {
      return NextResponse.json({
        ok: false,
        accessible: false,
        error: "URL must start with https:// or be a local /path.",
      });
    }

    if (targetUrl.startsWith("/")) {
      return NextResponse.json({
        ok: true,
        accessible: true,
        previewUrl: targetUrl,
        message: "Local asset path looks valid.",
      });
    }

    const res = await fetch(targetUrl, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });
    const contentType = res.headers.get("content-type") || "";
    const isImage = contentType.toLowerCase().startsWith("image/");

    if (!res.ok || !isImage) {
      return NextResponse.json({
        ok: true,
        accessible: false,
        driveId,
        previewUrl: targetUrl,
        error: driveId
          ? 'Google Drive file is not publicly readable as an image. In Drive, click Share → General access → "Anyone with the link" (Viewer).'
          : `URL returned HTTP ${res.status} (${contentType || "non-image"}). Ensure it points directly to a public image.`,
      });
    }

    return NextResponse.json({
      ok: true,
      accessible: true,
      driveId,
      previewUrl: targetUrl,
      message: driveId
        ? `Public Google Drive image verified (${contentType}).`
        : `Public image verified (${contentType}).`,
    });
  } catch (err) {
    console.error("Validate media error:", err);
    return NextResponse.json({
      ok: true,
      accessible: false,
      error: "Could not reach URL (timeout or network block).",
    });
  }
}
