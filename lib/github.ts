import { Octokit } from "@octokit/rest";
export type Status = "VERIFIED" | "PARTIAL" | "UNAVAILABLE";
export type Metric = { label: string; value: number | null; status: Status; note: string };
export type Repo = { name: string; url: string; desc: string; lang: string | null; stars: number; forks: number; created: string; pushed: string; fork: boolean };
export type Day = { date: string; count: number };
const FROM = "2026-01-01", TO = "2026-12-31", RANGE = `${FROM}..${TO}`;

export async function getRewind(user: string) {
  const token = process.env.GITHUB_TOKEN;
  const gh = new Octokit({ auth: token || undefined, userAgent: "git-rewind-2026", log: { debug() {}, info() {}, warn() {}, error() {} } });
  const req = () => ({ signal: AbortSignal.timeout(8000) });
  const { data: p } = await gh.rest.users.getByUsername({ username: user, request: req() });
  if (p.type !== "User") throw Object.assign(new Error("org"), { status: 422 });

  const repos: Repo[] = [];
  const pages = token ? 10 : 3;
  for (let page = 1; page <= pages; page++) {
    const { data } = await gh.rest.repos.listForUser({ username: user, per_page: 100, page, type: "owner", request: req() });
    repos.push(...data.map(r => ({ name: r.name, url: r.html_url, desc: r.description ?? "", lang: r.language ?? null, stars: r.stargazers_count ?? 0, forks: r.forks_count ?? 0, created: r.created_at ?? "", pushed: r.pushed_at ?? "", fork: r.fork })));
    if (data.length < 100) break;
  }
  const truncated = repos.length >= pages * 100;

  const issues = (q: string) => gh.rest.search.issuesAndPullRequests({ q: `author:${user} is:public ${q}`, sort: "created", order: "asc", per_page: 30, advanced_search: "true", request: req() }).then(r => r.data).catch(() => null);
  const [prs, merged, external, opened, closed, commits, calendar] = await Promise.all([
    issues(`is:pr created:${RANGE}`), issues(`is:pr merged:${RANGE}`), issues(`is:pr merged:${RANGE} -user:${user}`),
    issues(`is:issue created:${RANGE}`), issues(`is:issue closed:${RANGE}`),
    gh.rest.search.commits({ q: `author:${user} author-date:${RANGE} is:public`, sort: "author-date", order: "desc", per_page: 100, request: req() }).then(r => r.data).catch(() => null),
    token ? gh.graphql<{ user: { contributionsCollection: { contributionCalendar: { totalContributions: number; weeks: { contributionDays: { date: string; contributionCount: number }[] }[] } } } }>(
      `query($u:String!){user(login:$u){contributionsCollection(from:"${FROM}T00:00:00Z",to:"${TO}T23:59:59Z"){contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
      { u: user, request: req() }).then(r => r.user.contributionsCollection.contributionCalendar).catch(() => null) : null,
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const days: Day[] | null = calendar ? calendar.weeks.flatMap(w => w.contributionDays).filter(d => d.date >= FROM && d.date <= TO && d.date <= today).map(d => ({ date: d.date, count: d.contributionCount })) : null;
  let streak = 0, run = 0, best: Day | null = null;
  const months = Array<number>(12).fill(0);
  for (const d of days ?? []) {
    run = d.count ? run + 1 : 0; streak = Math.max(streak, run);
    if (d.count && (!best || d.count > best.count)) best = d;
    months[Number(d.date.slice(5, 7)) - 1] += d.count;
  }
  const topMonth = days && Math.max(...months) > 0 ? new Date(Date.UTC(2026, months.indexOf(Math.max(...months)), 15)).toLocaleString("en", { month: "long", timeZone: "UTC" }) : null;

  const own = repos.filter(r => !r.fork);
  const created = own.filter(r => r.created.startsWith("2026")).sort((a, b) => a.created.localeCompare(b.created));
  const counts: Record<string, number> = {};
  for (const r of own) if (r.lang && r.pushed >= FROM && r.pushed.slice(0, 10) <= TO) counts[r.lang] = (counts[r.lang] ?? 0) + 1;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const languages = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, repos: n, pct: Math.round(n / total * 100) }));

  const metric = (label: string, value: number | null | undefined, note: string, partial = false): Metric =>
    ({ label, value: value ?? null, note, status: value == null ? "UNAVAILABLE" : partial ? "PARTIAL" : "VERIFIED" });
  const search = (label: string, r: { total_count: number; incomplete_results: boolean } | null, note: string) => metric(label, r?.total_count, note, r?.incomplete_results);
  const repoNote = truncated ? "First repositories only" : "Public, non-fork repositories";
  const metrics = {
    contributions: metric("Contributions", calendar ? days!.reduce((a, d) => a + d.count, 0) : null, "GitHub profile calendar; needs a server token"),
    commits: metric("Commits", commits?.total_count, "Commit search: indexed default branches only", true),
    repos: metric("Repos created", created.length, repoNote, truncated),
    prs: search("Pull requests", prs, "Public PRs opened in 2026"),
    merged: search("PRs merged", merged, "Public PRs merged in 2026"),
    external: search("Merged elsewhere", external, "Merged into repositories owned by others"),
    issues: search("Issues opened", opened, "Public issues opened in 2026"),
    closed: search("Issues closed", closed, "Authored issues closed in 2026"),
    stars: metric("Stars", own.reduce((a, r) => a + r.stars, 0), "All-time total today, not 2026 only", truncated),
    forks: metric("Forks", own.reduce((a, r) => a + r.forks, 0), "All-time total today, not 2026 only", truncated),
  };

  // Commit dates carry the author's UTC offset, so characters 11-13 are their local hour.
  const sample = commits?.items ?? [];
  const night = sample.filter(c => { const h = Number(c.commit.author.date.slice(11, 13)); return h >= 22 || h < 5; }).length;
  const badges: { name: string; why: string }[] = [];
  if (sample.length >= 20 && night / sample.length >= 0.3) badges.push({ name: "Night Owl", why: `${night} of ${sample.length} sampled commits between 10pm and 5am` });
  if (streak >= 14) badges.push({ name: "The Consistent One", why: `${streak}-day contribution streak` });
  if (created.length >= 5) badges.push({ name: "The Builder", why: `${created.length} repositories created` });
  if ((external?.total_count ?? 0) > 0) badges.push({ name: "Open Source Contributor", why: `${external!.total_count} PRs merged into others' repositories` });
  if ((closed?.total_count ?? 0) >= 10) badges.push({ name: "The Problem Solver", why: `${closed!.total_count} of your issues closed` });
  if (languages.length >= 4) badges.push({ name: "The Explorer", why: `${languages.length} primary languages` });

  const moments: { date: string; text: string }[] = [];
  if (created[0]) moments.push({ date: created[0].created.slice(0, 10), text: `First public repository of the year still online: ${created[0].name}` });
  const first = prs?.items[0];
  if (first) moments.push({ date: first.created_at.slice(0, 10), text: `First public PR: ${first.title}` });
  if (best) moments.push({ date: best.date, text: `Biggest day: ${best.count} contributions` });
  moments.sort((a, b) => a.date.localeCompare(b.date));

  return {
    user: { login: p.login, name: p.name, avatar: p.avatar_url, url: p.html_url, joined: p.created_at.slice(0, 10), followers: p.followers, following: p.following, publicRepos: p.public_repos },
    asOf: today, metrics, days, streak: days ? streak : null, bestDay: best, topMonth, activeDays: days ? days.filter(d => d.count).length : null,
    languages, repos: own, created, badges, moments,
  };
}
export type Rewind = Awaited<ReturnType<typeof getRewind>>;
