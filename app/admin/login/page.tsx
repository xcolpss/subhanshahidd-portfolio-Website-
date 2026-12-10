"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft, AlertCircle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || "Invalid credentials.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12 paper-texture">
      <div className="w-full max-w-md border border-ink bg-paper-card p-8 shadow-hard-cobalt sm:p-10">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 font-mono text-xs font-medium text-ink-muted transition-colors hover:text-cobalt"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center border border-ink bg-cobalt text-white">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-coral">
              Studio Control Room
            </div>
            <h1 className="font-display text-2xl font-bold text-ink">
              Admin Sign In
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block font-mono text-xs font-medium text-ink">
              Username
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              className="w-full border border-rule-strong bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-cobalt focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-xs font-medium text-ink">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full border border-rule-strong bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-cobalt focus:bg-white"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 border border-coral bg-coral/10 px-3.5 py-2.5 text-xs font-medium text-coral">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-ink bg-cobalt py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-ink disabled:opacity-60"
          >
            {loading ? "Authenticating..." : "Sign In to Studio CMS"}
          </button>
        </form>

        <p className="mt-6 border-t border-rule pt-4 font-mono text-[11px] leading-relaxed text-ink-muted">
          Protected by server-side salted scrypt verification &amp; HTTP-only
          signed sessions. Rotate development credentials before production.
        </p>
      </div>
    </div>
  );
}
