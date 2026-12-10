import crypto from "crypto";
import { cookies } from "next/headers";
import {
  LEGACY_SESSION_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "./session-edge";

const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

function pruneExpired(map: Map<string, { count: number; resetAt: number }>, now: number) {
  if (map.size < 200) return;
  for (const [k, v] of map.entries()) {
    if (v.resetAt <= now) map.delete(k);
  }
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  pruneExpired(attempts, now);
  const rec = attempts.get(ip);
  if (!rec || rec.resetAt <= now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true };
  }
  if (rec.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((rec.resetAt - now) / 1000) };
  }
  rec.count += 1;
  return { allowed: true };
}

export function resetLoginRateLimit(ip: string): void {
  attempts.delete(ip);
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedHash = process.env.ADMIN_PASSWORD_HASH;
  if (!expectedUser || !expectedHash || !expectedHash.includes(":")) {
    return false;
  }

  const userBuf = Buffer.from(username.trim());
  const expectedUserBuf = Buffer.from(expectedUser.trim());
  const userMatches =
    userBuf.length === expectedUserBuf.length &&
    crypto.timingSafeEqual(userBuf, expectedUserBuf);

  const [salt, storedHex] = expectedHash.split(":");
  if (!salt || !storedHex) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHex, "hex");
  const passMatches =
    derived.length === storedBuf.length &&
    crypto.timingSafeEqual(derived, storedBuf);

  return userMatches && passMatches;
}

export async function createAdminSession(username: string): Promise<void> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured.");
  const token = await signSessionToken(username, secret);
  // Session cookie (omits maxAge so it clears when the browser closes; server-side HMAC exp still enforces 2h TTL)
  cookies().set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export function clearAdminSession(): void {
  const expiredOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
  cookies().set(SESSION_COOKIE_NAME, "", expiredOpts);
  cookies().set(LEGACY_SESSION_COOKIE_NAME, "", expiredOpts);
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const token = cookies().get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token, process.env.SESSION_SECRET);
}
