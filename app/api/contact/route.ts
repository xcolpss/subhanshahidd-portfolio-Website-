import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { readDatabase, writeDatabase } from "@/lib/data/store";

const ContactSchema = z.object({
  firstName: z.string().trim().min(1, "Your name is required").max(100),
  lastName: z.string().trim().max(80).optional().default(""),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z.string().trim().max(40).optional().default(""),
  company: z.string().trim().max(120).optional().default(""),
  country: z.string().trim().max(80).optional().default(""),
  service: z.string().trim().max(100).optional().default("Long-form video editing"),
  collaborationType: z.string().trim().max(80).optional().default("Not sure yet"),
  deliverables: z.string().trim().max(300).optional().default(""),
  budget: z.string().trim().max(80).optional().default("Open to discussing budget"),
  deadline: z.string().trim().max(120).optional().default(""),
  referenceLinks: z.string().trim().max(500).optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few details about your project (at least 10 characters)")
    .max(4000),
  hp: z.string().optional().default(""),
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const rateMap = new Map<string, { count: number; resetAt: number }>();
const recentFingerprints = new Map<string, number>();

function checkContactRateLimit(ip: string): boolean {
  const now = Date.now();
  if (rateMap.size >= 200) {
    for (const [k, v] of rateMap.entries()) {
      if (v.resetAt <= now) rateMap.delete(k);
    }
  }
  const entry = rateMap.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateMap.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 6) return false;
  entry.count += 1;
  return true;
}

function isDuplicateSubmission(email: string, message: string): boolean {
  const now = Date.now();
  if (recentFingerprints.size >= 200) {
    for (const [k, ts] of recentFingerprints.entries()) {
      if (now - ts >= 30_000) recentFingerprints.delete(k);
    }
  }
  const key = `${email.toLowerCase()}::${message.slice(0, 120)}`;
  const prev = recentFingerprints.get(key);
  if (prev && now - prev < 30_000) return true;
  recentFingerprints.set(key, now);
  return false;
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!checkContactRateLimit(ip)) {
      return NextResponse.json(
        { ok: false, error: "Too many submissions. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const raw = await req.json();
    const parsed = ContactSchema.safeParse(raw);
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || "Please check the required fields.";
      return NextResponse.json({ ok: false, error: firstErr }, { status: 400 });
    }

    const {
      firstName,
      lastName,
      email,
      phone,
      company,
      country,
      service,
      collaborationType,
      deliverables,
      budget,
      deadline,
      referenceLinks,
      message,
      hp,
    } = parsed.data;

    // Honeypot spam trap
    if (hp) {
      return NextResponse.json({ ok: true });
    }

    if (isDuplicateSubmission(email, message)) {
      return NextResponse.json(
        { ok: false, error: "This inquiry was already submitted moments ago." },
        { status: 409 }
      );
    }

    // Persist inquiry safely to local CMS database (never mutates production Supabase)
    const db = await readDatabase();
    const inquiry = {
      id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      first_name: firstName,
      last_name: lastName || undefined,
      email,
      phone: phone || undefined,
      company: company || undefined,
      country: country || undefined,
      service: service || undefined,
      collaboration_type: collaborationType || undefined,
      deliverables: deliverables || undefined,
      budget: budget || undefined,
      deadline: deadline || undefined,
      reference_links: referenceLinks || undefined,
      message,
      status: "new" as const,
      created_at: new Date().toISOString(),
    };
    db.inquiries = [inquiry, ...(db.inquiries || [])];
    await writeDatabase(db);

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const to = (process.env.TO_EMAIL || db.profile.email || "rajasubhanahmed@gmail.com").trim();

    if (!resendApiKey) {
      return NextResponse.json({ ok: true, stored: true, emailSent: false, id: inquiry.id });
    }

    const resend = new Resend(resendApiKey);
    const html = `
      <h2>New Studio Project Inquiry</h2>
      <p><b>Name:</b> ${escapeHtml(firstName)} ${escapeHtml(lastName)}</p>
      <p><b>Email:</b> ${escapeHtml(email)}</p>
      <p><b>Company / Channel:</b> ${escapeHtml(company || "-")}</p>
      <p><b>Country:</b> ${escapeHtml(country || "-")}</p>
      <p><b>Project Type:</b> ${escapeHtml(service || "-")}</p>
      <p><b>Collaboration Type:</b> ${escapeHtml(collaborationType || "-")}</p>
      <p><b>Expected Deliverables:</b> ${escapeHtml(deliverables || "-")}</p>
      <p><b>Approximate Budget:</b> ${escapeHtml(budget || "-")}</p>
      <p><b>Expected Deadline:</b> ${escapeHtml(deadline || "-")}</p>
      <p><b>Reference Links:</b> ${escapeHtml(referenceLinks || "-")}</p>
      <p><b>Project Description:</b></p>
      <p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>
    `;

    const from = (
      process.env.FROM_EMAIL || "Subhan Shahid Creative Studio <onboarding@resend.dev>"
    ).trim();
    const { error } = await resend.emails.send({
      from,
      to: [to],
      subject: `Studio Inquiry [${collaborationType}]: ${service} — ${firstName}`,
      html,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ ok: true, stored: true, emailSent: false, id: inquiry.id });
    }

    return NextResponse.json({ ok: true, stored: true, emailSent: true, id: inquiry.id });
  } catch (err) {
    console.error("Contact route error:", err);
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }
}
