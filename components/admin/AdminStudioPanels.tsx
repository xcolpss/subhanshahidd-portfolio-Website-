"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Pencil, Trash2 } from "lucide-react";
import type {
  CategoryItem,
  ExperienceItem,
  InquiryItem,
  ServiceItem,
  SiteProfile,
  SkillItem,
  StatItem,
} from "@/lib/types";
import { extractYouTubeId } from "@/lib/youtube";
import UploadDropzone from "./UploadDropzone";

function moveItem<T extends { id: string; display_order: number }>(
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

/* ==================== CATEGORIES PANEL ==================== */
export function AdminCategoriesPanel({
  categories,
  saving,
  onSave,
}: {
  categories: CategoryItem[];
  saving: boolean;
  onSave: (next: CategoryItem[], msg: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const next: CategoryItem[] = [
      ...categories,
      {
        id: `cat-${Date.now()}`,
        slug,
        name: name.trim(),
        description: desc.trim() || undefined,
        display_order: categories.length + 1,
      },
    ];
    await onSave(next, `Added category "${name.trim()}"`);
    setName("");
    setDesc("");
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 border border-rule-strong bg-paper-card p-6 md:grid-cols-3">
        <input
          required
          placeholder="Category Name (e.g. Color Grading)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
        />
        <input
          placeholder="Short description (optional)"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
        />
        <button
          type="submit"
          disabled={saving}
          className="bg-cobalt px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-ink"
        >
          + Add Category
        </button>
      </form>

      <div className="divide-y divide-rule border border-rule-strong bg-paper-card">
        {[...categories]
          .sort((a, b) => a.display_order - b.display_order)
          .map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-4 p-4">
              <div>
                <div className="font-display text-sm font-bold text-ink">{c.name}</div>
                <div className="font-mono text-[11px] text-ink-muted">
                  #{c.slug} {c.description ? `â€¢ ${c.description}` : ""}
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => void onSave(moveItem(categories, c.id, -1), "Reordered categories")}
                  className="border border-rule-strong p-1.5 text-ink-muted hover:text-cobalt"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void onSave(moveItem(categories, c.id, 1), "Reordered categories")}
                  className="border border-rule-strong p-1.5 text-ink-muted hover:text-cobalt"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete category "${c.name}"?`)) {
                      void onSave(
                        categories.filter((x) => x.id !== c.id),
                        `Deleted category "${c.name}"`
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

/* ==================== STATS PANEL ==================== */
export function AdminStatsPanel({
  stats,
  saving,
  onSave,
}: {
  stats: StatItem[];
  saving: boolean;
  onSave: (next: StatItem[], msg: string) => Promise<void>;
}) {
  const [items, setItems] = useState<StatItem[]>(stats);

  function updateField(id: string, key: keyof StatItem, value: string) {
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, [key]: value } : s)));
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((stat) => (
          <div key={stat.id} className="space-y-3 border border-rule-strong bg-paper-card p-5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">
                  Value
                </label>
                <input
                  value={stat.value}
                  onChange={(e) => updateField(stat.id, "value", e.target.value)}
                  className="w-full border border-rule-strong bg-paper px-3 py-2 font-display text-lg font-bold text-cobalt outline-none focus:border-cobalt"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">
                  Label
                </label>
                <input
                  value={stat.label}
                  onChange={(e) => updateField(stat.id, "label", e.target.value)}
                  className="w-full border border-rule-strong bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-cobalt"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">
                Sub-note
              </label>
              <input
                value={stat.note || ""}
                onChange={(e) => updateField(stat.id, "note", e.target.value)}
                className="w-full border border-rule-strong bg-paper px-3 py-2 text-xs text-ink-muted outline-none focus:border-cobalt"
              />
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        disabled={saving}
        onClick={() => void onSave(items, "Updated homepage statistics")}
        className="bg-cobalt px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-ink"
      >
        {saving ? "Saving..." : "Save Statistics"}
      </button>
    </div>
  );
}

/* ==================== SERVICES PANEL ==================== */
export function AdminServicesPanel({
  services,
  saving,
  onSave,
}: {
  services: ServiceItem[];
  saving: boolean;
  onSave: (next: ServiceItem[], msg: string) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [slug, setSlug] = useState("videos");
  const [deliverables, setDeliverables] = useState("");

  function reset() {
    setEditingId(null);
    setTitle("");
    setDesc("");
    setSlug("videos");
    setDeliverables("");
  }

  function startEdit(s: ServiceItem) {
    setEditingId(s.id);
    setTitle(s.title);
    setDesc(s.description);
    setSlug(s.category_slug);
    setDeliverables(s.deliverables.join(", "));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const tags = deliverables
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingId) {
      const next = services.map((s) =>
        s.id === editingId
          ? { ...s, title: title.trim(), description: desc.trim(), category_slug: slug.trim(), deliverables: tags }
          : s
      );
      await onSave(next, `Updated service "${title.trim()}"`);
    } else {
      const next: ServiceItem[] = [
        ...services,
        {
          id: `svc-${Date.now()}`,
          number_label: String(services.length + 1).padStart(2, "0"),
          title: title.trim(),
          description: desc.trim(),
          category_slug: slug.trim() || "videos",
          deliverables: tags,
          display_order: services.length + 1,
          status: "published",
        },
      ];
      await onSave(next, `Added service "${title.trim()}"`);
    }
    reset();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4 border border-rule-strong bg-paper-card p-6">
        <div className="flex items-center justify-between border-b border-rule-strong pb-3">
          <h2 className="font-display text-xl font-bold text-ink">
            {editingId ? "Edit Service" : "Add Service"}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="font-mono text-xs text-cobalt">
              Cancel
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <input
            required
            placeholder="Service Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            placeholder="Linked Category Slug (e.g. videos, 3d-unreal, photos)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
        <textarea
          required
          rows={2}
          placeholder="Description *"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
        />
        <input
          placeholder="Deliverables (comma separated)"
          value={deliverables}
          onChange={(e) => setDeliverables(e.target.value)}
          className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
        />
        <button
          type="submit"
          disabled={saving}
          className="bg-cobalt px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-ink"
        >
          {editingId ? "Update Service" : "Add Service"}
        </button>
      </form>

      <div className="divide-y divide-rule border border-rule-strong bg-paper-card">
        {services.map((s) => (
          <div key={s.id} className="flex items-start justify-between gap-4 p-4">
            <div>
              <div className="font-display text-sm font-bold text-ink">
                <span className="mr-2 font-mono text-cobalt">{s.number_label}</span>
                {s.title}
              </div>
              <p className="mt-1 text-xs text-ink-muted">{s.description}</p>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button type="button" onClick={() => startEdit(s)} className="border border-rule-strong p-1.5 text-cobalt">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete service "${s.title}"?`)) {
                    void onSave(
                      services.filter((x) => x.id !== s.id),
                      `Deleted service "${s.title}"`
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

/* ==================== EXPERIENCE & EDUCATION PANEL ==================== */
export function AdminExperiencePanel({
  items,
  saving,
  onSave,
}: {
  items: ExperienceItem[];
  saving: boolean;
  onSave: (next: ExperienceItem[], msg: string) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kind, setKind] = useState<"experience" | "education">("experience");
  const [period, setPeriod] = useState("");
  const [title, setTitle] = useState("");
  const [org, setOrg] = useState("");
  const [summary, setSummary] = useState("");

  function reset() {
    setEditingId(null);
    setKind("experience");
    setPeriod("");
    setTitle("");
    setOrg("");
    setSummary("");
  }

  function startEdit(e: ExperienceItem) {
    setEditingId(e.id);
    setKind(e.kind);
    setPeriod(e.period);
    setTitle(e.title);
    setOrg(e.organization);
    setSummary(e.summary || "");
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!title.trim() || !period.trim()) return;
    if (editingId) {
      const next = items.map((i) =>
        i.id === editingId
          ? { ...i, kind, period: period.trim(), title: title.trim(), organization: org.trim(), summary: summary.trim() || undefined }
          : i
      );
      await onSave(next, `Updated "${title.trim()}"`);
    } else {
      const next: ExperienceItem[] = [
        {
          id: `exp-${Date.now()}`,
          kind,
          period: period.trim(),
          title: title.trim(),
          organization: org.trim(),
          summary: summary.trim() || undefined,
          display_order: items.length + 1,
          status: "published" as const,
        },
        ...items,
      ].map((x, idx) => ({ ...x, display_order: idx + 1 }));
      await onSave(next, `Added "${title.trim()}"`);
    }
    reset();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4 border border-rule-strong bg-paper-card p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as "experience" | "education")}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          >
            <option value="experience">Experience</option>
            <option value="education">Education</option>
          </select>
          <input
            required
            placeholder="Period (e.g. 2016 â€“ Present)"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            required
            placeholder="Role / Degree *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            required
            placeholder="Organization / Institution *"
            value={org}
            onChange={(e) => setOrg(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Summary (optional)"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
        />
        <button
          type="submit"
          disabled={saving}
          className="bg-cobalt px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-ink"
        >
          {editingId ? "Update Entry" : "Add Timeline Entry"}
        </button>
      </form>

      <div className="divide-y divide-rule border border-rule-strong bg-paper-card">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4 p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="border border-rule-strong px-1.5 py-0.5 font-mono text-[9px] uppercase text-cobalt">
                  {item.kind}
                </span>
                <span className="font-display text-sm font-bold text-ink">{item.title}</span>
              </div>
              <div className="font-mono text-[11px] text-ink-muted">
                {item.organization} â€¢ {item.period}
              </div>
            </div>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => startEdit(item)} className="border border-rule-strong p-1.5 text-cobalt">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete "${item.title}"?`)) {
                    void onSave(
                      items.filter((x) => x.id !== item.id),
                      `Deleted "${item.title}"`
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

/* ==================== SKILLS PANEL ==================== */
export function AdminSkillsPanel({
  skills,
  saving,
  onSave,
}: {
  skills: SkillItem[];
  saving: boolean;
  onSave: (next: SkillItem[], msg: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [discipline, setDiscipline] = useState("");
  const [iconUrl, setIconUrl] = useState("");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const next: SkillItem[] = [
      ...skills,
      {
        id: `sk-${Date.now()}`,
        name: name.trim(),
        discipline: discipline.trim() || "Creative Tool",
        icon_url: iconUrl.trim() || undefined,
        display_order: skills.length + 1,
        status: "published",
      },
    ];
    await onSave(next, `Added skill "${name.trim()}"`);
    setName("");
    setDiscipline("");
    setIconUrl("");
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="space-y-4 border border-rule-strong bg-paper-card p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            required
            placeholder="Software / Skill Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <input
            placeholder="Discipline (e.g. VFX Compositing)"
            value={discipline}
            onChange={(e) => setDiscipline(e.target.value)}
            className="border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
          <button
            type="submit"
            disabled={saving}
            className="bg-cobalt px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-ink"
          >
            + Add Software
          </button>
        </div>
        <UploadDropzone
          kind="image"
          currentUrl={iconUrl || null}
          label="Optional software icon PNG/WebP"
          onUploaded={(u) => setIconUrl(u)}
        />
      </form>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((s) => (
          <div key={s.id} className="flex items-center justify-between border border-rule-strong bg-paper-card p-4">
            <div className="flex items-center gap-3">
              {s.icon_url && <img src={s.icon_url} alt={s.name} className="h-8 w-8 object-contain" />}
              <div>
                <div className="font-display text-sm font-bold text-ink">{s.name}</div>
                <div className="font-mono text-[10px] text-ink-muted">{s.discipline}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Remove "${s.name}"?`)) {
                  void onSave(
                    skills.filter((x) => x.id !== s.id),
                    `Removed "${s.name}"`
                  );
                }
              }}
              className="border border-coral/40 p-1.5 text-coral"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== PROFILE, HERO & CV PANEL ==================== */
