// Daily snapshot of the anonymous visitor counters -> docs/data/visits.json and assets/visitors.svg
const fs = require("fs");
const API = "https://abacus.jasoncameron.dev", NS = "go2max-profile";
const KEYS = ["visits", "visitors", "reach-2", "reach-3", "reach-4", "reach-5", "reach-10"];
const HIST = "docs/data/visits.json";

async function get(k) {
  for (let t = 0; t < 3; t++) {
    try { const r = await fetch(`${API}/get/${NS}/${k}`); if (r.status === 404) return 0; if (r.ok) return +(await r.json()).value || 0; } catch (e) {}
    await new Promise(r => setTimeout(r, 1500));
  }
  throw new Error("counter unreachable: " + k);
}
function card(snaps) {
  const last = snaps[snaps.length - 1] || { visits: 0, visitors: 0, r: {} }, ret = last.visitors ? Math.round(100 * (last.r["2"] || 0) / last.visitors) : 0;
  const d = []; for (let i = Math.max(1, snaps.length - 14); i < snaps.length; i++) d.push(Math.max(0, snaps[i].visits - snaps[i - 1].visits));
  const mx = Math.max(1, ...d), W = 820, bw = 14;
  let bars = d.map((v, i) => `<rect x="${560 + i * 17}" y="${118 - Math.max(2, 70 * v / mx)}" width="${bw}" height="${Math.max(2, 70 * v / mx)}" rx="2" fill="#3fb950"/>`).join("");
  if (!d.length) bars = `<text x="560" y="100" font-size="12" fill="#8b949e">daily bars appear after day 2</text>`;
  const tile = (x, n, l) => `<text x="${x}" y="88" font-size="34" font-weight="bold" fill="#3fb950">${n}</text><text x="${x}" y="110" font-size="12" fill="#8b949e">${l}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="150" viewBox="0 0 ${W} 150" font-family="'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace">
<rect width="${W}" height="150" rx="10" fill="#0d1117" stroke="#30363d"/>
<text x="22" y="34" font-size="15"><tspan fill="#3fb950">max@maxxed</tspan><tspan fill="#8b949e">:</tspan><tspan fill="#d29922">~</tspan><tspan fill="#8b949e">$ </tspan><tspan fill="#e6edf3">./visitors --anonymous</tspan></text>
${tile(22, last.visits.toLocaleString("en-US"), "site visits")}${tile(210, last.visitors.toLocaleString("en-US"), "unique visitors")}${tile(400, ret + "%", "come back")}
${bars}<text x="560" y="136" font-size="11" fill="#8b949e">last 14 days</text>
<text x="22" y="136" font-size="11" fill="#8b949e">${last.d || ""} · no IPs stored · go2max.github.io/go2max/#stats</text>
</svg>
`;
}
(async () => {
  const v = await Promise.all(KEYS.map(get)), o = Object.fromEntries(KEYS.map((k, i) => [k, v[i]]));
  const snap = { d: new Date().toISOString().slice(0, 10), visits: o.visits, visitors: o.visitors, r: { 2: o["reach-2"], 3: o["reach-3"], 4: o["reach-4"], 5: o["reach-5"], 10: o["reach-10"] } };
  const h = fs.existsSync(HIST) ? JSON.parse(fs.readFileSync(HIST, "utf8")) : { snapshots: [] };
  h.snapshots = h.snapshots.filter(s => s.d !== snap.d); h.snapshots.push(snap); h.snapshots = h.snapshots.slice(-400);
  fs.writeFileSync(HIST, JSON.stringify(h) + "\n"); fs.writeFileSync("assets/visitors.svg", card(h.snapshots));
  console.log("snapshot", JSON.stringify(snap));
})().catch(e => { console.error(String(e)); process.exit(1); });
