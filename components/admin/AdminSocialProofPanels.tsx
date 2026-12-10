"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Pencil, Trash2, AlertTriangle } from "lucide-react";
import type {
  ChannelItem,
  PublishStatus,
  ReviewItem,
  VideoTestimonialItem,
} from "@/lib/types";
import { extractYouTubeId, youtubeThumbUrl } from "@/lib/youtube";
import UploadDropzone from "./UploadDropzone";

function reorder<T extends { id: string; display_order: number }>(
  list: T[],
  id: string,
  dir: -1 | 1
): T[] {
  const sorted = [...list].sort((a, b) => a.display_order - b.display_order);
  const idx = sorted.findIndex((x) => x.id === id);
  const target = idx + dir;
  if (idx < 0 || target < 0 || target >= sorted.length) return sorted;
  [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
  return sorted.map((item, i) => ({ ...item, display_order: i + 1 }));
}

/* ==================== WRITTEN REVIEWS PANEL ==================== */
export function AdminReviewsPanel({
  reviews,
  saving,
  onSave,
}: {
  reviews: ReviewItem[];
  saving: boolean;
  onSave: (next: ReviewItem[], msg: string) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientRole, setClientRole] = useState("Upwork Client");
  const [source, setSource] = useState("Upwork");
  const [projectTitle, setProjectTitle] = useState("");
  const [rating, setRating] = useState("5.0");
  const [dateRange, setDateRange] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [endorsed, setEndorsed] = useState("");
  const [featured, setFeatured] = useState(true);
  const [status, setStatus] = useState<PublishStatus>("published");

  function reset() {
    setEditingId(null);
    setClientName("");
    setClientRole("Upwork Client");
    setSource("Upwork");
    setProjectTitle("");
    setRating("5.0");
    setDateRange("");
    setReviewText("");
    setEndorsed("");
    setFeatured(true);
    setStatus("published");
  }

  function startEdit(r: ReviewItem) {
    setEditingId(r.id);
    setClientName(r.client_name);
    setClientRole(r.client_role || "");
    setSource(r.source || "Upwork");
    setProjectTitle(r.project_title || "");
    setRating(String(r.rating));
    setDateRange(r.date_range || "");
    setReviewText(r.review_text);
    setEndorsed((r.endorsed || []).join(", "));
    setFeatured(r.featured);
    setStatus(r.status);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!clientName.trim() || !reviewText.trim()) return;
    const tags = endorsed
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const parsedRating = Math.max(1, Math.min(5, parseFloat(rating) || 5));

    if (editingId) {
      const next = reviews.map((r) =>
        r.id === editingId
          ? {
              ...r,
              client_name: clientName.trim(),
              client_role: clientRole.trim() || undefined,
              source: source.trim() || "Upwork",
              project_title: projectTitle.trim() || undefined,
              rating: parsedRating,
              date_range: dateRange.trim() || undefined,
              review_text: reviewText.trim(),
              endorsed: tags,
              featured,
              status,
            }
          : r
      );
      await onSave(next, `Updated review from ${clientName.trim()}`);
    } else {
      const newItem: ReviewItem = {
        id: `rev-${Date.now()}`,
        client_name: clientName.trim(),
        client_role: clientRole.trim() || undefined,
        source: source.trim() || "Upwork",
        project_title: projectTitle.trim() || undefined,
        rating: parsedRating,
        date_range: dateRange.trim() || undefined,
        review_text: reviewText.trim(),
        endorsed: tags,
        verified: true,
        featured,
        status,
        display_order: 0,
        created_at: new Date().toISOString(),
      };
      const next = [newItem, ...reviews].map((r, i) => ({
        ...r,
        display_order: i + 1,
      }));
      await onSave(next, `Added review from ${clientName.trim()}`);
    }
    reset();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-rule-strong bg-paper-card p-6">
        <div className="flex items-center justify-between border-b border-rule-strong pb-3">
          <h2 className="font-display text-xl font-bold text-ink">
            {editingId ? "Edit Client Review" : "Add Client Review"}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="font-mono text-xs text-cobalt">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            required
            placeholder="Client Name *"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            placeholder="Role / Title (e.g. Brand Manager)"
            value={clientRole}
            onChange={(e) => setClientRole(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            placeholder="Source (Upwork, Direct Client...)"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            placeholder="Project Title (optional)"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            placeholder="Date Range (optional)"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            type="number"
            step="0.1"
            min="1"
            max="5"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            placeholder="Rating (1-5)"
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>

        <textarea
          required
          rows={3}
          placeholder="Client review quote *"
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            placeholder="Endorsements (comma separated)"
            value={endorsed}
            onChange={(e) => setEndorsed(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as PublishStatus)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          >
            <option value="published">Published</option>
            <option value="draft">Draft (Hidden)</option>
          </select>
          <label className="flex cursor-pointer items-center gap-2 border border-rule-strong bg-paper px-3 py-2.5 text-xs text-ink">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-cobalt"
            />
            Featured on Homepage
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-cobalt px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-ink disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Update Review" : "Publish Review"}
        </button>
      </form>

      <div className="divide-y divide-rule border border-rule-strong bg-paper-card">
        {[...reviews]
          .sort((a, b) => a.display_order - b.display_order)
          .map((r) => (
            <div key={r.id} className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-ink">{r.client_name}</span>
                  <span className="font-mono text-xs text-cobalt">â˜… {r.rating.toFixed(1)}</span>
                  {r.featured && (
                    <span className="border border-cobalt/40 bg-cobalt/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-cobalt">
                      Featured
                    </span>
                  )}
                  {r.status === "draft" && (
                    <span className="border border-rule-strong px-1.5 py-0.5 font-mono text-[9px] uppercase text-ink-muted">
                      Draft
                    </span>
                  )}
                </div>
                {r.project_title && (
                  <div className="mt-0.5 font-mono text-[11px] text-ink-muted">{r.project_title}</div>
                )}
                <p className="mt-1.5 text-xs text-ink-muted line-clamp-2">&ldquo;{r.review_text}&rdquo;</p>
                {r.internal_note && (
                  <div className="mt-2 inline-flex items-center gap-1.5 border border-coral/40 bg-coral/10 px-2 py-1 font-mono text-[10px] text-coral">
                    <AlertTriangle className="h-3 w-3 shrink-0" />
                    <span>{r.internal_note}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void onSave(reorder(reviews, r.id, -1), "Reordered reviews")}
                  className="border border-rule-strong p-1.5 text-ink-muted hover:border-cobalt hover:text-cobalt"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void onSave(reorder(reviews, r.id, 1), "Reordered reviews")}
                  className="border border-rule-strong p-1.5 text-ink-muted hover:border-cobalt hover:text-cobalt"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(r)}
                  className="border border-rule-strong p-1.5 text-cobalt hover:border-cobalt"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete review from "${r.client_name}"?`)) {
                      void onSave(
                        reviews.filter((x) => x.id !== r.id),
                        `Deleted review from ${r.client_name}`
                      );
                    }
                  }}
                  className="border border-coral/40 p-1.5 text-coral hover:bg-coral/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ==================== VIDEO TESTIMONIALS PANEL ==================== */
export function AdminVideoTestimonialsPanel({
  items,
  saving,
  onSave,
}: {
  items: VideoTestimonialItem[];
  saving: boolean;
  onSave: (next: VideoTestimonialItem[], msg: string) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientRole, setClientRole] = useState("");
  const [company, setCompany] = useState("Verified Client");
  const [ytInput, setYtInput] = useState("");
  const [thumbUrl, setThumbUrl] = useState("");
  const [status, setStatus] = useState<PublishStatus>("published");

  const detectedId = extractYouTubeId(ytInput);

  function reset() {
    setEditingId(null);
    setClientName("");
    setClientRole("");
    setCompany("Verified Client");
    setYtInput("");
    setThumbUrl("");
    setStatus("published");
  }

  function startEdit(item: VideoTestimonialItem) {
    setEditingId(item.id);
    setClientName(item.client_name);
    setClientRole(item.client_role || "");
    setCompany(item.company || "");
    setYtInput(item.youtube_id);
    setThumbUrl(item.thumbnail_url || "");
    setStatus(item.status);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ytId = extractYouTubeId(ytInput);
    if (!clientName.trim() || !ytId) return;

    if (editingId) {
      const next = items.map((v) =>
        v.id === editingId
          ? {
              ...v,
              client_name: clientName.trim(),
              client_role: clientRole.trim() || undefined,
              company: company.trim() || undefined,
              youtube_id: ytId,
              thumbnail_url: thumbUrl.trim() || null,
              status,
            }
          : v
      );
      await onSave(next, `Updated video testimonial for ${clientName.trim()}`);
    } else {
      const newItem: VideoTestimonialItem = {
        id: `vt-${Date.now()}`,
        client_name: clientName.trim(),
        client_role: clientRole.trim() || undefined,
        company: company.trim() || undefined,
        youtube_id: ytId,
        aspect_ratio: "9:16",
        thumbnail_url: thumbUrl.trim() || null,
        status,
        display_order: 0,
        created_at: new Date().toISOString(),
      };
      const next = [newItem, ...items].map((v, i) => ({ ...v, display_order: i + 1 }));
      await onSave(next, `Added video testimonial for ${clientName.trim()}`);
    }
    reset();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-rule-strong bg-paper-card p-6">
        <div className="flex items-center justify-between border-b border-rule-strong pb-3">
          <h2 className="font-display text-xl font-bold text-ink">
            {editingId ? "Edit Video Testimonial" : "Add Video Testimonial"}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="font-mono text-xs text-cobalt">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            required
            placeholder="Client Name *"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            placeholder="Role (e.g. Brand Manager)"
            value={clientRole}
            onChange={(e) => setClientRole(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            placeholder="Company / Label"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <input
              required
              placeholder="YouTube Shorts URL or 11-char ID *"
              value={ytInput}
              onChange={(e) => setYtInput(e.target.value)}
              className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
            />
            {detectedId && (
              <p className="mt-1 font-mono text-[10px] text-sage">
                âœ“ Detected ID: {detectedId}
              </p>
            )}
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as PublishStatus)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          >
            <option value="published">Published</option>
            <option value="draft">Draft (Hidden)</option>
          </select>
        </div>

        <UploadDropzone
          kind="image"
          currentUrl={thumbUrl || (detectedId ? youtubeThumbUrl(detectedId) : null)}
          label="Optional custom thumbnail (defaults to YouTube thumbnail)"
          onUploaded={(url) => setThumbUrl(url)}
        />

        <button
          type="submit"
          disabled={saving}
          className="bg-cobalt px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-ink disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Update Testimonial" : "Publish Video Testimonial"}
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...items]
          .sort((a, b) => a.display_order - b.display_order)
          .map((v) => (
            <div key={v.id} className="border border-rule-strong bg-paper-card p-3.5 space-y-3">
              <img
                src={v.thumbnail_url || youtubeThumbUrl(v.youtube_id)}
                alt={v.client_name}
                className="aspect-[9/16] w-full border border-rule-strong object-cover bg-black"
              />
              <div>
                <div className="font-display text-sm font-bold text-ink">{v.client_name}</div>
                <div className="font-mono text-[10px] text-cobalt">{v.client_role || v.company}</div>
              </div>
              <div className="flex items-center justify-between border-t border-rule-strong pt-2">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => void onSave(reorder(items, v.id, -1), "Reordered video testimonials")}
                    className="border border-rule-strong p-1 text-ink-muted hover:text-cobalt"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSave(reorder(items, v.id, 1), "Reordered video testimonials")}
                    className="border border-rule-strong p-1 text-ink-muted hover:text-cobalt"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(v)}
                    className="border border-rule-strong p-1.5 text-cobalt"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete video testimonial from "${v.client_name}"?`)) {
                        void onSave(
                          items.filter((x) => x.id !== v.id),
                          `Deleted video testimonial from ${v.client_name}`
                        );
                      }
                    }}
                    className="border border-coral/40 p-1.5 text-coral"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ==================== CHANNELS PANEL ==================== */
export function AdminChannelsPanel({
  channels,
  saving,
  onSave,
}: {
  channels: ChannelItem[];
  saving: boolean;
  onSave: (next: ChannelItem[], msg: string) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [platform, setPlatform] = useState("YouTube");
  const [url, setUrl] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  function reset() {
    setEditingId(null);
    setName("");
    setHandle("");
    setPlatform("YouTube");
    setUrl("");
    setAvatarUrl("");
  }

  function startEdit(c: ChannelItem) {
    setEditingId(c.id);
    setName(c.name);
    setHandle(c.handle);
    setPlatform(c.platform);
    setUrl(c.url);
    setAvatarUrl(c.avatar_url || "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    const finalHandle = handle.trim() || `@${name.toLowerCase().replace(/\s+/g, "")}`;

    if (editingId) {
      const next = channels.map((c) =>
        c.id === editingId
          ? {
              ...c,
              name: name.trim(),
              handle: finalHandle,
              platform,
              url: url.trim(),
              avatar_url: avatarUrl.trim() || null,
            }
          : c
      );
      await onSave(next, `Updated channel "${name.trim()}"`);
    } else {
      const newItem: ChannelItem = {
        id: `ch-${Date.now()}`,
        name: name.trim(),
        handle: finalHandle,
        platform,
        url: url.trim(),
        avatar_url: avatarUrl.trim() || null,
        display_order: 0,
        status: "published",
        created_at: new Date().toISOString(),
      };
      const next = [newItem, ...channels].map((c, i) => ({ ...c, display_order: i + 1 }));
      await onSave(next, `Added channel "${name.trim()}"`);
    }
    reset();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-rule-strong bg-paper-card p-6">
        <div className="flex items-center justify-between border-b border-rule-strong pb-3">
          <h2 className="font-display text-xl font-bold text-ink">
            {editingId ? "Edit Channel / Client" : "Add Channel or Client"}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="font-mono text-xs text-cobalt">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            required
            placeholder="Channel / Brand Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            placeholder="Handle (e.g. @watchdogbwc)"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          >
            <option value="YouTube">YouTube</option>
            <option value="Instagram">Instagram</option>
            <option value="TikTok">TikTok</option>
            <option value="Brand">Brand</option>
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <input
            required
            placeholder="Profile URL *"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            placeholder="Avatar URL (optional)"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>

        <UploadDropzone
          kind="image"
          currentUrl={avatarUrl || null}
          label="Upload channel / brand avatar (optional)"
          onUploaded={(u) => setAvatarUrl(u)}
        />

        <button
          type="submit"
          disabled={saving}
          className="bg-cobalt px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-ink disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Update Channel" : "Add Channel"}
        </button>
      </form>

      <div className="divide-y divide-rule border border-rule-strong bg-paper-card">
        {[...channels]
          .sort((a, b) => a.display_order - b.display_order)
          .map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-ink">{c.name}</div>
                <div className="font-mono text-[11px] text-ink-muted">
                  {c.handle} â€¢ {c.platform} â€¢ {c.url}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void onSave(reorder(channels, c.id, -1), "Reordered channels")}
                  className="border border-rule-strong p-1.5 text-ink-muted hover:text-cobalt"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void onSave(reorder(channels, c.id, 1), "Reordered channels")}
                  className="border border-rule-strong p-1.5 text-ink-muted hover:text-cobalt"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  className="border border-rule-strong p-1.5 text-cobalt"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete channel "${c.name}"?`)) {
                      void onSave(
                        channels.filter((x) => x.id !== c.id),
                        `Deleted channel "${c.name}"`
                      );
                    }
                  }}
                  className="border border-coral/40 p-1.5 text-coral"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
