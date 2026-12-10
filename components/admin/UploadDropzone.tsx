"use client";

import { useRef, useState } from "react";
import { Upload, FileText, Loader2 } from "lucide-react";

interface UploadDropzoneProps {
  kind?: "image" | "document";
  currentUrl?: string | null;
  onUploaded: (url: string) => void;
  label?: string;
}

export default function UploadDropzone({
  kind = "image",
  currentUrl,
  onUploaded,
  label = "Drop image here or click to upload",
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.url) {
        throw new Error(json.error || "Upload failed");
      }
      onUploaded(json.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) void uploadFile(f);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer items-center gap-4 border border-dashed p-3.5 transition-colors ${
          dragging
            ? "border-cobalt bg-cobalt-soft"
            : "border-rule-strong bg-paper hover:border-cobalt"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={kind === "document" ? "application/pdf" : "image/*"}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void uploadFile(f);
            e.target.value = "";
          }}
        />

        {kind === "image" && currentUrl ? (
          <img
            src={currentUrl}
            alt="Preview"
            className="h-14 w-16 shrink-0 border border-rule-strong object-cover bg-darkroom"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-rule-strong bg-paper-card text-cobalt">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : kind === "document" ? (
              <FileText className="h-4 w-4" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold text-ink">
            {uploading ? "Uploading file..." : label}
          </div>
          <div className="truncate font-mono text-[11px] text-ink-muted">
            {currentUrl
              ? `Current: ${currentUrl}`
              : kind === "document"
              ? "PDF up to 15 MB"
              : "JPG, PNG, WebP or GIF up to 15 MB"}
          </div>
        </div>
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-coral">{error}</p>}
    </div>
  );
}
