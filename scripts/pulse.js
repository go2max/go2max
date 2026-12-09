// Hourly snapshot of the anonymous visit counter. Reads aggregate counts only, writes docs/data/pulse.json and refreshes the README card.
const fs = require("fs");
const URL_STATS = process.env.VISITS_URL || "https://br-tiny-smoke-bey9hm2s-visits.compute.c-9.us-east-2.aws.neon.tech/stats";
const { renderSvg } = require("./process.js");

(async () => {
  const r = await fetch(URL_STATS, { headers: { Accept: "application/json" } });
  const j = await r.json();
  if (!r.ok || !j.ok || !j.totals) { console.error("stats unavailable, keeping previous snapshot"); process.exit(0); }
  const out = { updated: new Date().toISOString().slice(0, 16) + "Z", days: j.days, freq: j.freq, totals: j.totals, sections: j.sections };
  fs.writeFileSync("docs/data/pulse.json", JSON.stringify(out) + "\n");
  const rd = (p, d) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : d);
  fs.writeFileSync("assets/leaderboard.svg", renderSvg(rd("docs/data/leaderboard.json"), rd("docs/data/visitors.json", { checkins: 0, visitors: {} }), out));
})().catch(e => { console.error(String(e.message || e)); process.exit(0); });
