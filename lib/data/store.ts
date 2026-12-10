import fs from "fs";
import path from "path";
import type { PortfolioDatabase } from "@/lib/types";
import { INITIAL_DB } from "@/lib/seed-data";
import { normalizeProjectCategory } from "@/lib/categories";

const IS_SERVERLESS = Boolean(process.env.VERCEL);
const LOCAL_DB_DIR = IS_SERVERLESS
  ? path.join("/tmp", "subhan-studio-cms")
  : path.join(process.cwd(), "data", "local");
const LOCAL_DB_PATH = path.join(LOCAL_DB_DIR, "cms-db.json");
let memoryFallbackDb: PortfolioDatabase | null = null;

const REAL_SHOWCASE_UPDATES: Record<
  string,
  { title: string; description: string; category: string; featured: boolean }
> = {
  OsNbwJviA0o: {
    title: "Beyond the Headlines",
    description:
      "Documentary-style storytelling combining cinematic editing, motion graphics and integrated 3D visuals.",
    category: "Video Editing",
    featured: true,
  },
  "A0ERK-yU7wg": {
    title: "Reality, Reimagined",
    description:
      "A documentary-style production blending AI-generated visual elements, 3D environments and cinematic editing.",
    category: "VFX / Unreal Engine",
    featured: true,
  },
  LGVvrcEQmgk: {
    title: "Worlds Beyond Reality",
    description:
      "A CGI-driven short film showcasing 3D visual storytelling and cinematic worldbuilding.",
    category: "3D / CGI",
    featured: true,
  },
  ZzmeE2ooYJ8: {
    title: "The Little Worldbuilders",
    description:
      "An educational production combining custom 3D environments, animated elements, motion graphics and video editing to create an engaging visual experience.",
    category: "3D / CGI",
    featured: true,
  },
};

function migrateToV7(db: PortfolioDatabase): PortfolioDatabase {
  const updatedProjects = db.projects.map((p) => {
    const patch = p.youtube_id ? REAL_SHOWCASE_UPDATES[p.youtube_id] : undefined;
    if (patch) {
      return {
        ...p,
        title: patch.title,
        description: patch.description,
        category: patch.category,
        featured: patch.featured,
      };
    }
    return {
      ...p,
      category: normalizeProjectCategory(p),
    };
  });

  // Put the 4 real featured projects cleanly at the front of display_order
  const featuredIds = new Set(Object.keys(REAL_SHOWCASE_UPDATES));
  const top = updatedProjects.filter((p) => p.youtube_id && featuredIds.has(p.youtube_id));
  const rest = updatedProjects.filter((p) => !(p.youtube_id && featuredIds.has(p.youtube_id)));
  const ordered = [...top, ...rest].map((p, i) => ({ ...p, display_order: i + 1 }));

  return {
    ...db,
    version: 7,
    projects: ordered,
    updated_at: new Date().toISOString(),
  };
}

function ensureLocalDb(): PortfolioDatabase {
  try {
    if (!fs.existsSync(LOCAL_DB_DIR)) {
      fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      const initial = migrateToV7(structuredClone(INITIAL_DB));
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initial, null, 2), "utf8");
      memoryFallbackDb = initial;
      return initial;
    }
    const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as PortfolioDatabase;
    if (!parsed.version || parsed.version < 7) {
      const upgraded = migrateToV7(parsed);
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(upgraded, null, 2), "utf8");
      memoryFallbackDb = upgraded;
      return upgraded;
    }
    memoryFallbackDb = parsed;
    return parsed;
  } catch {
    if (!memoryFallbackDb) {
      memoryFallbackDb = migrateToV7(structuredClone(INITIAL_DB));
    }
    return memoryFallbackDb;
  }
}

export async function readDatabase(): Promise<PortfolioDatabase> {
  return ensureLocalDb();
}

export async function writeDatabase(db: PortfolioDatabase): Promise<PortfolioDatabase> {
  const nextDb: PortfolioDatabase = {
    ...db,
    updated_at: new Date().toISOString(),
  };
  memoryFallbackDb = nextDb;
  try {
    if (!fs.existsSync(LOCAL_DB_DIR)) {
      fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
    }
    const tmpPath = `${LOCAL_DB_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(nextDb, null, 2), "utf8");
    fs.renameSync(tmpPath, LOCAL_DB_PATH);
  } catch {
    // Graceful in-memory fallback if filesystem is read-only
  }
  return nextDb;
}

export async function getPublicPortfolioData() {
  const db = await readDatabase();
  const sortOrder = <T extends { display_order: number }>(arr: T[]) =>
    [...arr].sort((a, b) => a.display_order - b.display_order);

  return {
    profile: db.profile,
    stats: sortOrder(db.stats),
    categories: sortOrder(db.categories),
    projects: sortOrder(
      db.projects
        .filter((p) => p.status === "published")
        .map((p) => ({ ...p, category: normalizeProjectCategory(p) }))
    ),
    services: sortOrder(db.services.filter((s) => s.status === "published")),
    experience: sortOrder(
      db.experience.filter((e) => e.status === "published" && e.kind === "experience")
    ),
    education: sortOrder(
      db.experience.filter((e) => e.status === "published" && e.kind === "education")
    ),
    skills: sortOrder(db.skills.filter((s) => s.status === "published")),
    reviews: sortOrder(db.reviews.filter((r) => r.status === "published")),
    videoTestimonials: sortOrder(
      db.video_testimonials.filter((v) => v.status === "published")
    ),
    channels: sortOrder(db.channels.filter((c) => c.status === "published")),
  };
}
