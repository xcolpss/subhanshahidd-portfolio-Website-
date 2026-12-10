import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { readDatabase, writeDatabase } from "@/lib/data/store";
import type { PortfolioDatabase } from "@/lib/types";

const ALLOWED_SECTIONS = new Set<keyof PortfolioDatabase>([
  "profile",
  "stats",
  "categories",
  "projects",
  "services",
  "experience",
  "skills",
  "reviews",
  "video_testimonials",
  "channels",
  "inquiries",
]);

function revalidatePublicRoutes() {
  revalidatePath("/");
  revalidatePath("/showcase");
  revalidatePath("/reviews");
  revalidatePath("/video-testimonials");
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const db = await readDatabase();
  return NextResponse.json({ ok: true, data: db, user: session.sub });
}

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      section?: keyof PortfolioDatabase;
      value?: unknown;
    };

    if (!body.section || !ALLOWED_SECTIONS.has(body.section)) {
      return NextResponse.json(
        { ok: false, error: "Invalid or unsupported section." },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const updated: PortfolioDatabase = {
      ...db,
      [body.section]: body.value,
    };

    const saved = await writeDatabase(updated);
    revalidatePublicRoutes();

    return NextResponse.json({ ok: true, data: saved });
  } catch (err) {
    console.error("Admin content PUT error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to save changes." },
      { status: 500 }
    );
  }
}
