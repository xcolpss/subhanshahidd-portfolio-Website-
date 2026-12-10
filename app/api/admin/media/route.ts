import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getAdminSession } from "@/lib/auth";

interface MediaEntry {
  url: string;
  name: string;
  folder: string;
  sizeKb: number;
}

const SCAN_DIRS = ["photos", "stills", "thumbnails", "skills", "uploads"];
const IMG_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const publicDir = path.join(process.cwd(), "public");
  const items: MediaEntry[] = [];

  for (const topFile of ["hero.jpg", "logo.png"]) {
    const full = path.join(publicDir, topFile);
    if (fs.existsSync(full)) {
      const stat = fs.statSync(full);
      items.push({
        url: `/${topFile}`,
        name: topFile,
        folder: "root",
        sizeKb: Math.round(stat.size / 1024),
      });
    }
  }

  for (const dir of SCAN_DIRS) {
    const abs = path.join(publicDir, dir);
    if (!fs.existsSync(abs)) continue;
    for (const entry of fs.readdirSync(abs)) {
      const full = path.join(abs, entry);
      const stat = fs.statSync(full);
      if (!stat.isFile()) continue;
      if (!IMG_EXT.has(path.extname(entry).toLowerCase())) continue;
      items.push({
        url: `/${dir}/${entry}`,
        name: entry,
        folder: dir,
        sizeKb: Math.round(stat.size / 1024),
      });
    }
  }

  return NextResponse.json({ ok: true, items });
}
