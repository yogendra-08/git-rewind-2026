# GIT REWIND 2026

<div align="center">

### **Your year. Your code. Your story.**

A magazine-style, ten-screen recap of your public GitHub activity.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?logo=netlify&logoColor=white)

**Enter a username. Explore the stats. Download a shareable rewind card.**

</div>

---

## ✨ Highlights

| | |
|:--|:--|
| **Ten-story experience** | Move through your profile, stats, activity calendar, languages, repositories, and biggest moments |
| **Transparent data** | Every metric is labeled as **verified**, **partial**, or **unavailable** |
| **Shareable result** | Download a polished PNG card with a QR code and rewind link |
| **Interactive terminal** | Explore raw rewind data with commands or play the hidden `./gridhunt` game |
| **No sign-in** | Public GitHub data is fetched directly from a username |
| **Keyboard friendly** | Navigate with `←`, `→`, `Enter`, and `Escape` |

## 📸 Screenshots

| | | |
|:--:|:--:|:--:|
| ![Git Rewind screenshot 1](Screenshots/1.png) | ![Git Rewind screenshot 2](Screenshots/2.png) | ![Git Rewind screenshot 3](Screenshots/3.png) |
| ![Git Rewind screenshot 4](Screenshots/4.png) | ![Git Rewind screenshot 5](Screenshots/5.png) | ![Git Rewind screenshot 6](Screenshots/6.png) |
| ![Git Rewind screenshot 7](Screenshots/7.png) | ![Git Rewind screenshot 8](Screenshots/8.png) | ![Git Rewind screenshot 9](Screenshots/9.png) |
| ![Git Rewind screenshot 10](Screenshots/10.png) | ![Git Rewind screenshot 11](Screenshots/11.png) | ![Git Rewind screenshot 12](Screenshots/12.png) |

## 🗂️ The rewind

1. **Opening** — a cinematic start
2. **Profile** — identity, join date, followers, and public repositories
3. **Numbers** — contributions, commits, pull requests, issues, and reviews
4. **Calendar** — active days, streak, best day, and strongest month
5. **Languages** — the languages used across your repositories
6. **Repositories** — recent, starred, forked, and newly created projects
7. **Collaboration** — external pull requests and activity with others
8. **Developer DNA** — earned coding personality badges
9. **Biggest moments** — the milestone timeline
10. **Share card** — export and share your year

> The app also unlocks an optional terminal from the final rewind screen.

## 🚀 Run locally

**Requirements:** Node.js 20 or newer

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), enter a GitHub username, and generate a rewind.

## ✅ Validate

```bash
npm run typecheck
npm run build
```

## 🔑 GitHub token

A token is optional, but strongly recommended for calendar, streak, and top-month data.

1. Copy the example environment file:

   ```bash
   copy .env.example .env.local
   ```

2. Add a public, read-only GitHub token:

   ```env
   GITHUB_TOKEN=github_pat_your_token_here
   ```

3. Restart the development server.

The token is used only by the server and enables richer data while raising API limits.

## 🌐 Deploy to Netlify

1. Push the project to GitHub.
2. Choose **Add new site → Import an existing project** in Netlify.
3. Select this repository.
4. Add `GITHUB_TOKEN` under **Environment variables**.
5. Deploy.

The included `netlify.toml` configures the Next.js build and uses Node.js 22.

## 🧰 Project structure

```text
app/
├── api/github/rewind/  GitHub fetch, validation, caching, and rate limits
├── page.tsx            Landing page and ten-screen navigation
└── opengraph-image.tsx Social preview image

components/
├── Screens.tsx         Rewind screen layouts
├── Card.tsx            Shareable PNG card
└── Terminal.tsx        Interactive terminal and Gridhunt

lib/
└── github.ts           GitHub API data and statistics
```

## 🧭 Built on

- [Next.js](https://nextjs.org/) — application framework
- [React](https://react.dev/) — user interface
- [TypeScript](https://www.typescriptlang.org/) — application types
- [Octokit](https://github.com/octokit/octokit.js) — GitHub API client
- [qrcode](https://www.npmjs.com/package/qrcode) — QR generation
- Plain CSS — deliberate, lightweight presentation

## ⚠️ Data notes

- Without a token, calendar, streak, and top-month data are unavailable.
- Commit search covers indexed public commits from default branches, so commit totals may be partial.
- Night Owl uses up to 100 recent commits.
- Stars and forks are current all-time totals, not 2026-specific totals.
- Language percentages are repository estimates and do not measure coding time.
- Deleted, private, or unindexed work may be missing.
- The server-side request limiter is per running server instance.

## 🔧 Troubleshooting

| Issue | What to do |
|:--|:--|
| `Rate limit` error | Add `GITHUB_TOKEN` or wait for the limit to reset |
| Metric says `Unavailable` | GitHub search may be throttled or calendar access may not be configured |
| Metric says `Partial` | Some result sets are incomplete or depend on indexed search data |
| Network error | Check the connection and retry |

---

<div align="center">

Created by [**yogendra-00**](https://github.com/yogendra-00)

*Built with curiosity and code.*

</div>
