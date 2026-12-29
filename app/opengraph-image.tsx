import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#17150f", color: "#efe8da", fontSize: 100 }}><div style={{ color: "#ff5a1f" }}>GIT REWIND 2026</div><div style={{ fontSize: 48 }}>Your Year. Your Code. Your Story.</div></div>, size);
}
