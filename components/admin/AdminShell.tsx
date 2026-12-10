"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Film,
  ImageIcon,
  FolderKanban,
  MessageSquareQuote,
  Video,
  Share2,
  BarChart3,
  Briefcase,
  GraduationCap,
  Wrench,
  UserCircle2,
  Inbox,
  Download,
  LogOut,
  ExternalLink,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  Plus,
} from "lucide-react";
import type { PortfolioDatabase } from "@/lib/types";
import AdminProjectsPanel from "./AdminProjectsPanel";
import AdminMediaLibraryPanel from "./AdminMediaLibraryPanel";
import {
  AdminChannelsPanel,
  AdminReviewsPanel,
  AdminVideoTestimonialsPanel,
} from "./AdminSocialProofPanels";
import {
  AdminCategoriesPanel,
  AdminExperiencePanel,
  AdminInquiriesPanel,
  AdminProfilePanel,
  AdminServicesPanel,
  AdminSkillsPanel,
  AdminStatsPanel,
} from "./AdminStudioPanels";

type SectionKey =
  | "overview"
  | "projects"
  | "media"
  | "categories"
  | "reviews"
  | "video_testimonials"
  | "channels"
  | "stats"
  | "services"
  | "experience"
  | "skills"
  | "profile"
  | "inquiries";

const NAV_ITEMS: {
  key: SectionKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "projects", label: "Portfolio Works", icon: Film },
  { key: "media", label: "Media Library", icon: ImageIcon },
  { key: "categories", label: "Categories", icon: FolderKanban },
  { key: "reviews", label: "Written Reviews", icon: MessageSquareQuote },
  { key: "video_testimonials", label: "Video Testimonials", icon: Video },
  { key: "channels", label: "Channels & Clients", icon: Share2 },
  { key: "stats", label: "Statistics", icon: BarChart3 },
  { key: "services", label: "Services", icon: Briefcase },
  { key: "experience", label: "Experience & Edu", icon: GraduationCap },
  { key: "skills", label: "Skills & Software", icon: Wrench },
  { key: "profile", label: "Hero, Profile & CV", icon: UserCircle2 },
  { key: "inquiries", label: "Contact Inquiries", icon: Inbox },
];