export function AdminProfilePanel({
  profile,
  saving,
  onSave,
}: {
  profile: SiteProfile;
  saving: boolean;
  onSave: (next: SiteProfile, msg: string) => Promise<void>;
}) {
  const [form, setForm] = useState<SiteProfile>(profile);

  function set<K extends keyof SiteProfile>(key: K, val: SiteProfile[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const cleanReel = extractYouTubeId(form.intro_reel_youtube_id) || form.intro_reel_youtube_id;
        void onSave({ ...form, intro_reel_youtube_id: cleanReel }, "Updated Hero, Profile & Contact settings");
      }}
      className="space-y-6 border border-rule-strong bg-paper-card p-6"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Full Name</label>
          <input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Availability Badge</label>
          <input
            value={form.availability_badge}
            onChange={(e) => set("availability_badge", e.target.value)}
            className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Primary Role Headline</label>
          <input
            value={form.role_primary}
            onChange={(e) => set("role_primary", e.target.value)}
            className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Secondary Role Headline</label>
          <input
            value={form.role_secondary}
            onChange={(e) => set("role_secondary", e.target.value)}
            className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Hero Bio</label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => set("bio", e.target.value)}
          className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
        />
      </div>

      <div>
        <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">
          Handwritten Director Note (Hero Annotation)
        </label>
        <input
          value={form.director_note}
          onChange={(e) => set("director_note", e.target.value)}
          className="w-full border border-rule-strong bg-paper px-3 py-2.5 font-sans text-sm text-cobalt outline-none focus:border-cobalt"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <UploadDropzone
          kind="image"
          currentUrl={form.hero_image_url}
          label="Hero Portrait Photo (drag & drop to replace)"
          onUploaded={(url) => set("hero_image_url", url)}
        />
        <UploadDropzone
          kind="document"
          currentUrl={form.cv_url}
          label="Downloadable CV Document (PDF)"
          onUploaded={(url) => set("cv_url", url)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 border-t border-rule-strong pt-5 md:grid-cols-2">
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Showreel YouTube URL / ID</label>
          <input
            value={form.intro_reel_youtube_id}
            onChange={(e) => set("intro_reel_youtube_id", e.target.value)}
            className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Primary Contact Email</label>
          <input
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Phone / WhatsApp Display</label>
          <input
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Location</label>
          <input
            value={form.location}
            onChange={(e) => set("location", e.target.value)}
            className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Upwork Profile URL</label>
          <input
            value={form.upwork_url}
            onChange={(e) => set("upwork_url", e.target.value)}
            className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Instagram URL</label>
          <input
            value={form.instagram_url}
            onChange={(e) => set("instagram_url", e.target.value)}
            className="w-full border border-rule-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cobalt"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="bg-cobalt px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-ink"
      >
        {saving ? "Saving..." : "Save Profile & Site Settings"}
      </button>
    </form>
  );
}

