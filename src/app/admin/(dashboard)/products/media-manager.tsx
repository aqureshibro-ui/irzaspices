"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon, Link2, Loader2, UploadCloud, X } from "lucide-react";

function isRemote(url: string): boolean {
  return /^https?:\/\//i.test(url) || url.startsWith("/");
}

export function MediaManager({ initialImages }: { initialImages: string[] }) {
  const [images, setImages] = useState<string[]>(initialImages);
  const [url, setUrl] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function addUrl(value: string) {
    const clean = value.trim();
    if (!clean) return;
    if (!isRemote(clean)) {
      setError("Use a full https:// media URL or a /uploads path.");
      return;
    }
    if (images.includes(clean)) {
      setError("That image is already in the gallery.");
      return;
    }
    setImages((current) => [...current, clean]);
    setUrl("");
    setError(null);
  }

  async function uploadFiles(files: FileList | File[]) {
    const items = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (items.length === 0) {
      setError("Choose an image file (JPG, PNG, WebP, AVIF or GIF).");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const uploaded: string[] = [];
      for (const file of items) {
        if (file.size > 8 * 1024 * 1024) {
          setError(`${file.name} is larger than 8 MB.`);
          continue;
        }
        const body = new FormData();
        body.append("file", file);
        const response = await fetch("/api/admin/upload", { method: "POST", body });
        const data = (await response.json()) as { url?: string; error?: string };
        if (!response.ok || !data.url) {
          setError(data.error ?? `Could not upload ${file.name}.`);
          continue;
        }
        uploaded.push(data.url);
      }
      if (uploaded.length) {
        setImages((current) => [...current, ...uploaded.filter((item) => !current.includes(item))]);
      }
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function move(index: number, direction: -1 | 1) {
    setImages((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <input type="hidden" name="images" value={images.join("\n")} />

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void uploadFiles(event.dataTransfer.files);
        }}
        className={`rounded-xl border-2 border-dashed p-4 transition-colors ${
          dragging ? "border-gold bg-gold-soft/40" : "border-border bg-surface-2/30"
        }`}
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand">
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <UploadCloud className="h-5 w-5" />}
          </span>
          <p className="text-[12.5px] font-medium text-fg">
            {uploading ? "Uploading…" : "Drag & drop product photos here"}
          </p>
          <p className="text-[10.5px] text-fg-subtle">JPG, PNG, WebP, AVIF or GIF · up to 8 MB each</p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="admin-btn admin-btn-ghost admin-btn-sm mt-1 disabled:opacity-50"
          >
            Browse files
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => {
              if (event.target.files) void uploadFiles(event.target.files);
            }}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <div className="admin-search flex-1">
          <Link2 className="h-4 w-4 shrink-0" />
          <input
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addUrl(url);
              }
            }}
            placeholder="Paste media URL — https://cdn.example.com/photo.jpg"
            className="min-w-0 flex-1 bg-transparent text-[12px] text-fg outline-none placeholder:text-fg-subtle"
          />
        </div>
        <button type="button" onClick={() => addUrl(url)} className="admin-btn admin-btn-ghost admin-btn-sm">
          Add URL
        </button>
      </div>

      {error && <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-[11.5px] text-danger">{error}</p>}

      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {images.map((src, index) => (
            <div key={`${src}-${index}`} className="group relative overflow-hidden rounded-lg border border-border bg-[#f7efdd]">
              <div className="aspect-square">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-contain p-1.5" />
              </div>
              <span className="absolute start-1.5 top-1.5 rounded bg-fg px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-bg uppercase">
                {index === 0 ? "Hero" : `Image ${index + 1}`}
              </span>
              <div className="absolute inset-x-1 bottom-1 flex items-center justify-between gap-1 rounded-md bg-bg-elevated/95 p-1 opacity-100 shadow-sm backdrop-blur sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                <div className="flex gap-0.5">
                  <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="admin-topbar-icon h-6 w-6 disabled:opacity-30" aria-label="Move image earlier">
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => move(index, 1)} disabled={index === images.length - 1} className="admin-topbar-icon h-6 w-6 disabled:opacity-30" aria-label="Move image later">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button type="button" onClick={() => setImages((current) => current.filter((_, i) => i !== index))} className="admin-topbar-icon h-6 w-6 text-danger" aria-label="Remove image">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-5 text-[11.5px] text-fg-subtle">
          <ImageIcon className="h-4 w-4" /> No media yet — upload a photo or paste a media link.
        </div>
      )}

      <p className="text-[10.5px] leading-relaxed text-fg-subtle">
        The first image is used as the product hero. Uploaded files are stored on this server; media links can point to any HTTPS CDN.
      </p>
    </div>
  );
}
