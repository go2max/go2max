const REPO = "go2max/go2max";
const TABS = ["terminal", "hack", "snake", "hunt", "binary", "sequence", "stats"];
let rules = {}, board = null, stopGame = null, cur = null;
const $ = s => document.querySelector(s);

// Every round gets a seed 1..10000 that this browser has not played before for that game.
function pickSeed(id) {
  const key = "seen_" + id; let seen = [];
  try { seen = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { seen = []; }
  if (seen.length >= 10000) seen = [];
  const used = new Set(seen); let seed;
  do seed = 1 + Math.floor(Math.random() * 10000); while (used.has(seed));
  seen.push(seed);
  try { localStorage.setItem(key, JSON.stringify(seen)); } catch (e) {}
  return seed;
}

function renderTabs() {
  $("#tabs").innerHTML = TABS.map(t => `<button role="tab" data-t="${t}" aria-selected="false">${t}</button>`).join("");
  $("#tabs").onclick = e => { const t = e.target.dataset && e.target.dataset.t; if (t) location.hash = t; };
}

const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
function renderBoard(id) {
  const top = board && board.games[id] ? board.games[id].top : [];
  $("#board").innerHTML = top.length
    ? `<table><tr><th>#</th><th>handle</th><th>${rules[id].unit}</th><th>date</th></tr>${top.map((e, i) => `<tr><td>${i + 1}</td><td><a href="https://github.com/${encodeURIComponent(e.handle)}">@${esc(e.handle)}</a></td><td class="y">${esc(e.score)}</td><td class="d">${esc(e.date)}</td></tr>`).join("")}</table>`
    : `<p class="d">No signatures yet. Be the first.</p>`;
}

function openGame(id) {
  const g = GAMES[id];
  $("#gtitle").textContent = g.title; $("#gblurb").textContent = g.blurb;
  $("#gbox").innerHTML = ""; $("#gseed").textContent = ""; $("#gend").hidden = true; $("#gstart").hidden = false; $("#gstart").textContent = "[ start ]";
  renderBoard(id);
  $("#gstart").onclick = () => {
    if (stopGame) stopGame();
    $("#gend").hidden = true; $("#gstart").hidden = true;
    const seed = pickSeed(id);
    $("#gseed").textContent = "seed #" + seed + " (new each round)";
    stopGame = g.start($("#gbox"), score => {
      stopGame = null; $("#gstart").hidden = false; $("#gstart").textContent = "[ play again ]";
      const end = $("#gend"); end.hidden = false;
      if (score < 1) { end.innerHTML = `<b class="y">score: 0.</b> Try again!`; return; }
      const title = encodeURIComponent(`sign|${id}|${score}|${seed}`);
      const body = encodeURIComponent(`Signing the guestbook.\n\nGame: ${g.title}\nScore: ${score}\nSeed: ${seed}\n\nLeave the title as-is. The score is recorded under your GitHub handle (public).`);
      end.innerHTML = `<b class="g">score: ${score} ${(rules[id] || {}).unit || ""}</b><br>Sign the book to put @your-handle on the leaderboard (opens a GitHub issue; a bot records it in about a minute and closes it).<br><br><a class="btn" target="_blank" rel="noopener" href="https://github.com/${REPO}/issues/new?title=${title}&body=${body}">[ sign the book ]</a>`;
    }, seed);
  };
}

// Anonymous visit counter (own Neon Function). Sends a random browser id and the section. Skipped when Do Not Track is on.
window.VISITS_URL = "https://br-tiny-smoke-bey9hm2s-visits.compute.c-9.us-east-2.aws.neon.tech";
function ping(section) {
  try {
    if (navigator.doNotTrack === "1" || !window.VISITS_URL) return;
    const seen = JSON.parse(sessionStorage.getItem("pinged") || "[]"); if (seen.includes(section)) return;
    let id = localStorage.getItem("vid");
    if (!id) { id = Array.from(crypto.getRandomValues(new Uint8Array(12))).map(b => b.toString(36).padStart(2, "0")).join("").slice(0, 24); localStorage.setItem("vid", id); }
    seen.push(section); sessionStorage.setItem("pinged", JSON.stringify(seen));
    fetch(window.VISITS_URL + "/hit", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ id, section }), keepalive: true }).catch(() => {});
  } catch (e) {}
}

function route() {
  const t = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "terminal";
  if (stopGame) { stopGame(); stopGame = null; }
  cur = t; ping(t);
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.t === t));
  $("#pane-terminal").hidden = t !== "terminal"; $("#pane-stats").hidden = t !== "stats"; $("#pane-game").hidden = t === "terminal" || t === "stats";
  if (t === "terminal") typeof Term !== "undefined" && Term.focus(); else if (t === "stats") Stats.render($("#stats-root")); else openGame(t);
}

async function load() {
  try {
    rules = await (await fetch("data/games.json", { cache: "no-cache" })).json();
    board = await (await fetch("data/leaderboard.json", { cache: "no-cache" })).json();
    $("#totals").textContent = `${board.plays} signature${board.plays === 1 ? "" : "s"} · ${board.players.length} player${board.players.length === 1 ? "" : "s"}`;
  } catch (e) { $("#totals").textContent = "guestbook offline"; }
  window.Board = { get: () => board, rules: () => rules };
  if (cur && cur !== "terminal") renderBoard(cur);
}

renderTabs(); window.addEventListener("hashchange", route);
load().then(route);
route();
