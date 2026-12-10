"use client";

import { useMemo, useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
  Search,
  Star,
  Eye,
  EyeOff,
  GripVertical,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Link2,
} from "lucide-react";
import type {
  AspectRatio,
  CategoryItem,
  MediaType,
  ProjectItem,
  PublishStatus,
} from "@/lib/types";
import { extractGoogleDriveId, resolveDisplayImageUrl } from "@/lib/media-url";
import { extractYouTubeId, isYouTubeShortsUrl, youtubeThumbUrl } from "@/lib/youtube";
import UploadDropzone from "./UploadDropzone";

interface Props {
  projects: ProjectItem[];
  categories: CategoryItem[];
  saving: boolean;
  onSaveProjects: (next: ProjectItem[], message: string) => Promise<void>;
}

export default function AdminProjectsPanel({
  projects,
  categories,
  saving,
  onSaveProjects,
}: Props) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"all" | PublishStatus>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dragId, setDragId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]?.name || "Video Editing");
  const [mediaType, setMediaType] = useState<MediaType>("video");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [ytInput, setYtInput] = useState("");
  const [driveOrImgInput, setDriveOrImgInput] = useState("");
  const [clientName, setClientName] = useState("");
  const [role, setRole] = useState("");
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<PublishStatus>("published");

  const [testingMedia, setTestingMedia] = useState(false);
  const [mediaCheck, setMediaCheck] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const detectedYtId = useMemo(() => extractYouTubeId(ytInput), [ytInput]);
  const detectedDriveId = useMemo(
    () => extractGoogleDriveId(driveOrImgInput),
    [driveOrImgInput]
  );

  const previewThumb =
    resolveDisplayImageUrl(driveOrImgInput) ||
    (detectedYtId ? youtubeThumbUrl(detectedYtId, "hqdefault") : "");

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setCategory(categories[0]?.name || "Video Editing");
    setMediaType("video");
    setAspectRatio("16:9");
    setYtInput("");
    setDriveOrImgInput("");
    setClientName("");
    setRole("");
    setFeatured(false);
    setStatus("published");
    setMediaCheck(null);
  }

  function handleYtChange(val: string) {
    setYtInput(val);
    setMediaCheck(null);
    const id = extractYouTubeId(val);
    if (id) {
      setMediaType("video");
      if (isYouTubeShortsUrl(val)) setAspectRatio("9:16");
    }
  }

  async function testMediaUrl(kind: "youtube" | "drive") {
    const url = kind === "youtube" ? ytInput.trim() : driveOrImgInput.trim();
    if (!url) return;
    setTestingMedia(true);
    setMediaCheck(null);
    try {
      const res = await fetch("/api/admin/validate-media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, kind }),
      });
      const json = (await res.json()) as {
        accessible?: boolean;
        message?: string;
        error?: string;
        title?: string | null;
      };
      if (json.accessible) {
        setMediaCheck({ ok: true, text: json.message || "Verified accessible!" });
        if (kind === "youtube" && json.title && !title.trim()) {
          setTitle(json.title);
        }
      } else {
        setMediaCheck({
          ok: false,
          text: json.error || "Asset could not be verified publicly.",
        });
      }
    } catch {
      setMediaCheck({ ok: false, text: "Network error while checking asset." });
    } finally {
      setTestingMedia(false);
    }
  }

  function startEdit(item: ProjectItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setMediaType(item.media_type);
    setAspectRatio(item.aspect_ratio);
    setYtInput(item.youtube_id || "");
    setDriveOrImgInput(item.source_url || item.thumbnail_url || "");
    setClientName(item.client_name || "");
    setRole(item.role || "");
    setFeatured(item.featured);
    setStatus(item.status);
    setMediaCheck(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const cleanYt = mediaType === "video" ? extractYouTubeId(ytInput) : null;
    const resolvedThumb =
      resolveDisplayImageUrl(driveOrImgInput) ||
      (cleanYt ? youtubeThumbUrl(cleanYt, "hqdefault") : "/photos/p01.jpg");
    const preservedSource =
      mediaType === "video"
        ? ytInput.trim() || null
        : driveOrImgInput.trim() || null;

    if (editingId) {
      const next = projects.map((p) =>
        p.id === editingId
          ? {
              ...p,
              title: title.trim(),
              category,
              media_type: mediaType,
              aspect_ratio: aspectRatio,
              youtube_id: cleanYt,
              source_url: preservedSource,
              thumbnail_url: resolvedThumb,
              client_name: clientName.trim() || null,
              role: role.trim() || null,
              featured,
              status,
            }
          : p
      );
      await onSaveProjects(next, `Updated "${title.trim()}"`);
    } else {
      const newItem: ProjectItem = {
        id: `proj-${Date.now()}`,
        title: title.trim(),
        category,
        media_type: mediaType,
        aspect_ratio: aspectRatio,
        youtube_id: cleanYt,
        source_url: preservedSource,
        thumbnail_url: resolvedThumb,
        client_name: clientName.trim() || null,
        role: role.trim() || null,
        featured,
        status,
        display_order: 0,
        created_at: new Date().toISOString(),
      };
      const next = [newItem, ...projects].map((p, idx) => ({
        ...p,
        display_order: idx + 1,
      }));
      await onSaveProjects(next, `Added "${title.trim()}" to portfolio`);
    }
    resetForm();
  }

  async function handleDelete(item: ProjectItem) {
    if (!window.confirm(`Delete "${item.title}"? This removes it from the portfolio.`)) {
      return;
    }
    const next = projects
      .filter((p) => p.id !== item.id)
      .map((p, idx) => ({ ...p, display_order: idx + 1 }));
    await onSaveProjects(next, `Deleted "${item.title}"`);
  }

  async function handleToggleStatus(item: ProjectItem) {
    const nextStatus: PublishStatus = item.status === "published" ? "draft" : "published";
    const next = projects.map((p) =>
      p.id === item.id ? { ...p, status: nextStatus } : p
    );
    await onSaveProjects(next, `Marked "${item.title}" as ${nextStatus}`);
  }

  async function handleBulkStatus(targetStatus: PublishStatus) {
    if (!selectedIds.length) return;
    const idSet = new Set(selectedIds);
    const next = projects.map((p) =>
      idSet.has(p.id) ? { ...p, status: targetStatus } : p
    );
    await onSaveProjects(next, `Set ${selectedIds.length} projects to ${targetStatus}`);
    setSelectedIds([]);
  }

  async function handleMove(id: string, dir: -1 | 1) {
    const sorted = [...projects].sort((a, b) => a.display_order - b.display_order);
    const idx = sorted.findIndex((p) => p.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    const reordered = sorted.map((p, i) => ({ ...p, display_order: i + 1 }));
    await onSaveProjects(reordered, "Updated project order");
  }

  async function handleDropOn(targetId: string) {
    if (!dragId || dragId === targetId) return;
    const sorted = [...projects].sort((a, b) => a.display_order - b.display_order);
    const fromIdx = sorted.findIndex((p) => p.id === dragId);
    const toIdx = sorted.findIndex((p) => p.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = sorted.splice(fromIdx, 1);
    sorted.splice(toIdx, 0, moved);
    const reordered = sorted.map((p, i) => ({ ...p, display_order: i + 1 }));
    setDragId(null);
    await onSaveProjects(reordered, `Reordered "${moved.title}"`);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...projects]
      .sort((a, b) => a.display_order - b.display_order)
      .filter((p) => {
        if (catFilter !== "All" && p.category !== catFilter) return false;
        if (statusFilter !== "all" && p.status !== statusFilter) return false;
        if (
          q &&
          !p.title.toLowerCase().includes(q) &&
          !(p.role || "").toLowerCase().includes(q) &&
          !(p.client_name || "").toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
  }, [projects, catFilter, statusFilter, search]);

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 border border-ink bg-paper-card p-6 shadow-editorial"
      >
        <div className="flex items-center justify-between border-b border-rule pb-3">
          <div>
            <div className="font-mono text-xs font-semibold text-coral">
              PORTFOLIO ITEM EDITOR • GOOGLE DRIVE + YOUTUBE READY
            </div>
            <h2 className="font-display text-xl font-bold text-ink">
              {editingId ? "Edit Project" : "Add New Project / Media"}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="font-mono text-xs font-semibold text-cobalt hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label className="mb-1 block font-mono text-xs font-medium text-ink">
              Project Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Unreal Engine Product Commercial"
              className="w-full border border-rule-strong bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-cobalt focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-medium text-ink">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-rule-strong bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-cobalt focus:bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-medium text-ink">
              Media Type &amp; Ratio
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as MediaType)}
                className="border border-rule-strong bg-paper px-2 py-2 text-xs text-ink outline-none focus:border-cobalt"
              >
                <option value="video">Video</option>
                <option value="image">Image</option>
              </select>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="border border-rule-strong bg-paper px-2 py-2 text-xs text-ink outline-none focus:border-cobalt"
              >
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
                <option value="4:5">4:5</option>
                <option value="1:1">1:1</option>
              </select>
            </div>
          </div>
        </div>

        {/* YouTube URL + Live Verification */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block font-mono text-xs font-medium text-ink">
              YouTube Video / Shorts URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={ytInput}
                onChange={(e) => handleYtChange(e.target.value)}
                placeholder="https://youtu.be/... or youtube.com/shorts/..."
                className="min-w-0 flex-1 border border-rule-strong bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-cobalt focus:bg-white"
              />
              <button
                type="button"
                disabled={!ytInput.trim() || testingMedia}
                onClick={() => void testMediaUrl("youtube")}
                className="shrink-0 border border-rule-strong bg-paper px-3 py-2 font-mono text-xs font-semibold text-ink hover:border-cobalt hover:text-cobalt disabled:opacity-50"
              >
                {testingMedia ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Verify YT"}
              </button>
            </div>
            {detectedYtId && (
              <p className="mt-1 font-mono text-[11px] font-medium text-sage">
                ✓ Detected YouTube ID: {detectedYtId}
              </p>
            )}
          </div>

          {/* Google Drive Share Link or Image URL + Public Access Test */}
          <div>
            <label className="mb-1 flex items-center gap-1.5 font-mono text-xs font-medium text-ink">
              <Link2 className="h-3.5 w-3.5 text-cobalt" />
              Google Drive Share Link or Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={driveOrImgInput}
                onChange={(e) => {
                  setDriveOrImgInput(e.target.value);
                  setMediaCheck(null);
                  if (extractGoogleDriveId(e.target.value) && !detectedYtId) {
                    setMediaType("image");
                  }
                }}
                placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                className="min-w-0 flex-1 border border-rule-strong bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-cobalt focus:bg-white"
              />
              <button
                type="button"
                disabled={!driveOrImgInput.trim() || testingMedia}
                onClick={() => void testMediaUrl("drive")}
                className="shrink-0 border border-rule-strong bg-paper px-3 py-2 font-mono text-xs font-semibold text-ink hover:border-cobalt hover:text-cobalt disabled:opacity-50"
              >
                {testingMedia ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Test Link"}
              </button>
            </div>
            {detectedDriveId && (
              <p className="mt-1 font-mono text-[11px] font-medium text-cobalt">
                ✓ Google Drive ID: {detectedDriveId} (original share link preserved)
              </p>
            )}
          </div>
        </div>

        {mediaCheck && (
          <div
            className={`flex items-center gap-2 border px-3.5 py-2.5 text-xs font-medium ${
              mediaCheck.ok
                ? "border-sage bg-sage/10 text-sage"
                : "border-coral bg-coral/10 text-coral"
            }`}
          >
            {mediaCheck.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{mediaCheck.text}</span>
          </div>
        )}

        {/* Local Upload Fallback + Live Preview */}
        <UploadDropzone
          kind="image"
          currentUrl={previewThumb}
          label="Or drag & drop a local image file (fallback upload with live preview)"
          onUploaded={(url) => {
            setDriveOrImgInput(url);
            if (!detectedYtId) setMediaType("image");
          }}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role (e.g. VFX / CGI)"
            className="border border-rule-strong bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-cobalt focus:bg-white"
          />
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client (Optional)"
            className="border border-rule-strong bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-cobalt focus:bg-white"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as PublishStatus)}
            className="border border-rule-strong bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-cobalt"
          >
            <option value="published">Published (Live)</option>
            <option value="draft">Draft (Hidden)</option>
          </select>
          <label className="flex cursor-pointer items-center gap-2 border border-rule-strong bg-paper px-3 py-2 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-cobalt"
            />
            <span>Featured Work</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="border border-ink bg-cobalt px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-ink disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Save Changes" : "Publish Project"}
        </button>
      </form>

      {/* Search, Filter & Safe Bulk Actions */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full border border-rule-strong bg-paper-card py-2 pl-9 pr-3 text-xs text-ink outline-none focus:border-cobalt"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => void handleBulkStatus("published")}
                className="border border-sage bg-sage/10 px-3 py-2 font-mono text-xs font-semibold text-sage hover:bg-sage hover:text-white"
              >
                Publish ({selectedIds.length})
              </button>
              <button
                type="button"
                onClick={() => void handleBulkStatus("draft")}
                className="border border-coral bg-coral/10 px-3 py-2 font-mono text-xs font-semibold text-coral hover:bg-coral hover:text-white"
              >
                Set Draft ({selectedIds.length})
              </button>
            </>
          )}

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="border border-rule-strong bg-paper-card px-3 py-2 font-mono text-xs text-ink"
          >
            <option value="All">All Categories ({projects.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name} ({projects.filter((p) => p.category === c.name).length})
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | PublishStatus)}
            className="border border-rule-strong bg-paper-card px-3 py-2 font-mono text-xs text-ink"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </div>
      </div>

      {/* Drag-and-Drop Reorderable Items List */}
      <div className="divide-y divide-rule border border-rule-strong bg-paper-card">
        {filtered.map((item) => {
          const checked = selectedIds.includes(item.id);
          return (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDragId(item.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => void handleDropOn(item.id)}
              className={`flex flex-col justify-between gap-3 p-3.5 transition-colors sm:flex-row sm:items-center ${
                dragId === item.id ? "bg-cobalt-soft" : "hover:bg-paper"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setSelectedIds((prev) =>
                      checked
                        ? prev.filter((x) => x !== item.id)
                        : [...prev, item.id]
                    )
                  }
                  aria-label={`Select ${item.title}`}
                  className="accent-cobalt"
                />
                <GripVertical className="hidden h-4 w-4 shrink-0 cursor-grab text-ink-muted sm:block" />
                <img
                  src={resolveDisplayImageUrl(item.thumbnail_url)}
                  alt={item.title}
                  loading="lazy"
                  className="h-12 w-18 shrink-0 border border-rule-strong object-cover bg-darkroom"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display text-sm font-bold text-ink">
                      {item.title}
                    </span>
                    {item.featured && (
                      <Star className="h-3.5 w-3.5 shrink-0 fill-coral text-coral" />
                    )}
                    {item.status === "draft" && (
                      <span className="border border-coral/40 bg-coral/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-coral">
                        Draft
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-ink-muted">
                    {item.category} • {item.media_type} • {item.aspect_ratio}
                    {item.youtube_id ? ` • YT:${item.youtube_id}` : ""}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  title="Move up"
                  onClick={() => void handleMove(item.id, -1)}
                  className="border border-rule-strong bg-paper p-1.5 text-ink-muted hover:border-cobalt hover:text-cobalt"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Move down"
                  onClick={() => void handleMove(item.id, 1)}
                  className="border border-rule-strong bg-paper p-1.5 text-ink-muted hover:border-cobalt hover:text-cobalt"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title={item.status === "published" ? "Unpublish" : "Publish"}
                  onClick={() => void handleToggleStatus(item)}
                  className="border border-rule-strong bg-paper p-1.5 text-ink-muted hover:border-cobalt hover:text-cobalt"
                >
                  {item.status === "published" ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  title="Edit"
                  onClick={() => startEdit(item)}
                  className="border border-rule-strong bg-paper p-1.5 text-cobalt hover:border-cobalt"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Delete"
                  onClick={() => void handleDelete(item)}
                  className="border border-coral/40 bg-paper p-1.5 text-coral hover:bg-coral hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="p-10 text-center font-mono text-xs text-ink-muted">
            No projects match your filters.
          </div>
        )}
      </div>
    </div>
  );
}
