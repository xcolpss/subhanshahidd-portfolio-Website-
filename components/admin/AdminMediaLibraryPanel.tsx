"use client";

import { useEffect, useState } from "react";
import { Copy, Check, RefreshCw } from "lucide-react";
import UploadDropzone from "./UploadDropzone";

interface MediaEntry {
  url: string;
  name: string;
  folder: string;
  sizeKb: number;
}

export default function AdminMediaLibraryPanel() {
  const [items, setItems] = useState<MediaEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [folderFilter, setFolderFilter] = useState("all");
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  async function loadMedia() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media");
      const json = (await res.json()) as { ok?: boolean; items?: MediaEntry[] };
      if (json.ok && json.items) setItems(json.items);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMedia();
  }, []);

  const folders = Array.from(new Set(items.map((i) => i.folder)));
  const visible =
    folderFilter === "all"
      ? items
      : items.filter((i) => i.folder === folderFilter);

  function copyPath(url: string) {
    void navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    window.setTimeout(() => setCopiedUrl((c) => (c === url ? null : c)), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="border border-ink bg-paper-card p-6 shadow-editorial">
        <div className="mb-3 font-mono text-xs font-semibold text-coral">
          UPLOAD NEW IMAGE ASSET
        </div>
        <UploadDropzone
          kind="image"
          label="Drop an image to add it to your Media Library"
          onUploaded={() => void loadMedia()}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFolderFilter("all")}
            className={`border px-3 py-1.5 font-mono text-xs font-semibold ${
              folderFilter === "all"
                ? "border-ink bg-cobalt text-white"
                : "border-rule-strong bg-paper-card text-ink"
            }`}
          >
            All ({items.length})
          </button>
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolderFilter(f)}
              className={`border px-3 py-1.5 font-mono text-xs font-semibold ${
                folderFilter === f
                  ? "border-ink bg-cobalt text-white"
                  : "border-rule-strong bg-paper-card text-ink"
              }`}
            >
              /{f} ({items.filter((i) => i.folder === f).length})
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void loadMedia()}
          className="inline-flex items-center gap-1.5 border border-rule-strong bg-paper-card px-3 py-1.5 font-mono text-xs text-ink hover:border-cobalt hover:text-cobalt"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((m) => (
          <div
            key={m.url}
            className="flex flex-col border border-rule-strong bg-paper-card"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-darkroom">
              <img
                src={m.url}
                alt={m.name}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-rule p-2.5">
              <div className="min-w-0">
                <div className="truncate font-mono text-xs font-medium text-ink">
                  {m.name}
                </div>
                <div className="font-mono text-[10px] text-ink-muted">
                  /{m.folder} • {m.sizeKb} KB
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyPath(m.url)}
                title="Copy path"
                className="shrink-0 border border-rule-strong bg-paper p-1.5 text-ink hover:border-cobalt hover:text-cobalt"
              >
                {copiedUrl === m.url ? (
                  <Check className="h-3.5 w-3.5 text-sage" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
