// Processes a "sign the book" issue. Reads the event from a file; never shells out with issue text.
const fs = require("fs");
const OUT = process.env.RESULT_FILE || "result.json";
const BOARD = "docs/data/leaderboard.json";
const rules = JSON.parse(fs.readFileSync("docs/data/games.json", "utf8"));

function renderSvg(data) {
  const ids = Object.keys(rules), W = 820, colW = W / ids.length;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="230" viewBox="0 0 ${W} 230" font-family="'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace">
<rect width="${W}" height="230" rx="10" fill="#0d1117" stroke="#30363d"/>
<text x="22" y="32" font-size="15"><tspan fill="#3fb950">max@maxxed</tspan><tspan fill="#8b949e">:</tspan><tspan fill="#d29922">~</tspan><tspan fill="#8b949e">$ </tspan><tspan fill="#e6edf3">cat guestbook.log</tspan></text>
<text x="22" y="58" font-size="13" fill="#8b949e">${data.plays} signatures · ${data.players.length} players</text>\n`;
  ids.forEach((id, i) => {
    const x = 22 + i * colW, top = data.games[id].top.slice(0, 5);
    s += `<text x="${x}" y="92" font-size="13" fill="#3fb950" font-weight="bold">${rules[id].name.slice(0, 18)}</text>\n`;
    if (!top.length) s += `<text x="${x}" y="116" font-size="12" fill="#8b949e">no signatures</text>\n`;
    top.forEach((e, j) => { s += `<text x="${x}" y="${116 + j * 20}" font-size="12" fill="#e6edf3">${j + 1}. ${e.handle.slice(0, 13)} <tspan fill="#d29922">${e.score}</tspan></text>\n`; });
  });
  return s + `</svg>\n`;
}

function reply(close, comment) { fs.writeFileSync(OUT, JSON.stringify({ close, comment })); }

if (require.main === module) {
  const ev = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
  if (ev.action !== "opened" || !ev.issue) process.exit(0);
  const m = /^sign\|([a-z]{1,12})\|(\d{1,4})\|(\d{1,5})$/.exec(String(ev.issue.title).trim());
  const handle = String(ev.issue.user && ev.issue.user.login || "");
  if (!m) { reply(false, ""); process.exit(0); }          // not a signing issue: leave it alone
  const [, game, raw, rawSeed] = m, score = parseInt(raw, 10), seed = parseInt(rawSeed, 10);
  if (!/^[A-Za-z0-9-]{1,39}$/.test(handle)) { reply(true, "Could not read a valid GitHub handle."); process.exit(0); }
  if (!rules[game]) { reply(true, "Unknown game."); process.exit(0); }
  if (score < 1 || score > rules[game].max) { reply(true, `Score rejected: ${game} scores must be between 1 and ${rules[game].max}.`); process.exit(0); }
  if (seed < 1 || seed > 10000) { reply(true, "Seed must be between 1 and 10000."); process.exit(0); }
  const SEEN = "docs/data/seen.json", seen = fs.existsSync(SEEN) ? JSON.parse(fs.readFileSync(SEEN, "utf8")) : {}, sk = `${handle}|${game}`;
  seen[sk] = seen[sk] || [];
  if (seen[sk].includes(seed)) { reply(true, `Already signed: seed ${seed} of ${rules[game].name} was already recorded for @${handle}. Play a new round for a new seed.`); process.exit(0); }
  seen[sk].push(seed); fs.writeFileSync(SEEN, JSON.stringify(seen) + "\n");
  const data = JSON.parse(fs.readFileSync(BOARD, "utf8")), g = data.games[game];
  data.plays += 1; g.plays += 1;
  if (!data.players.includes(handle)) data.players.push(handle);
  const prev = g.top.find(e => e.handle === handle);
  if (!prev) g.top.push({ handle, score, date: new Date().toISOString().slice(0, 10) });
  else if (score > prev.score) { prev.score = score; prev.date = new Date().toISOString().slice(0, 10); }
  g.top.sort((a, b) => b.score - a.score || a.date.localeCompare(b.date));
  g.top = g.top.slice(0, 10);
  fs.writeFileSync(BOARD, JSON.stringify(data, null, 1) + "\n");
  const HIST = "docs/data/history.json", hist = fs.existsSync(HIST) ? JSON.parse(fs.readFileSync(HIST, "utf8")) : { days: {} }, day = new Date().toISOString().slice(0, 10);
  hist.days[day] = (hist.days[day] || 0) + 1; fs.writeFileSync(HIST, JSON.stringify(hist) + "\n");
  fs.writeFileSync("assets/leaderboard.svg", renderSvg(data));
  reply(true, `Signed, @${handle}: ${score} in ${rules[game].name}. Thanks for playing!`);
}
module.exports = { renderSvg };
