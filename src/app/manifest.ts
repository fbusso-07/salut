import type { MetadataRoute } from "next";

// Web app manifest: lets people install Salut on their phone's home screen (served at /manifest.webmanifest).
// Icons are generated in src/app/icon.tsx.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Salut — Gifted together",
    short_name: "Salut",
    description: "Not a gift card. A date. Group gifts of accessible-luxury experiences with a real place, a real day and every friend's name on it.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FAF7F0",
    theme_color: "#1F3D2F",
    categories: ["lifestyle", "shopping"],
    lang: "en",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
