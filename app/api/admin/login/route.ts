import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkLoginRateLimit,
  createAdminSession,
  resetLoginRateLimit,
  verifyAdminCredentials,
} from "@/lib/auth";

const LoginSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkLoginRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Too many login attempts. Try again in ${rate.retryAfterSec ?? 60}s.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Please enter both username and password." },
        { status: 400 }
      );
    }

    const valid = verifyAdminCredentials(parsed.data.username, parsed.data.password);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "Invalid username or password." },
        { status: 401 }
      );
    }

    resetLoginRateLimit(ip);
    await createAdminSession(parsed.data.username);

    return NextResponse.json({ ok: true, user: parsed.data.username });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { ok: false, error: "Authentication service error." },
      { status: 500 }
    );
  }
}
