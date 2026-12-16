// Tiny confirmation message ("Link copied ✓"), shown by <Toaster /> in the root layout.
// Call from client components only.
export function toast(message: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("salut:toast", { detail: message }));
}
