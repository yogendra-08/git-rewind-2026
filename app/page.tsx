"use client";
import { useCallback, useEffect, useState } from "react";
import type { Rewind } from "@/lib/github";
import Screen from "@/components/Screens";
import Terminal from "@/components/Terminal";

const INFO = [
  ["How it works", "Enter a username. The server reads public GitHub data. You step through ten screens and keep a card."],
  ["What you’ll discover", "Your numbers, calendar, languages, repositories, collaboration, badges and biggest moments."],
  ["Example preview", "Screen 05 shows language bars. Screen 09 lines up your first PR and biggest day. Screen 10 is a downloadable card."],
  ["Data transparency", "Every metric is marked verified, partial or unavailable. Missing data is never filled in. The calendar needs a server token."],
  ["Highlights", "No login, keyboard navigation, a working terminal with a hidden game, and a shareable PNG."],
];

export default function Home() {
  const [name, setName] = useState(""), [d, setD] = useState<Rewind | null>(null), [n, setN] = useState(0);
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const generate = useCallback(async (u: string) => {
    if (!u.trim()) return setError("Enter a GitHub username.");
    setBusy(true); setError("");
    try {
      const r = await fetch(`/api/github/rewind?u=${encodeURIComponent(u.trim())}`), j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setD(j as Rewind); setN(0); scrollTo(0, 0);
    } catch (e) { setError(e instanceof Error && !(e instanceof TypeError) && !(e instanceof SyntaxError) ? e.message : "Network problem. Try again."); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => { const u = new URLSearchParams(location.search).get("u"); if (u) { setName(u); generate(u); } }, [generate]);
  useEffect(() => {
    if (!d || n > 9) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || (e.key === "Enter" && n === 0 && !(e.target instanceof HTMLButtonElement))) setN(x => Math.min(10, x + 1));
      if (e.key === "ArrowLeft") setN(x => Math.max(0, x - 1));
      if (e.key === "Escape") setD(null);
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [d, n]);

  if (d) return <main className={`stage ${n === 0 ? "dark" : ""}`}>
    <div className="wrap" style={{ width: "100%" }}><div className="row" style={{ justifyContent: "space-between" }}><b>GIT REWIND 2026</b><span className="mono">{n < 10 ? `${String(n + 1).padStart(2, "0")}/10` : "terminal"}</span><button onClick={() => setD(null)}>Exit</button></div><progress max={10} value={n + 1} style={{ width: "100%", accentColor: "#ff5a1f" }} /></div>
    <section className="wrap slide" key={n}>{n < 10 ? <Screen n={n} d={d} /> : <Terminal d={d} onBack={() => setN(9)} onExit={() => setD(null)} />}</section>
    <nav className="wrap row" style={{ width: "100%" }}>
      <button disabled={n === 0} onClick={() => setN(n - 1)}>Previous</button>
      {n < 10 && <button className="hot" onClick={() => setN(n + 1)}>{n === 9 ? "Open terminal" : "Next"}</button>}
      {n === 0 && <button onClick={() => setN(2)}>Skip intro</button>}
      {n >= 9 && <button onClick={() => setN(0)}>Replay rewind</button>}
    </nav>
  </main>;

  return <main className="wrap">
    <p className="mono">GIT REWIND 2026</p>
    <h1>Your year.<br />Your code.<br />Your story.</h1>
    <p style={{ margin: "20px 0" }}>A magazine-style recap of your public GitHub year. Just your username.</p>
    <form className="row" onSubmit={e => { e.preventDefault(); if (!busy) generate(name); }}>
      <input aria-label="GitHub username" placeholder="yogendra-00" value={name} maxLength={39} autoCapitalize="none" onChange={e => setName(e.target.value)} />
      <button className="hot" disabled={busy}>{busy ? "Reading GitHub…" : "Generate My Rewind"}</button>
    </form>
    <p role="alert" style={{ color: "#a32d00" }}>{error}</p><small>Public GitHub data, no sign-in</small>
    <div style={{ marginTop: 48 }}>{INFO.map(([h, t]) => <section className="band" key={h}><h3>{h}</h3><p>{t}</p></section>)}</div>
    <footer><h3>GIT REWIND 2026</h3><p>Your Year. Your Code. Your Story.<br />Built with curiosity and code.</p>
      <p>Created by <a href="https://github.com/yogendra-00" target="_blank" rel="noreferrer"><svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 4 1 8l4 4m6-8 4 4-4 4" /></svg> <b>yogendra-00</b> on GitHub</a></p>
      <small>Version 1.0.0. Project repository: link coming soon. © 2026. Not affiliated with GitHub.</small></footer>
  </main>;
}
