"use client";

/* eslint-disable @next/next/no-img-element -- previews of uploaded photos */
import { upload } from "@vercel/blob/client";
import { useState } from "react";

// Photo list for a car: upload from the phone or computer, or paste links. The first photo is the cover.
export function PhotoField({ initial, slug, uploadsEnabled }: { initial: string[]; slug: string; uploadsEnabled: boolean }) {
  const [photos, setPhotos] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      for (const file of Array.from(files)) {
        const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
        const blob = await upload(`cars/${slug || "new"}/${safe}`, file, { access: "public", handleUploadUrl: "/admin/photo-upload" });
        setPhotos((p) => [...p, blob.url]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  const move = (i: number, d: number) =>
    setPhotos((p) => {
      const n = [...p];
      const j = i + d;
      if (j < 0 || j >= n.length) return p;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  return (
    <div className="space-y-3 sm:col-span-2">
      <input type="hidden" name="photos" value={photos.join("\n")} />
      {photos.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((src, i) => (
            <li key={src} className="overflow-hidden rounded-lg border border-line bg-white">
              <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
              <div className="flex items-center justify-between gap-1 px-2 py-1.5 text-[12px]">
                <span className="font-medium">{i === 0 ? "Cover" : `#${i + 1}`}</span>
                <span className="flex gap-2">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="disabled:opacity-30" aria-label="Move left">←</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === photos.length - 1} className="disabled:opacity-30" aria-label="Move right">→</button>
                  <button type="button" onClick={() => setPhotos((p) => p.filter((x) => x !== src))} className="text-rust">Remove</button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[14px] text-muted">No photos yet. The site shows a silhouette in the car&apos;s color until you add some. Real photos sell cars: shoot in daylight, the whole car, front three-quarter first.</p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {uploadsEnabled ? (
          <label className="btn-ghost cursor-pointer px-4 py-2 text-[14px]">
            {busy ? "Uploading…" : "Upload photos"}
            <input type="file" accept="image/*" multiple className="sr-only" disabled={busy} onChange={(e) => onFiles(e.target.files)} />
          </label>
        ) : (
          <span className="text-[13px] text-muted">Uploads turn on once Blob storage is connected in Vercel. You can paste photo links meanwhile.</span>
        )}
        <AddLink onAdd={(url) => setPhotos((p) => (p.includes(url) ? p : [...p, url]))} />
      </div>
      {error && <p className="text-[14px] text-rust">{error}</p>}
      <p className="text-[12px] text-muted">Changes save when you press Save car.</p>
    </div>
  );
}

function AddLink({ onAdd }: { onAdd: (url: string) => void }) {
  const [v, setV] = useState("");
  return (
    <span className="flex gap-2">
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder="https://… photo link" className="field w-56 py-2 text-[14px]" />
      <button
        type="button"
        className="btn-ghost px-3 py-2 text-[14px]"
        onClick={() => {
          if (/^https:\/\/\S+$/.test(v.trim())) {
            onAdd(v.trim());
            setV("");
          }
        }}
      >
        Add
      </button>
    </span>
  );
}
