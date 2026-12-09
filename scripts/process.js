// Processes "sign the book" and "check in" issues. Reads the event from a file; never shells out with issue text.
const fs = require("fs");
const Names = require("../docs/names.js");
const OUT = process.env.RESULT_FILE || "result.json";
const BOARD = "docs/data/leaderboard.json", VIS = "docs/data/visitors.json", HIST = "docs/data/history.json", SEEN = "docs/data/seen.json";
const rules = JSON.parse(fs.readFileSync("docs/data/games.json", "utf8"));
const readJson = (p, d) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : d);
const today = () => new Date().toISOString().slice(0, 10);

function renderSvg(data, vis, pulse) {
  vis = vis || { checkins: 0, visitors: {} };
  const pv = pulse && pulse.totals ? ` · ${pulse.totals.visitors} anonymous visitor${pulse.totals.visitors === 1 ? "" : "s"}` : "";
  const ids = Object.keys(rules), W = 820, colW = W / ids.length;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="230" viewBox="0 0 ${W} 230" font-family="'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace">
<rect width="${W}" height="230" rx="10" fill="#0d1117" stroke="#30363d"/>
<text x="22" y="32" font-size="15"><tspan fill="#3fb950">max@maxxed</tspan><tspan fill="#8b949e">:</tspan><tspan fill="#d29922">~</tspan><tspan fill="#8b949e">$ </tspan><tspan fill="#e6edf3">cat guestbook.log</tspan></text>
<text x="22" y="58" font-size="13" fill="#8b949e">${data.plays} signature${data.plays === 1 ? "" : "s"} · ${data.players.length} player${data.players.length === 1 ? "" : "s"} · ${vis.checkins} check-in${vis.checkins === 1 ? "" : "s"} · ${Object.keys(vis.visitors).length} visitor${Object.keys(vis.visitors).length === 1 ? "" : "s"}${pv}</text>\n`;
  ids.forEach((id, i) => {
    const x = 22 + i * colW, top = data.games[id].top.slice(0, 5);
    s += `<text x="${x}" y="92" font-size="13" fill="#3fb950" font-weight="bold">${rules[id].name.slice(0, 18)}</text>\n`;
    if (!top.length) s += `<text x="${x}" y="116" font-size="12" fill="#8b949e">no signatures</text>\n`;
    top.forEach((e, j) => { s += `<text x="${x}" y="${116 + j * 20}" font-size="12" fill="#e6edf3">${j + 1}. ${e.handle.slice(0, 13)} <tspan fill="#d29922">${e.score}</tspan></text>\n`; });
  });
  return s + `</svg>\n`;
}
function reply(close, comment) { fs.writeFileSync(OUT, JSON.stringify({ close, comment })); }
function bump(kind) {
  const h = readJson(HIST, { days: {} }), d = today(); let v = h.days[d];
  v = typeof v === "number" ? { sign: v, checkin: 0 } : v || { sign: 0, checkin: 0 };
  v[kind] += 1; h.days[d] = v; fs.writeFileSync(HIST, JSON.stringify(h) + "\n");
}
function writeSvg() { fs.writeFileSync("assets/leaderboard.svg", renderSvg(readJson(BOARD), readJson(VIS, { checkins: 0, visitors: {}, recent: [] }), readJson("docs/data/pulse.json", null))); }

function checkin(handle) {
  const vis = readJson(VIS, { checkins: 0, visitors: {}, recent: [] }), key = handle.toLowerCase(), rec = vis.visitors[key], alias = Names.alias(handle), d = today();
  if (rec && rec.last === d) { reply(true, `Already checked in today, ${alias} (@${handle}), visit #${rec.n}. Come back tomorrow to add another.`); return; }
  const r = rec || { n: 0, first: d, last: d }; r.n += 1; r.last = d; vis.visitors[key] = r; vis.checkins += 1;
  vis.recent = [{ alias, n: r.n, d }, ...(vis.recent || [])].slice(0, 10);
  fs.writeFileSync(VIS, JSON.stringify(vis, null, 1) + "\n"); bump("checkin"); writeSvg();
  reply(true, `Checked in as ${alias}. Visit #${r.n} for @${handle}. Thanks for stopping by.`);
}
function sign(handle, game, score, seed) {
  if (!rules[game]) return reply(true, "Unknown game.");
  if (score < 1 || score > rules[game].max) return reply(true, `Score rejected: ${game} scores must be between 1 and ${rules[game].max}.`);
  if (seed < 1 || seed > 10000) return reply(true, "Seed must be between 1 and 10000.");
  const seen = readJson(SEEN, {}), sk = `${handle}|${game}`; seen[sk] = seen[sk] || [];
  if (seen[sk].includes(seed)) return reply(true, `Already signed: seed ${seed} of ${rules[game].name} was already recorded for @${handle}. Play a new round for a new seed.`);
  seen[sk].push(seed); fs.writeFileSync(SEEN, JSON.stringify(seen) + "\n");
  const data = readJson(BOARD), g = data.games[game];
  data.plays += 1; g.plays += 1;
  if (!data.players.includes(handle)) data.players.push(handle);
  const prev = g.top.find(e => e.handle === handle), d = today();
  if (!prev) g.top.push({ handle, score, date: d }); else if (score > prev.score) { prev.score = score; prev.date = d; }
  g.top.sort((a, b) => b.score - a.score || a.date.localeCompare(b.date)); g.top = g.top.slice(0, 10);
  fs.writeFileSync(BOARD, JSON.stringify(data, null, 1) + "\n"); bump("sign"); writeSvg();
  reply(true, `Signed, @${handle}: ${score} in ${rules[game].name}. Thanks for playing!`);
}

if (require.main === module) {
  const ev = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
  if (ev.action !== "opened" || !ev.issue) process.exit(0);
  const title = String(ev.issue.title).trim(), handle = String(ev.issue.user && ev.issue.user.login || "");
  const m = /^sign\|([a-z]{1,12})\|(\d{1,4})\|(\d{1,5})$/.exec(title), isCheckin = title === "checkin";
  if (!m && !isCheckin) { reply(false, ""); process.exit(0); }          // not ours: leave it alone
  if (!/^[A-Za-z0-9-]{1,39}$/.test(handle)) { reply(true, "Could not read a valid GitHub handle."); process.exit(0); }
  if (isCheckin) checkin(handle); else sign(handle, m[1], parseInt(m[2], 10), parseInt(m[3], 10));
}
module.exports = { renderSvg };
