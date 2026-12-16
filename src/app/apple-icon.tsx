import { ImageResponse } from "next/og";
import { Monogram } from "./_brand/monogram";

// Home-screen icon for iPhone and iPad (iOS rounds the corners itself, so the square is full-bleed)
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<Monogram size={180} letter={0.5} ring />, size);
}
