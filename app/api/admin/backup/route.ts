import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDatabase } from "@/lib/data/store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const db = await readDatabase();
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(db, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="subhan-portfolio-backup-${stamp}.json"`,
    },
  });
}
