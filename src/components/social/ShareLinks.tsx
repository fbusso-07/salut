"use client";

import { useState } from "react";
import { toast } from "@/lib/toast";

// "Share my wishlist": copy the link or open WhatsApp with a ready message.
export default function ShareLinks({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          toast("Link copied ✓");
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
        className="inline-flex h-11 cursor-pointer items-center rounded-full border border-ink bg-transparent px-5 text-[14px] text-ink transition-colors hover:bg-ink hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        {copied ? "Link copied ✓" : "Copy link"}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-11 items-center rounded-full border border-forest bg-forest px-5 text-[14px] text-ivory no-underline transition-colors hover:border-ink hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        Share on WhatsApp
      </a>
    </div>
  );
}
