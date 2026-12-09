// Guestbook stats, built only from this repo's own data (leaderboard, history, visitors json). No tracking, no third parties.
const Stats = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const j = async p => { try { return await (await fetch(p, { cache: "no-cache" })).json(); } catch (e) { return null; } };
  const dayList = (days, n) => {
    const keys = Object.keys(days).sort(); if (!keys.length) return [];
    const end = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z"), out = [];
    const first = new Date(keys[0] + "T00:00:00Z"); let start = new Date(end); start.setUTCDate(start.getUTCDate() - (n - 1)); if (n > 400 || first > start) start = first;
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) { const k = d.toISOString().slice(0, 10); const x = days[k], o = typeof x === "number" ? { sign: x, checkin: 0 } : x || { sign: 0, checkin: 0 }; out.push({ d: k, s: o.sign || 0, c: o.checkin || 0, v: (o.sign || 0) + (o.checkin || 0) }); }
    return out;
  };
  function barChart(data) {
    const W = 700, H = 200, L = 30, B = 24, T = 10, max = Math.max(1, ...data.map(d => d.v)), step = (W - L) / Math.max(data.length, 1), bw = Math.max(4, Math.min(28, step * 0.7));
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Signatures and check-ins per day. Total ${data.reduce((a, d) => a + d.v, 0)}.">`;
    [0, Math.ceil(max / 2), max].forEach(t => { const y = T + (H - T - B) * (1 - t / max); s += `<line x1="${L}" x2="${W}" y1="${y}" y2="${y}" stroke="#30363d" stroke-dasharray="3 4"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" fill="#8b949e" font-size="11">${t}</text>`; });
    data.forEach((d, i) => { const x = L + i * step + (step - bw) / 2, hs = (H - T - B) * (d.s / max), hc = (H - T - B) * (d.c / max), tip = esc(d.d) + ": " + d.s + " signature" + (d.s === 1 ? "" : "s") + ", " + d.c + " check-in" + (d.c === 1 ? "" : "s");
      s += `<rect class="bar" data-tip="${tip}" x="${x}" y="${H - B - hs}" width="${bw}" height="${hs}" rx="2" fill="#3fb950" tabindex="0"/><rect class="bar" data-tip="${tip}" x="${x}" y="${H - B - hs - hc}" width="${bw}" height="${hc}" rx="2" fill="#d29922" tabindex="0"/>`;
      if (data.length <= 14 || i % Math.ceil(data.length / 7) === 0) s += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" fill="#8b949e" font-size="10">${esc(d.d.slice(5))}</text>`; });
    return s + "</svg>";
  }
  function barChart2(data, la, lb) {
    const W = 700, H = 200, L = 30, B = 24, T = 10, max = Math.max(1, ...data.map(d => d.n + d.r)), step = (W - L) / Math.max(data.length, 1), bw = Math.max(4, Math.min(28, step * 0.7));
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Anonymous visitors per day, new and returning.">`;
    [0, Math.ceil(max / 2), max].forEach(t => { const y = T + (H - T - B) * (1 - t / max); s += `<line x1="${L}" x2="${W}" y1="${y}" y2="${y}" stroke="#30363d" stroke-dasharray="3 4"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" fill="#8b949e" font-size="11">${t}</text>`; });
    data.forEach((d, i) => { const x = L + i * step + (step - bw) / 2, hn = (H - T - B) * (d.n / max), hr = (H - T - B) * (d.r / max), tip = esc(d.d) + ": " + d.n + " new, " + d.r + " returning";
      s += `<rect class="bar" data-tip="${tip}" x="${x}" y="${H - B - hn}" width="${bw}" height="${hn}" rx="2" fill="#3fb950" tabindex="0"/><rect class="bar" data-tip="${tip}" x="${x}" y="${H - B - hn - hr}" width="${bw}" height="${hr}" rx="2" fill="#58a6ff" tabindex="0"/>`;
      if (data.length <= 14 || i % Math.ceil(data.length / 7) === 0) s += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" fill="#8b949e" font-size="10">${esc(d.d.slice(5))}</text>`; });
    return s + "</svg>";
  }
  function wireTips(root, tipEl) {
    const show = (t, x, y) => { tipEl.textContent = t; tipEl.hidden = false; const r = root.getBoundingClientRect(); tipEl.style.left = Math.min(Math.max(x - r.left, 60), r.width - 60) + "px"; tipEl.style.top = (y - r.top - 34) + "px"; };
    root.addEventListener("pointermove", e => { const b = e.target.closest("[data-tip]"); if (b) show(b.dataset.tip, e.clientX, e.clientY); else tipEl.hidden = true; });
    root.addEventListener("pointerleave", () => { tipEl.hidden = true; });
    root.addEventListener("focusin", e => { const b = e.target.closest("[data-tip]"); if (b) { const r = b.getBoundingClientRect(); show(b.dataset.tip, r.left + r.width / 2, r.top); } });
  }
  const me = () => { const h = ls("handle"); return { handle: h, alias: h ? Names.alias(h) : null }; };

  async function render(root) {
    const [board, hist, rules, vis0] = await Promise.all([j("data/leaderboard.json"), j("data/history.json"), j("data/games.json"), j("data/visitors.json")]);
    const vis = vis0 || { checkins: 0, visitors: {}, recent: [] }, vv = Object.values(vis.visitors), nv = vv.length, ret = vv.filter(v => v.n > 1).length;
    const freq = [["1 visit", vv.filter(v => v.n === 1).length], ["2 visits", vv.filter(v => v.n === 2).length], ["3 visits", vv.filter(v => v.n === 3).length], ["4 visits", vv.filter(v => v.n === 4).length], ["5+ visits", vv.filter(v => v.n >= 5).length]], fmx0 = Math.max(1, ...freq.map(f => f[1]));
    const pv0 = await j("data/pulse.json"), pv = pv0 && pv0.totals ? pv0 : null;
    const fq = pv ? [1, 2, 3, 4, 5].map(k => [k === 5 ? "5+ days" : k + (k === 1 ? " day" : " days"), (pv.freq.find(f => f.k === k) || { c: 0 }).c]) : freq, fmx = Math.max(1, ...fq.map(f => f[1]));
    const pvd = pv ? pv.days.map(x => ({ d: x.d, n: x.n, r: x.v - x.n })) : [], smx = pv ? Math.max(1, ...pv.sections.map(x => x.hits)) : 1;
    const link = "https://github.com/go2max/go2max/issues/new?title=checkin&body=" + encodeURIComponent("Check-in. Submit this issue as is; the bot counts it and closes it.");
    root.classList.add("statsroot");
    if (!board || !rules) { root.innerHTML = `<h1>guestbook stats</h1><p class="r">could not load the data</p>`; return; }
    const ids = Object.keys(rules), per = ids.map(id => [rules[id].name, board.games[id].plays]), mx = Math.max(1, ...per.map(p => p[1])), days = (hist && hist.days) || {};
    root.innerHTML = `<div class="tip" hidden></div><h1>guestbook stats</h1><p class="d small">Anonymous visit counts come from a small counter I run myself: a random id kept in your browser, hashed on the server, with no IP, cookie or account stored by the code. Signatures and check-ins are public GitHub issues that you submit yourself, counted by a bot. Counts are approximate.</p>
<div class="kpis"><div class="kpi"><b>${board.plays}</b><span>signatures</span></div><div class="kpi"><b>${board.players.length}</b><span>players</span></div><div class="kpi"><b>${per.filter(p => p[1] > 0).length}/${ids.length}</b><span>games played</span></div><div class="kpi"><b>${board.players.length ? (board.plays / board.players.length).toFixed(1) : "0"}</b><span>signatures / player</span></div><div class="kpi"><b>${vis.checkins}</b><span>check-ins</span></div><div class="kpi"><b>${nv}</b><span>named visitors</span></div><div class="kpi"><b>${nv ? Math.round(100 * ret / nv) : 0}%</b><span>check-in repeat</span></div></div>
<p class="ci"><a class="btn" href="${link}" target="_blank" rel="noopener">[ check in ]</a> <span class="d small">GitHub login required; creates a public issue. One counted check-in per person per day. You get a friendly public name.</span></p>
${pv ? `<div class="kpis"><div class="kpi"><b>${pv.totals.visitors}</b><span>anonymous visitors</span></div><div class="kpi"><b>${pv.totals.visits}</b><span>visit-days</span></div><div class="kpi"><b>${pv.totals.visitors ? Math.round(100 * pv.totals.returning / pv.totals.visitors) : 0}%</b><span>came back</span></div></div><p class="d small">Visit counts update hourly (last update ${esc(pv.updated)} UTC).</p><h2>visitors per day <span class="d small">(<span style="color:#3fb950">new</span> / <span style="color:#58a6ff">returning</span>)</span></h2><div class="chart" data-vd></div><h2>views by section, 30 days</h2><div class="chart">${pv.sections.map(x => `<div class="frow" data-tip="${esc(x.section)}: ${x.hits} view${x.hits === 1 ? "" : "s"}"><span class="fl">${esc(x.section)}</span><span class="fb"><i style="width:0" data-w="${(100 * x.hits / smx).toFixed(1)}"></i></span><span class="fc">${x.hits}</span></div>`).join("")}</div>` : `<p class="d small">Anonymous visit counts are not available yet.</p>`}
<h2>activity per day <span class="d small">(<span style="color:#3fb950">signatures</span> / <span style="color:#d29922">check-ins</span>)</span></h2><div class="seg" role="group" aria-label="range"><button class="btn" data-r="7">7d</button><button class="btn" data-r="30" aria-pressed="true">30d</button><button class="btn" data-r="999">all</button></div><div class="chart" data-days></div>
<h2>signatures per game</h2><div class="chart">${per.map(([n, c]) => `<div class="frow" data-tip="${esc(n)}: ${c} signature${c === 1 ? "" : "s"}"><span class="fl">${esc(n)}</span><span class="fb"><i style="width:0" data-w="${(100 * c / mx).toFixed(1)}"></i></span><span class="fc">${c}</span></div>`).join("")}</div>
<h2>visit frequency <span class="d small">${pv ? "(anonymous, days visited)" : "(check-ins)"}</span></h2><div class="chart">${fq.map(([n, c]) => `<div class="frow" data-tip="${n}: ${c} visitor${c === 1 ? "" : "s"}"><span class="fl">${n}</span><span class="fb"><i style="width:0" data-w="${(100 * c / fmx).toFixed(1)}"></i></span><span class="fc">${c}</span></div>`).join("")}</div>
<h2>recent visitors</h2><div class="you">${(vis.recent || []).length ? vis.recent.map(r => `<div>${esc(r.alias)} <span class="d small">visit #${r.n}, ${esc(r.d)}</span></div>`).join("") : `<p class="d">No check-ins yet. Be the first.</p>`}</div>
<h2>you</h2><div class="you" data-you></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => root.querySelectorAll("[data-w]").forEach(i => { i.style.width = i.dataset.w + "%"; })));
    const box = root.querySelector("[data-days]"), draw = n => { const d = dayList(days, n); box.innerHTML = d.length ? barChart(d) : `<p class="d">Nothing yet.</p>`; };
    const vb = root.querySelector("[data-vd]"); if (vb) vb.innerHTML = pvd.length ? barChart2(pvd) : `<p class="d">Nothing yet.</p>`;
    draw(30); wireTips(root, root.querySelector(".tip"));
    root.querySelectorAll("[data-r]").forEach(b => { b.onclick = () => { root.querySelectorAll("[data-r]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(+b.dataset.r); }; });
    const m = me(), mine = m.handle ? ids.map(id => { const e = board.games[id].top.find(t => t.handle.toLowerCase() === m.handle.toLowerCase()); return e ? `${esc(rules[id].name)}: <b class="y">${e.score}</b>` : null; }).filter(Boolean) : [];
    root.querySelector("[data-you]").innerHTML = m.handle ? `<p>${esc(m.handle)} / public name <b class="y">${esc(m.alias)}</b><br>${mine.length ? mine.join("<br>") : "no signed scores yet"}</p>` : `<p class="d">Type <b>login</b> in the terminal to get a public name.</p>`;
  }
  return { render, me };
})();
