"use client";

import { useState } from "react";
import { toast } from "@/lib/toast";

export default function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        toast("Link copied ✓");
        setTimeout(() => setCopied(false), 2000);
      }}
      className="cursor-pointer rounded-full border border-ink bg-transparent px-5 py-3 text-sm text-ink hover:bg-ink hover:text-ivory"
    >
      {copied ? "Copied ✓" : label}
    </button>
  );
}
