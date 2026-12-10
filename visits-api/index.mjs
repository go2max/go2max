// Anonymous visit counter, runs as a Neon Function. No dependencies.
// Stores a salted hash of a random browser id, the UTC day and the section. Never reads or stores IPs, user agents, referrers or cookies.
import { createHash } from "node:crypto";

const ORIGINS = ["https://go2max.github.io", "http://localhost:8123"];
const SECTIONS = ["terminal", "hack", "snake", "hunt", "binary", "sequence", "stats"];
const BOT = /bot|crawl|spider|slurp|preview|headless|python-requests|curl\/|wget|facebookexternalhit|monitor/i;
const DAILY_CAP = 5000, HIT_CAP = 50000, KEEP_DAYS = 120;
let cache = null, cacheAt = 0;

async function q(text, params = []) {
  const url = process.env.DATABASE_URL, host = new URL(url).host;
  const r = await fetch(`https://${host}/sql`, { method: "POST", headers: { "Content-Type": "application/json", "Neon-Connection-String": url }, body: JSON.stringify({ query: text, params }) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.message || "sql");
  return j.rows;
}
const num = v => parseInt(v, 10) || 0;
const today = () => new Date().toISOString().slice(0, 10);
const hash = id => createHash("sha256").update(process.env.HASH_SALT + ":" + id).digest("hex").slice(0, 32);
const json = (o, status, h) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", ...h } });

async function hit(req, h) {
  if (BOT.test(req.headers.get("user-agent") || "")) return json({ ok: true, counted: false }, 200, h);
  let b = {}; try { b = JSON.parse(await req.text()); } catch (e) {}
  const id = String(b.id || ""), section = String(b.section || "");
  if (!/^[a-z0-9]{16,40}$/.test(id) || !SECTIONS.includes(section)) return json({ ok: false }, 400, h);
  const day = today(), vid = hash(id);
  const [{ n }] = await q("SELECT count(*) AS n FROM daily WHERE day = $1", [day]);
  const [{ h: hits }] = await q("SELECT COALESCE(sum(hits), 0) AS h FROM sections WHERE day = $1", [day]);
  if (num(hits) >= HIT_CAP) return json({ ok: true, counted: false }, 200, h);
  const known = await q("SELECT 1 FROM visitors WHERE vid = $1", [vid]);
  if (num(n) >= DAILY_CAP && !known.length) return json({ ok: true, counted: false }, 200, h);
  const ins = await q("INSERT INTO daily (day, vid, is_new) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING 1 AS x", [day, vid, !known.length]);
  if (ins.length) await q("INSERT INTO visitors (vid, first_day, last_day, days) VALUES ($1, $2, $2, 1) ON CONFLICT (vid) DO UPDATE SET last_day = $2, days = visitors.days + 1", [vid, day]);
  await q("INSERT INTO sections (day, section, hits) VALUES ($1, $2, 1) ON CONFLICT (day, section) DO UPDATE SET hits = sections.hits + 1", [day, section]);
  return json({ ok: true, counted: true }, 200, h);
}
async function stats(h) {
  if (cache && Date.now() - cacheAt < 60000) return json(cache, 200, { ...h, "Cache-Control": "public, max-age=60" });
  await q("DELETE FROM daily WHERE day < current_date - $1::int", [KEEP_DAYS]);
  await q("DELETE FROM sections WHERE day < current_date - $1::int", [KEEP_DAYS]);
  await q("DELETE FROM visitors WHERE last_day < current_date - $1::int", [KEEP_DAYS]);
  const [days, freq, tot, secs] = await Promise.all([
    q("SELECT to_char(day, 'YYYY-MM-DD') AS d, count(*) AS v, count(*) FILTER (WHERE is_new) AS n FROM daily WHERE day >= current_date - 89 GROUP BY day ORDER BY day"),
    q("SELECT LEAST(days, 5) AS k, count(*) AS c FROM visitors GROUP BY 1 ORDER BY 1"),
    q("SELECT count(*) AS visitors, COALESCE(sum(days), 0) AS visits, count(*) FILTER (WHERE days > 1) AS returning FROM visitors"),
    q("SELECT section, sum(hits) AS hits FROM sections WHERE day >= current_date - 29 GROUP BY section ORDER BY 2 DESC")
  ]);
  const t = tot[0] || {};
  cache = {
    ok: true,
    days: days.map(r => ({ d: r.d, v: num(r.v), n: num(r.n) })),
    freq: freq.map(r => ({ k: num(r.k), c: num(r.c) })),
    totals: { visitors: num(t.visitors), visits: num(t.visits), returning: num(t.returning) },
    sections: secs.map(r => ({ section: r.section, hits: num(r.hits) }))
  };
  cacheAt = Date.now();
  return json(cache, 200, { ...h, "Cache-Control": "public, max-age=60" });
}

export default {
  async fetch(req) {
    const origin = req.headers.get("origin"), h = { Vary: "Origin", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    if (ORIGINS.includes(origin)) h["Access-Control-Allow-Origin"] = origin;
    const path = new URL(req.url).pathname.replace(/\/+$/, "");
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    try {
      if (req.method === "POST" && path.endsWith("/hit")) { if (!ORIGINS.includes(origin)) return json({ ok: false }, 403, h); return await hit(req, h); }
      if (req.method === "GET" && path.endsWith("/stats")) return await stats(h);
      return json({ ok: false }, 404, h);
    } catch (e) { return json({ ok: false }, 500, h); }
  }
};
