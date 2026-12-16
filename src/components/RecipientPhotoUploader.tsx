"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// The organizer adds a photo of the birthday person for the surprise page (Supabase Storage)
export default function RecipientPhotoUploader({ giftId, hasPhoto }: { giftId: string; hasPhoto: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setStatus("error"); setMsg("The photo is larger than 5 MB."); return; }
    setStatus("uploading");
    const supabase = createClient();
    const path = `${giftId}/${Date.now()}.${file.name.split(".").pop()?.toLowerCase() || "jpg"}`;
    const { error } = await supabase.storage.from("gift-photos").upload(path, file, { contentType: file.type });
    if (error) { setStatus("error"); setMsg(error.message); return; }
    const url = supabase.storage.from("gift-photos").getPublicUrl(path).data.publicUrl;
    const { error: e2 } = await supabase.from("group_gifts").update({ recipient_photo_url: url }).eq("id", giftId);
    if (e2) { setStatus("error"); setMsg(e2.message); return; }
    setStatus("idle");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-1">
      <label className="inline-flex w-fit cursor-pointer rounded-full border border-ink px-5 py-3 text-sm hover:bg-ink hover:text-ivory">
        {status === "uploading" ? "Uploading…" : hasPhoto ? "Change their photo" : "Add their photo"}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} disabled={status === "uploading"} />
      </label>
      {status === "error" && <span className="text-xs text-red-800">{msg}</span>}
    </div>
  );
}
