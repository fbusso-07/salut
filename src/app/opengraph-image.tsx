import { ImageResponse } from "next/og";

// The picture that appears when someone shares a Salut link (WhatsApp, iMessage, etc.)
export const alt = "Salut — Gifted together";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "#1F3D2F", color: "#FAF7F0" }}>
        <div style={{ fontSize: 120, letterSpacing: 28, fontFamily: "serif" }}>SALUT</div>
        <div style={{ fontSize: 40, color: "#D8B677", marginTop: 12 }}>Gifted together</div>
        <div style={{ fontSize: 28, marginTop: 40, opacity: 0.8 }}>Group gifts of accessible-luxury experiences</div>
      </div>
    ),
    size,
  );
}
