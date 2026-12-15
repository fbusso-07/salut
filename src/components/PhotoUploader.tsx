"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Lets a venue upload the photo of one of its items to Supabase Storage,
// then saves the photo's public link on the item so it shows everywhere on the site.
export default function PhotoUploader({ itemId }: { itemId: string }) {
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
    const { error: dbErr } = await supabase.from("catalog_items").update({ photo_url: data.publicUrl }).eq("id", itemId);
    if (dbErr) {
      setStatus("error");
      setMessage(dbErr.message);
      return;
    }
    setStatus("done");
    router.refresh(); // show the new photo right away
  }

  return (
    <div className="flex flex-col gap-1">
      <label className="inline-flex w-fit cursor-pointer rounded-full border border-ink px-4 py-2 text-sm hover:bg-ink hover:text-ivory">
        {status === "uploading" ? "Uploading…" : "Upload photo"}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} disabled={status === "uploading"} />
      </label>
      {status === "done" && <span className="text-xs text-forest">Saved. It&apos;s live on the site.</span>}
      {status === "error" && <span className="text-xs text-red-800">{message}</span>}
    </div>
  );
}
