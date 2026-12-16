"use client";

import { useState } from "react";

// "Share my wishlist": copy the link or open WhatsApp with a ready message.
export default function ShareLinks({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
        className="cursor-pointer rounded-full border border-ink bg-transparent px-5 py-2.5 text-sm text-ink hover:bg-ink hover:text-ivory"
      >
        {copied ? "Link copied ✓" : "Copy link"}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-forest px-5 py-2.5 text-sm text-forest no-underline hover:bg-forest hover:text-ivory"
      >
        Share on WhatsApp
      </a>
    </div>
  );
}