export default function AdminShell({
  initialData,
  username,
}: {
  initialData: PortfolioDatabase;
  username: string;
}) {
  const router = useRouter();
  const [db, setDb] = useState<PortfolioDatabase>(initialData);
  const [active, setActive] = useState<SectionKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function showToast(type: "ok" | "err", text: string) {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4000);
  }

  async function saveSection<K extends keyof PortfolioDatabase>(
    section: K,
    value: PortfolioDatabase[K],
    successMsg: string
  ) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, value }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: PortfolioDatabase;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "Failed to save changes.");
      }
      setDb(json.data);
      showToast("ok", successMsg);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const unreadInquiries = db.inquiries.filter((i) => i.status === "new").length;
  const draftProjects = db.projects.filter((p) => p.status === "draft").length;

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-rule-strong bg-ink text-paper transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-paper/15 px-5">
          <div>
            <div className="font-display text-base font-bold text-paper">
              SUBHAN<span className="text-coral">.</span> CMS
            </div>
            <div className="font-mono text-[11px] text-paper/60">
              Signed in as {username}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-1 text-paper/70 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActive(key);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center justify-between px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                active === key
                  ? "bg-cobalt font-semibold text-white"
                  : "text-paper/75 hover:bg-paper/10 hover:text-paper"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </span>
              {key === "inquiries" && unreadInquiries > 0 && (
                <span className="bg-signal px-1.5 py-0.5 text-[10px] font-bold text-charcoal">
                  {unreadInquiries}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="space-y-2 border-t border-paper/15 p-3">
          <a
            href="/api/admin/backup"
            className="flex w-full items-center justify-center gap-2 border border-paper/25 bg-paper/5 px-3 py-2 font-mono text-xs text-paper transition-colors hover:border-coral hover:text-coral"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON Backup
          </a>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center justify-center gap-2 border border-coral/40 px-3 py-2 font-mono text-xs text-coral transition-colors hover:bg-coral hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-rule-strong bg-paper/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="border border-ink bg-paper-card p-2 text-ink lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-display text-lg font-bold text-ink sm:text-xl">
              {NAV_ITEMS.find((n) => n.key === active)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActive("projects")}
              className="hidden items-center gap-1.5 border border-ink bg-cobalt px-3 py-2 font-mono text-xs font-semibold text-white hover:bg-ink sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              Quick Add
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-rule-strong bg-paper-card px-3 py-2 font-mono text-xs font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt"
            >
              Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 border px-4 py-3 text-xs font-medium shadow-editorial-lg ${
              toast.type === "ok"
                ? "border-sage bg-paper-card text-sage"
                : "border-coral bg-paper-card text-coral"
            }`}
          >
            {toast.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8">
          <div className="mx-auto max-w-6xl">
            {active === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[
                    {
                      label: "Portfolio Works",
                      value: db.projects.length,
                      sub: draftProjects ? `${draftProjects} draft` : "All published",
                      go: "projects" as SectionKey,
                    },
                    {
                      label: "Written Reviews",
                      value: db.reviews.length,
                      sub: "All genuine preserved",
                      go: "reviews" as SectionKey,
                    },
                    {
                      label: "Video Testimonials",
                      value: db.video_testimonials.length,
                      sub: "9:16 client takes",
                      go: "video_testimonials" as SectionKey,
                    },
                    {
                      label: "Contact Inquiries",
                      value: db.inquiries.length,
                      sub: `${unreadInquiries} unread`,
                      go: "inquiries" as SectionKey,
                    },
                  ].map((card) => (
                    <button
                      key={card.label}
                      type="button"
                      onClick={() => setActive(card.go)}
                      className="border border-ink bg-paper-card p-5 text-left shadow-editorial transition-transform hover:-translate-y-0.5 hover:border-cobalt"
                    >
                      <div className="font-mono text-xs text-ink-muted">
                        {card.label}
                      </div>
                      <div className="mt-2 font-display text-3xl font-bold text-cobalt">
                        {card.value}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-ink-muted">
                        {card.sub}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="border border-ink bg-paper-card p-6 shadow-editorial">
                  <div className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-coral">
                    Local Studio CMS • Instant Live Sync
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold text-ink">
                    Manage your entire portfolio without touching code.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-ink-muted">
                    All edits persist to your isolated local CMS store and sync
                    immediately to localhost. Production Supabase remains
                    untouched until you authorize deployment.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setActive("projects")}
                      className="inline-flex items-center gap-2 border border-ink bg-cobalt px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-ink"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add / Manage Works
                    </button>
                    <button
                      type="button"
                      onClick={() => setActive("media")}
                      className="border border-ink bg-paper px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:border-cobalt hover:text-cobalt"
                    >
                      Open Media Library
                    </button>
                    <button
                      type="button"
                      onClick={() => setActive("profile")}
                      className="border border-rule-strong bg-paper px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-ink hover:border-cobalt hover:text-cobalt"
                    >
                      Edit Hero, Reel &amp; CV
                    </button>
                  </div>
                </div>
              </div>
            )}

            {active === "projects" && (
              <AdminProjectsPanel
                projects={db.projects}
                categories={db.categories}
                saving={saving}
                onSaveProjects={(next, msg) => saveSection("projects", next, msg)}
              />
            )}

            {active === "media" && <AdminMediaLibraryPanel />}

            {active === "categories" && (
              <AdminCategoriesPanel
                categories={db.categories}
                saving={saving}
                onSave={(next, msg) => saveSection("categories", next, msg)}
              />
            )}

            {active === "reviews" && (
              <AdminReviewsPanel
                reviews={db.reviews}
                saving={saving}
                onSave={(next, msg) => saveSection("reviews", next, msg)}
              />
            )}

            {active === "video_testimonials" && (
              <AdminVideoTestimonialsPanel
                items={db.video_testimonials}
                saving={saving}
                onSave={(next, msg) => saveSection("video_testimonials", next, msg)}
              />
            )}

            {active === "channels" && (
              <AdminChannelsPanel
                channels={db.channels}
                saving={saving}
                onSave={(next, msg) => saveSection("channels", next, msg)}
              />
            )}

            {active === "stats" && (
              <AdminStatsPanel
                stats={db.stats}
                saving={saving}
                onSave={(next, msg) => saveSection("stats", next, msg)}
              />
            )}

            {active === "services" && (
              <AdminServicesPanel
                services={db.services}
                saving={saving}
                onSave={(next, msg) => saveSection("services", next, msg)}
              />
            )}

            {active === "experience" && (
              <AdminExperiencePanel
                items={db.experience}
                saving={saving}
                onSave={(next, msg) => saveSection("experience", next, msg)}
              />
            )}

            {active === "skills" && (
              <AdminSkillsPanel
                skills={db.skills}
                saving={saving}
                onSave={(next, msg) => saveSection("skills", next, msg)}
              />
            )}

            {active === "profile" && (
              <AdminProfilePanel
                profile={db.profile}
                saving={saving}
                onSave={(next, msg) => saveSection("profile", next, msg)}
              />
            )}

            {active === "inquiries" && (
              <AdminInquiriesPanel
                inquiries={db.inquiries}
                onSave={(next, msg) => saveSection("inquiries", next, msg)}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
