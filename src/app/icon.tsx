import { ImageResponse } from "next/og";
import { Monogram } from "./_brand/monogram";

// App icons generated in code: a small favicon plus the 192/512 sizes and a maskable version
// that the web app manifest (src/app/manifest.ts) points to. URLs: /icon/32, /icon/192, /icon/512, /icon/maskable.

const ICONS = {
  "32": { size: 32, letter: 0.66, ring: false },
  "192": { size: 192, letter: 0.5, ring: true },
  "512": { size: 512, letter: 0.5, ring: true },
  // Android crops maskable icons to a circle or squircle: no ring, letter inside the safe zone
  maskable: { size: 512, letter: 0.42, ring: false },
} as const;

type IconId = keyof typeof ICONS;

export function generateImageMetadata() {
  return (Object.keys(ICONS) as IconId[]).map((id) => ({
    id,
    contentType: "image/png",
    size: { width: ICONS[id].size, height: ICONS[id].size },
  }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const key = String(await id) as IconId;
  const { size, letter, ring } = ICONS[key] ?? ICONS["192"];
  return new ImageResponse(<Monogram size={size} letter={letter} ring={ring} />, { width: size, height: size });
}
