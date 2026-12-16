"use client";

import { useEffect, useState } from "react";

// Shows short confirmations sent with toast() from src/lib/toast.ts, like the big apps do:
// a small dark pill that slides up, stays ~2.4 s and fades. Announced to screen readers.
export default function Toaster() {
  const [msg, setMsg] = useState<{ text: string; id: number } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function onToast(e: Event) {
      const text = (e as CustomEvent<string>).detail;
      setMsg({ text, id: Math.random() });
      clearTimeout(timer);
      timer = setTimeout(() => setMsg(null), 2400);
    }
    window.addEventListener("salut:toast", onToast);
    return () => {
      window.removeEventListener("salut:toast", onToast);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(88px+env(safe-area-inset-bottom))] z-[60] flex justify-center px-4 lg:bottom-8"
    >
      {msg && (
        <div
          key={msg.id}
          className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-ivory shadow-lg transition-[opacity,translate] duration-300 motion-safe:starting:translate-y-3 starting:opacity-0"
        >
          {msg.text}
        </div>
      )}
    </div>
  );
}