/* ==================== INQUIRIES PANEL ==================== */
export function AdminInquiriesPanel({
  inquiries,
  onSave,
}: {
  inquiries: InquiryItem[];
  onSave: (next: InquiryItem[], msg: string) => Promise<void>;
}) {
  if (!inquiries.length) {
    return (
      <div className="border border-dashed border-rule-strong bg-paper-card p-12 text-center font-mono text-xs text-ink-muted">
        No contact inquiries yet. Submissions from the Call Sheet form will appear here automatically.
      </div>
    );
  }

  return (
    <div className="divide-y divide-rule border border-rule-strong bg-paper-card">
      {inquiries.map((inq) => (
        <div key={inq.id} className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-display text-sm font-bold text-ink">
                {inq.first_name} {inq.last_name || ""}
              </span>
              <span className="ml-2 font-mono text-xs text-cobalt">{inq.email}</span>
              {inq.phone && (
                <span className="ml-2 font-mono text-xs text-ink-muted">â€¢ {inq.phone}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={inq.status}
                onChange={(e) =>
                  void onSave(
                    inquiries.map((x) =>
                      x.id === inq.id
                        ? { ...x, status: e.target.value as InquiryItem["status"] }
                        : x
                    ),
                    "Updated inquiry status"
                  )
                }
                className="border border-rule-strong bg-paper px-2 py-1 font-mono text-[10px] uppercase text-ink"
              >
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
                <option value="archived">Archived</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Delete this inquiry?")) {
                    void onSave(
                      inquiries.filter((x) => x.id !== inq.id),
                      "Deleted inquiry"
                    );
                  }
                }}
                className="border border-coral/40 p-1.5 text-coral"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            Service: {inq.service || "General"} â€¢ {new Date(inq.created_at).toLocaleString()}
          </div>
          <p className="whitespace-pre-wrap border-l-2 border-cobalt/60 pl-3 text-sm text-ink">
            {inq.message}
          </p>
        </div>
      ))}
    </div>
  );
}
