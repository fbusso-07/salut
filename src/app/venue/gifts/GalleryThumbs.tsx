"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import PhotoBox from "@/components/PhotoBox";
import { removeGalleryPhoto } from "../actions";

// The extra photos of one gift, each with a remove button (venue panel)
export default function GalleryThumbs({ itemId, title, urls }: { itemId: string; title: string; urls: string[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  if (urls.length === 0) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
      {urls.map((u, i) => (
        <li key={u} className="relative h-16 w-16 overflow-hidden rounded-lg bg-sand">
          <PhotoBox src={u} label={`${title}, gallery photo ${i + 1}`} className="absolute inset-0 h-full" loading="lazy" sizes="64px" />
          <button
            type="button"
            disabled={pending}
            onClick={() => start(async () => { await removeGalleryPhoto(itemId, u); router.refresh(); })}
            aria-label={`Remove gallery photo ${i + 1}`}
            className="absolute top-0.5 right-0.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-ink/80 text-[12px] text-ivory"
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}
