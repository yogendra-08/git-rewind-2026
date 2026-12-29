"use client";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import type { Rewind } from "@/lib/github";

export default function Card({ d }: { d: Rewind }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false), [msg, setMsg] = useState("");
  useEffect(() => {
    let live = true; setReady(false);
    const load = (src: string) => new Promise<HTMLImageElement | null>(res => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
    (async () => {
      const [av, qr] = await Promise.all([load(d.user.avatar), QRCode.toDataURL(d.user.url, { margin: 1, width: 220 }).then(load), document.fonts.load("80px Anton")]);
      const c = ref.current?.getContext("2d");
      if (!live || !c) return;
      const text = (s: string, x: number, y: number, size: number, color = "#17150f", font = "Anton") => { c.fillStyle = color; c.font = `${size}px ${font}, sans-serif`; c.fillText(s, x, y, 1080 - x - 60); };
      c.fillStyle = "#efe8da"; c.fillRect(0, 0, 1080, 1350);
      c.fillStyle = "#ff5a1f"; c.fillRect(0, 0, 1080, 290);
      text("GIT REWIND", 60, 140, 100); text("2026", 60, 260, 120);
      if (av) c.drawImage(av, 60, 340, 220, 220);
      text(d.user.login, 310, 440, 80); text(`Data as of ${d.asOf}`, 310, 500, 28, "#17150f", "monospace");
      const m = d.metrics;
      const stats: [string, number | null][] = [[m.contributions.value === null ? "Commits (partial)" : "Contributions", m.contributions.value ?? m.commits.value], ["Pull requests", m.prs.value], ["Repos created", m.repos.value], ["Longest streak (days)", d.streak]];
      stats.forEach(([l, v], i) => { const x = 60 + (i % 2) * 500, y = 700 + Math.floor(i / 2) * 170; text(v === null ? "n/a" : v.toLocaleString("en"), x, y, 90); text(l, x, y + 42, 28, "#17150f", "monospace"); });
      text(`Top language: ${d.languages[0]?.name ?? "n/a"}`, 60, 1050, 48, "#2456c8");
      d.badges.slice(0, 3).forEach((b, i) => text(b.name, 60, 1125 + i * 62, 40, "#1f7a4d"));
      if (qr) c.drawImage(qr, 800, 1080);
      setReady(true);
    })();
    return () => { live = false; };
  }, [d]);

  const file = () => new Promise<File>((res, rej) => ref.current!.toBlob(b => b ? res(new File([b], `git-rewind-${d.user.login}.png`, { type: "image/png" })) : rej(), "image/png"));
  const download = async () => { const f = await file(), a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const copy = (s: string) => navigator.clipboard.writeText(s).then(() => setMsg("Link copied"), () => setMsg(s));
  const link = () => `${location.origin}/?u=${d.user.login}`;
  const share = async () => {
    const f = await file(), data = { files: [f], url: link(), title: "My GIT REWIND 2026" };
    if (navigator.canShare?.(data)) await navigator.share(data).catch(() => {}); else await copy(link());
  };
  return <div className="row" style={{ alignItems: "flex-start" }}>
    <canvas ref={ref} width={1080} height={1350} aria-label={`Rewind card for ${d.user.login}`} />
    <div style={{ display: "grid", gap: 12 }}>
      <button className="hot" disabled={!ready} onClick={download}>Download PNG</button>
      <button disabled={!ready} onClick={share}>Share</button>
      <button onClick={() => copy(link())}>Copy share link</button>
      <button onClick={() => copy(d.user.url)}>Copy GitHub profile link</button>
      <p role="status">{msg}</p>
    </div>
  </div>;
}
