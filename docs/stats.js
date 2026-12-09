// Guestbook stats, built only from this repo's own data (docs/data/leaderboard.json and history.json). No tracking, no third parties.
const Stats = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const j = async p => { try { return await (await fetch(p, { cache: "no-cache" })).json(); } catch (e) { return null; } };
  const dayList = (days, n) => {
    const keys = Object.keys(days).sort(); if (!keys.length) return [];
    const end = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z"), out = [];
    const first = new Date(keys[0] + "T00:00:00Z"); let start = new Date(end); start.setUTCDate(start.getUTCDate() - (n - 1)); if (n > 400 || first > start) start = first;
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) { const k = d.toISOString().slice(0, 10); out.push({ d: k, v: days[k] || 0 }); }
    return out;
  };
  function barChart(data) {
    const W = 700, H = 200, L = 30, B = 24, T = 10, max = Math.max(1, ...data.map(d => d.v)), step = (W - L) / Math.max(data.length, 1), bw = Math.max(4, Math.min(28, step * 0.7));
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Signatures per day. Total ${data.reduce((a, d) => a + d.v, 0)}.">`;
    [0, Math.ceil(max / 2), max].forEach(t => { const y = T + (H - T - B) * (1 - t / max); s += `<line x1="${L}" x2="${W}" y1="${y}" y2="${y}" stroke="#30363d" stroke-dasharray="3 4"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" fill="#8b949e" font-size="11">${t}</text>`; });
    data.forEach((d, i) => { const h = (H - T - B) * (d.v / max), x = L + i * step + (step - bw) / 2; s += `<rect class="bar" data-tip="${esc(d.d)}: ${d.v} signature${d.v === 1 ? "" : "s"}" x="${x}" y="${H - B - h}" width="${bw}" height="${Math.max(h, 1)}" rx="2" fill="#3fb950" tabindex="0"/>`; if (data.length <= 14 || i % Math.ceil(data.length / 7) === 0) s += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" fill="#8b949e" font-size="10">${esc(d.d.slice(5))}</text>`; });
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
    const [board, hist, rules] = await Promise.all([j("data/leaderboard.json"), j("data/history.json"), j("data/games.json")]);
    root.classList.add("statsroot");
    if (!board || !rules) { root.innerHTML = `<h1>guestbook stats</h1><p class="r">could not load the data</p>`; return; }
    const ids = Object.keys(rules), per = ids.map(id => [rules[id].name, board.games[id].plays]), mx = Math.max(1, ...per.map(p => p[1])), days = (hist && hist.days) || {};
    root.innerHTML = `<div class="tip" hidden></div><h1>guestbook stats</h1><p class="d small">Built from the signed scores in this repository. Nothing about visitors is tracked.</p>
<div class="kpis"><div class="kpi"><b>${board.plays}</b><span>signatures</span></div><div class="kpi"><b>${board.players.length}</b><span>players</span></div><div class="kpi"><b>${per.filter(p => p[1] > 0).length}/${ids.length}</b><span>games played</span></div><div class="kpi"><b>${board.players.length ? (board.plays / board.players.length).toFixed(1) : "0"}</b><span>signatures / player</span></div></div>
<h2>signatures per day</h2><div class="seg" role="group" aria-label="range"><button class="btn" data-r="7">7d</button><button class="btn" data-r="30" aria-pressed="true">30d</button><button class="btn" data-r="999">all</button></div><div class="chart" data-days></div>
<h2>signatures per game</h2><div class="chart">${per.map(([n, c]) => `<div class="frow" data-tip="${esc(n)}: ${c} signature${c === 1 ? "" : "s"}"><span class="fl">${esc(n)}</span><span class="fb"><i style="width:0" data-w="${(100 * c / mx).toFixed(1)}"></i></span><span class="fc">${c}</span></div>`).join("")}</div>
<h2>you</h2><div class="you" data-you></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => root.querySelectorAll("[data-w]").forEach(i => { i.style.width = i.dataset.w + "%"; })));
    const box = root.querySelector("[data-days]"), draw = n => { const d = dayList(days, n); box.innerHTML = d.length ? barChart(d) : `<p class="d">No signatures yet.</p>`; };
    draw(30); wireTips(root, root.querySelector(".tip"));
    root.querySelectorAll("[data-r]").forEach(b => { b.onclick = () => { root.querySelectorAll("[data-r]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(+b.dataset.r); }; });
    const m = me(), mine = m.handle ? ids.map(id => { const e = board.games[id].top.find(t => t.handle.toLowerCase() === m.handle.toLowerCase()); return e ? `${esc(rules[id].name)}: <b class="y">${e.score}</b>` : null; }).filter(Boolean) : [];
    root.querySelector("[data-you]").innerHTML = m.handle ? `<p>${esc(m.handle)} / public name <b class="y">${esc(m.alias)}</b><br>${mine.length ? mine.join("<br>") : "no signed scores yet"}</p>` : `<p class="d">Type <b>login</b> in the terminal to get a public name.</p>`;
  }
  return { render, me };
})();
