"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { addGalleryPhoto, refreshCatalog } from "@/app/venue/actions";

// Lets a venue upload the photo of one of its items to Supabase Storage,
// then saves the photo's public link on the item so it shows everywhere on the site.
// mode "gallery" adds an extra photo to the gift page gallery instead of replacing the main photo.
export default function PhotoUploader({ itemId, mode = "main" }: { itemId: string; mode?: "main" | "gallery" }) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setStatus("error");
      setMessage("The photo is larger than 5 MB.");
      return;
    }
    setStatus("uploading");
    const supabase = createClient();
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${itemId}/${Date.now()}.${ext}`;

    const { error: upErr } = await supabase.storage.from("catalog-photos").upload(path, file, { contentType: file.type });
    if (upErr) {
      setStatus("error");
      setMessage(upErr.message);
      return;
    }
    const { data } = supabase.storage.from("catalog-photos").getPublicUrl(path);
    if (mode === "gallery") {
      const r = await addGalleryPhoto(itemId, data.publicUrl);
      if (r.error) {
        setStatus("error");
        setMessage(r.error);
        return;
      }
    } else {
      const { error: dbErr } = await supabase.from("catalog_items").update({ photo_url: data.publicUrl }).eq("id", itemId);
      if (dbErr) {
        setStatus("error");
        setMessage(dbErr.message);
        return;
      }
      await refreshCatalog();
    }
    setStatus("done");
    router.refresh(); // show the new photo right away
  }

  return (
    <div className="flex flex-col gap-1">
      <label className="inline-flex h-11 w-fit cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-5 text-[14px] text-ink transition-colors hover:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="6" width="18" height="14" rx="1.5" />
          <circle cx="12" cy="13" r="3.5" />
          <path d="M8.5 6l1.5-2h4l1.5 2" />
        </svg>
        {status === "uploading" ? "Uploading…" : mode === "gallery" ? "Add a gallery photo" : "Upload photo"}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} disabled={status === "uploading"} />
      </label>
      {status === "done" && <span className="text-[13px] text-forest" role="status">Saved. It&apos;s live on the site.</span>}
      {status === "error" && <span className="text-[13px] text-red-800" role="alert">{message}</span>}
    </div>
  );
}
