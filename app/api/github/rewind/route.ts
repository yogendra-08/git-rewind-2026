import { NextRequest, NextResponse } from "next/server";
import { getRewind } from "@/lib/github";
const hits = new Map<string, { n: number; t: number }>();
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET(req: NextRequest) {
  const u = req.nextUrl.searchParams.get("u")?.trim() ?? "";
  if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(u)) return fail("Enter a valid GitHub username (letters, numbers, hyphens).", 400);
  // Best-effort limit, per server instance.
  const ip = req.headers.get("x-nf-client-connection-ip") ?? "local", now = Date.now(), h = hits.get(ip);
  if (h && now - h.t < 60000) { if (++h.n > 8) return fail("Too many requests. Wait a minute.", 429); }
  else { if (hits.size > 5000) hits.clear(); hits.set(ip, { n: 1, t: now }); }
  try {
    const data = await getRewind(u);
    const complete = data.metrics.commits.value !== null && data.metrics.prs.value !== null;
    return NextResponse.json(data, { headers: complete ? { "Cache-Control": "public, s-maxage=3600", "Netlify-Vary": "query" } : { "Cache-Control": "no-store" } });
  } catch (e) {
    const s = (e as { status?: number }).status;
    if (s === 404) return fail("No GitHub user has that name.", 404);
    if (s === 422) return fail("That is an organization. Enter a personal username.", 422);
    if (s === 403 || s === 429) return fail("GitHub's rate limit is used up. Try again later.", 429);
    return fail("Could not reach GitHub. Try again.", 502);
  }
}
