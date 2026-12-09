// Anonymous visitor stats. No IPs, accounts or cookies are stored by this site.
// Each browser makes a random local ID (kept in localStorage) to count returning visits; only anonymous counters leave the browser.
const Stats = (() => {
  const API = "https://abacus.jasoncameron.dev", NS = "go2max-profile";
  const KEYS = ["visits", "visitors", "reach-2", "reach-3", "reach-4", "reach-5", "reach-10"], STEPS = [2, 3, 4, 5, 10];
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: k => { try { localStorage.removeItem(k); } catch (e) {} } };
  const today = () => new Date().toISOString().slice(0, 10);
  const liveHost = () => location.hostname === "go2max.github.io" || ls.get("stats_dev") === "1";
  const dnt = () => navigator.doNotTrack === "1" || window.doNotTrack === "1";
  const optedOut = () => ls.get("stats_optout") === "1";
  let cache = null;

  async function api(path) { const r = await fetch(`${API}/${path}`, { cache: "no-store" }); if (r.status === 404) return 0; if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json(); return +j.value || 0; }
  const get = k => api(`get/${NS}/${k}`), hit = k => api(`hit/${NS}/${k}`);

  function me() {
    const id = ls.get("vid"), count = +ls.get("vcount") || 0;
    return { id, count, first: ls.get("vfirst"), alias: id ? Names.alias(id) : null, handle: ls.get("handle") };
  }

  async function track() {
    if (!liveHost() || dnt() || optedOut()) return "off";
    try { if (sessionStorage.getItem("counted")) return "already"; sessionStorage.setItem("counted", "1"); } catch (e) { return "off"; }
    let id = ls.get("vid");
    if (!id) { const b = new Uint8Array(12); crypto.getRandomValues(b); id = [...b].map(x => x.toString(16).padStart(2, "0")).join(""); ls.set("vid", id); ls.set("vfirst", today()); }
    const n = (+ls.get("vcount") || 0) + 1; ls.set("vcount", String(n));
    const jobs = [hit("visits")];
    if (n === 1) jobs.push(hit("visitors"));
    if (STEPS.includes(n)) jobs.push(hit("reach-" + n));
    await Promise.allSettled(jobs);
    cache = null; return "counted";
  }

  async function live() {
    if (cache) return cache;
    const v = await Promise.all(KEYS.map(k => get(k)));
    const o = Object.fromEntries(KEYS.map((k, i) => [k, v[i]]));
    cache = { visits: o.visits, visitors: o.visitors, reach: { 2: o["reach-2"], 3: o["reach-3"], 4: o["reach-4"], 5: o["reach-5"], 10: o["reach-10"] } };
    return cache;
  }
  // visitors grouped by how many times they came: 1, 2, 3, 4, 5-9, 10+
  function buckets(l) {
    const r = l.reach, pos = x => Math.max(0, x);
    return [["1 visit", pos(l.visitors - r[2])], ["2 visits", pos(r[2] - r[3])], ["3 visits", pos(r[3] - r[4])], ["4 visits", pos(r[4] - r[5])], ["5-9 visits", pos(r[5] - r[10])], ["10+ visits", pos(r[10])]];
  }
  async function history() { try { const r = await fetch("data/visits.json", { cache: "no-cache" }); return (await r.json()).snapshots || []; } catch (e) { return []; } }
  function daily(snaps, l) {
    const out = [];
    for (let i = 1; i < snaps.length; i++) out.push({ d: snaps[i].d, v: Math.max(0, snaps[i].visits - snaps[i - 1].visits) });
    if (snaps.length && l) { const last = snaps[snaps.length - 1]; if (last.d !== today()) out.push({ d: today(), v: Math.max(0, l.visits - last.visits), partial: true }); }
    return out;
  }

  // ---------- rendering ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = n => n.toLocaleString("en-US");

  function barChart(data, tipEl) {
    const W = 700, H = 220, L = 34, B = 26, T = 10, max = Math.max(1, ...data.map(d => d.v)), step = (W - L) / Math.max(data.length, 1), bw = Math.max(4, Math.min(28, step * 0.7));
    const ticks = [0, Math.ceil(max / 2), max];
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Visits per day, last ${data.length} days. Total ${fmt(data.reduce((a, d) => a + d.v, 0))}.">`;
    ticks.forEach(t => { const y = T + (H - T - B) * (1 - t / max); s += `<line x1="${L}" x2="${W}" y1="${y}" y2="${y}" stroke="#30363d" stroke-dasharray="3 4"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" fill="#8b949e" font-size="11">${t}</text>`; });
    data.forEach((d, i) => {
      const h = (H - T - B) * (d.v / max), x = L + i * step + (step - bw) / 2, y = H - B - h;
      s += `<rect class="bar" data-tip="${esc(d.d)}: ${d.v} visit${d.v === 1 ? "" : "s"}${d.partial ? " (so far today)" : ""}" x="${x}" y="${y}" width="${bw}" height="${Math.max(h, 1)}" rx="2" fill="${d.partial ? "#d29922" : "#3fb950"}" tabindex="0"/>`;
      if (data.length <= 14 || i % Math.ceil(data.length / 7) === 0) s += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" fill="#8b949e" font-size="10">${esc(d.d.slice(5))}</text>`;
    });
    s += "</svg>";
    return s;
  }
  function wireTips(root, tipEl) {
    const show = (t, x, y) => { tipEl.textContent = t; tipEl.hidden = false; const r = root.getBoundingClientRect(); tipEl.style.left = Math.min(Math.max(x - r.left, 60), r.width - 60) + "px"; tipEl.style.top = (y - r.top - 34) + "px"; };
    root.addEventListener("pointermove", e => { const b = e.target.closest("[data-tip]"); if (b) show(b.dataset.tip, e.clientX, e.clientY); else tipEl.hidden = true; });
    root.addEventListener("pointerleave", () => { tipEl.hidden = true; });
    root.addEventListener("focusin", e => { const b = e.target.closest("[data-tip]"); if (b) { const r = b.getBoundingClientRect(); show(b.dataset.tip, r.left + r.width / 2, r.top); } });
  }

  async function render(root) {
    root.classList.add("statsroot"); root.innerHTML = `<div class="tip" hidden></div><h1>visitor stats</h1><p class="d small">Anonymous and friendly. Counts come from random IDs kept in each browser, never from IP addresses or accounts.</p><div class="kpis" data-kpis>loading…</div><h2>visits per day</h2><div class="seg" role="group" aria-label="range"><button class="btn" data-r="7">7d</button><button class="btn" data-r="30" aria-pressed="true">30d</button><button class="btn" data-r="999">all</button></div><div class="chart" data-days><div data-svg></div></div><h2>how often do visitors come back?</h2><div class="chart" data-freq></div><h2>you</h2><div class="you" data-you></div>`;
    const [l, snaps] = await Promise.all([live().catch(() => null), history()]);
    const k = root.querySelector("[data-kpis]");
    if (!l) { k.innerHTML = `<span class="r">stats service unreachable right now</span>`; }
    else {
      const ret = l.visitors ? Math.round(100 * l.reach[2] / l.visitors) : 0, avg = l.visitors ? (l.visits / l.visitors).toFixed(1) : "0";
      k.innerHTML = [["total visits", fmt(l.visits)], ["unique visitors", fmt(l.visitors)], ["come back", ret + "%"], ["visits / visitor", avg]].map(([a, b]) => `<div class="kpi"><b>${b}</b><span>${a}</span></div>`).join("");
      const bk = buckets(l), mx = Math.max(1, ...bk.map(b => b[1]));
      root.querySelector("[data-freq]").innerHTML = bk.map(([n, c]) => `<div class="frow" data-tip="${esc(n)}: ${c} visitor${c === 1 ? "" : "s"}"><span class="fl">${n}</span><span class="fb"><i style="width:0" data-w="${(100 * c / mx).toFixed(1)}"></i></span><span class="fc">${c}</span></div>`).join("");
      requestAnimationFrame(() => requestAnimationFrame(() => root.querySelectorAll("[data-w]").forEach(i => { i.style.width = i.dataset.w + "%"; })));
    }
    const dayRoot = root.querySelector("[data-days]"), tip = root.querySelector(".tip"), svg = dayRoot.querySelector("[data-svg]"), series = daily(snaps, l);
    const draw = n => { const d = series.slice(-n); svg.innerHTML = d.length ? barChart(d) : `<p class="d">History starts building tomorrow: a daily snapshot is saved by a GitHub Action. Today so far: <b class="g">${l ? fmt(l.visits) : "?"}</b> total visits.</p>`; };
    draw(30); wireTips(root, tip);
    root.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { root.querySelectorAll("[data-r]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(+b.dataset.r); });
    drawYou(root.querySelector("[data-you]"));
  }
  function drawYou(el) {
    const m = me(), off = optedOut() || dnt();
    el.innerHTML = off ? `<p>Not counting you${dnt() ? " (your browser sends Do Not Track)" : ""}.</p>${dnt() ? "" : `<button class="btn" data-opt>[ count me again ]</button>`}`
      : m.id ? `<p>public name: <b class="y">${esc(m.alias)}</b>${m.handle ? ` (${esc(m.handle)})` : ""}<br>this is visit <b class="g">#${m.count}</b>, first seen ${esc(m.first || "today")}</p><button class="btn" data-opt>[ stop counting me ]</button> <button class="btn" data-forget>[ forget me ]</button>`
      : `<p class="d">${liveHost() ? "You'll get a friendly public name after your first counted visit." : "Counting only runs on the live site."}</p>`;
    const o = el.querySelector("[data-opt]"), f = el.querySelector("[data-forget]");
    if (o) o.onclick = () => { if (optedOut()) ls.del("stats_optout"); else ls.set("stats_optout", "1"); drawYou(el); };
    if (f) f.onclick = () => { ["vid", "vcount", "vfirst"].forEach(ls.del); drawYou(el); };
  }
  return { track, live, render, me, buckets, daily, setOptOut: v => v ? ls.set("stats_optout", "1") : ls.del("stats_optout") };
})();
