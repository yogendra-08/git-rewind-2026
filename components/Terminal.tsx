"use client";
import { useRef, useState } from "react";
import type { Rewind } from "@/lib/github";
const CMDS = ["help", "whoami", "stats", "repos", "languages", "streak", "commits", "pulls", "issues", "badges", "rewind.json", "ls", "ls -a", "clear", "exit", "prev", "back", "./gridhunt"];

export default function Terminal({ d, onBack, onExit }: { d: Rewind; onBack: () => void; onExit: () => void }) {
  const [out, setOut] = useState(["Type help to see commands."]), [v, setV] = useState("");
  const history = useRef<string[]>([]), at = useRef(0), target = useRef<number | null>(null);
  const run = (cmd: string): string => {
    const m = d.metrics, show = (...k: (keyof Rewind["metrics"])[]) => k.map(x => `${m[x].label}: ${m[x].value ?? "unavailable"} [${m[x].status}]`).join("\n");
    if (target.current !== null && /^[a-e][1-5]$/.test(cmd)) {
      const g = "abcde".indexOf(cmd[0]) * 5 + Number(cmd[1]) - 1, t = target.current;
      const dist = Math.abs(Math.floor(g / 5) - Math.floor(t / 5)) + Math.abs((g % 5) - (t % 5));
      if (!dist) { target.current = null; return "Found the lost commit. You win."; }
      return dist < 3 ? "Warm." : "Cold.";
    }
    switch (cmd) {
      case "help": return CMDS.join("  ");
      case "whoami": return `${d.user.login}, on GitHub since ${d.user.joined}`;
      case "stats": return show(...(Object.keys(m) as (keyof Rewind["metrics"])[]));
      case "repos": return d.repos.slice(0, 15).map(r => r.name).join("\n") || "No repositories.";
      case "languages": return d.languages.map(l => `${l.name} ${l.pct}%`).join("\n") || "No data.";
      case "streak": return d.streak === null ? "Unavailable without calendar data." : `${d.streak} days`;
      case "commits": return show("commits");
      case "pulls": return show("prs", "merged", "external");
      case "issues": return show("issues", "closed");
      case "badges": return d.badges.map(b => b.name).join("\n") || "None yet.";
      case "rewind.json": return JSON.stringify({ user: d.user.login, asOf: d.asOf, metrics: d.metrics, badges: d.badges }, null, 2);
      case "ls": return "rewind.json  gridhunt";
      case "ls -a": return "rewind.json  gridhunt  .coffee";
      case ".coffee": case "cat .coffee": return "418: I'm a teapot.";
      case "./gridhunt": target.current = Math.floor(Math.random() * 25); return "A commit is lost on a 5x5 grid. Guess a1 to e5.";
      default: return `command not found: ${cmd}`;
    }
  };
  const submit = () => {
    const cmd = v.trim(); setV(""); if (!cmd) return;
    history.current.push(cmd); at.current = history.current.length;
    if (cmd === "clear") return setOut([]);
    if (cmd === "exit") return onExit();
    if (cmd === "prev" || cmd === "back") return onBack();
    setOut(o => [...o, `$ ${cmd}`, run(cmd)]);
  };
  return <div className="term" aria-live="polite">{out.join("\n")}<br />$ <input autoFocus aria-label="Terminal command" autoCapitalize="none" value={v} onChange={e => setV(e.target.value)} onKeyDown={e => {
    if (e.key === "Enter") submit();
    else if (e.key === "Escape") onBack();
    else if (e.key === "Tab" && v) { const hit = CMDS.find(c => c.startsWith(v)); if (hit && hit !== v) { e.preventDefault(); setV(hit); } }
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); at.current = Math.max(0, Math.min(history.current.length, at.current + (e.key === "ArrowUp" ? -1 : 1))); setV(history.current[at.current] ?? ""); }
  }} /></div>;
}
