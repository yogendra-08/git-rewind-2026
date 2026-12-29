import type { Metadata } from "next";
import "./globals.css";
const title = "GIT REWIND 2026 — Your Year. Your Code. Your Story.";
const description = "Relive your GitHub journey in 2026. Discover your commits, repositories, contributions, achievements, and developer story.";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.URL ?? "http://localhost:3000"),
  title, description, openGraph: { title, description, type: "website" }, twitter: { card: "summary_large_image", title, description },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;700&family=IBM+Plex+Mono&display=swap" /></head><body>{children}</body></html>;
}
