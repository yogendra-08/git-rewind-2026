import type { Metric, Repo, Rewind } from "@/lib/github";
import Card from "./Card";

const Stat = ({ m }: { m: Metric }) => <div className="card stat"><b>{m.value?.toLocaleString("en") ?? "—"}</b>{m.label}<br /><small>{m.status}: {m.note}</small></div>;
const Repos = ({ title, list }: { title: string; list: Repo[] }) => <div className="card"><h3>{title}</h3>{list.length ? list.slice(0, 4).map(r => <p key={r.name}><a href={r.url} target="_blank" rel="noreferrer"><b>{r.name}</b></a><br /><small>{r.lang ?? "No language"}, {r.stars} stars, {r.forks} forks</small><br />{r.desc}</p>) : <p>None found.</p>}</div>;
const NEEDS = "Not available. The site owner needs to configure a GitHub token for calendar data.";

export default function Screen({ n, d }: { n: number; d: Rewind }) {
  const { user: u, metrics: m } = d;
  const max = Math.max(1, ...(d.days ?? []).map(x => x.count));
  switch (n) {
    case 0: return <><p className="mono">$ git rewind --year 2026<br />Profile fetched. Repositories analyzed.<br />Your 2026 is ready.</p><div className="big">2026</div><h2>Press Enter, {u.login}</h2></>;
    case 1: return <div className="row" style={{ gap: 40 }}><img src={u.avatar} alt="" width={260} height={260} /><div><h2>{u.name ?? u.login}</h2><p><a href={u.url}>@{u.login}</a></p><p>On GitHub since {u.joined}, {2026 - Number(u.joined.slice(0, 4))} years before this rewind.</p><p>{u.followers} followers, {u.following} following, {u.publicRepos} public repositories</p></div></div>;
    case 2: return <><h2>Your year in numbers</h2><p>Contributions count commits, PRs, issues and reviews. Commits count only commits. Through {d.asOf}.</p><br /><div className="grid">{Object.values(m).map(x => <Stat key={x.label} m={x} />)}</div></>;
    case 3: return <><h2>Every day of it</h2>{d.days ? <><div className="heat" role="img" aria-label={`${d.activeDays} active days`}>{Array.from({ length: new Date(d.days[0]?.date ?? "2026-01-01").getUTCDay() }, (_, i) => <span key={i} />)}{d.days.map(x => <i key={x.date} title={`${x.date}: ${x.count}`} style={x.count ? { background: `rgb(31 122 77 / ${0.3 + 0.7 * x.count / max})` } : undefined} />)}</div><small>January to December, through {d.asOf}</small><div className="grid">{[["Longest streak", `${d.streak} days`], ["Active days", d.activeDays], ["Biggest day", d.bestDay?.date ?? "None"], ["Top month", d.topMonth ?? "None"]].map(([l, v]) => <div className="card" key={String(l)}>{l}<h3>{v}</h3></div>)}</div></> : <p>{NEEDS}</p>}</>;
    case 4: return <><h2>Developer DNA</h2>{d.languages.length ? d.languages.slice(0, 8).map(l => <div key={l.name}><b>{l.name}</b> {l.pct}% ({l.repos} repos)<div className="bar" style={{ width: `${l.pct}%` }} /></div>) : <p>No language data for 2026.</p>}<p><small>Estimate: primary language of your non-fork repos pushed in 2026. It does not measure coding time.</small></p></>;
    case 5: return <><h2>Your repositories</h2><div className="grid"><Repos title="Recently pushed" list={[...d.repos].sort((a, b) => b.pushed.localeCompare(a.pushed))} /><Repos title="Most starred" list={[...d.repos].sort((a, b) => b.stars - a.stars)} /><Repos title="Most forked" list={[...d.repos].sort((a, b) => b.forks - a.forks)} /><Repos title="New in 2026" list={[...d.created].reverse()} /></div></>;
    case 6: return <><h2>Built with others</h2><p className="big">{m.external.value ?? "—"}</p><p>pull requests merged into other people&apos;s public repositories.</p><br /><div className="grid">{[m.prs, m.merged, m.issues, m.closed].map(x => <Stat key={x.label} m={x} />)}</div></>;
    case 7: return <><h2>Your coding personality</h2>{d.badges.length ? <div className="grid">{d.badges.map((b, i) => <div className="card" key={b.name} style={{ background: ["#ff5a1f", "#9fd0b3", "#b8c9f5"][i % 3] }}><div aria-hidden style={{ fontSize: 60 }}>{["✺", "◆", "▲"][i % 3]}</div><h3>{b.name}</h3><p>{b.why}</p></div>)}</div> : <p>No badge thresholds were met in the available data.</p>}</>;
    case 8: return <><h2>Biggest moments</h2>{d.moments.length ? d.moments.map(x => <div className="line" key={x.text}><small>{x.date}</small><span>{x.text}</span></div>) : <p>No verifiable public milestones yet.</p>}{d.topMonth && <p>Best contribution month: <b>{d.topMonth}</b></p>}</>;
    default: return <><h2>Your rewind card</h2><Card d={d} /></>;
  }
}
