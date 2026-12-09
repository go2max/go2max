// Five mini-games. Each: start(box, finish, seed) => stop(). finish(score) ends the round.
// All randomness comes from a seeded PRNG (seed 1..10000) so a seed always plays the same game.
const GAMES = {};
function mulberry32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let R = Math.random;
const rnd = n => Math.floor(R() * n);

function countdown(box, secs, onEnd) {
  const t = box.querySelector("[data-t]");
  let left = secs;
  const id = setInterval(() => { left--; if (t) t.textContent = left; if (left <= 0) { clearInterval(id); onEnd(); } }, 1000);
  return () => clearInterval(id);
}

GAMES.hack = {
  title: "Hack the Mainframe", blurb: "30 seconds. Type each command exactly. Score = characters typed correctly.",
  start(box, finish, seed) {
    R = mulberry32(seed);
    const cmds = ["sudo apt update", "git commit -m 'fix'", "ls -la ~/projects", "grep -rn TODO src/", "chmod +x deploy.sh", "ssh user@10.0.0.7", "docker compose up -d", "tail -f /var/log/syslog", "cat /etc/passwd | wc -l", "git rebase -i HEAD~3", "curl -s api.local/health", "tar -xzf backup.tar.gz", "ps aux | grep node", "kill -9 1337", "npm run build && npm test", "find . -name '*.log'", "df -h && free -m", "systemctl restart nginx", "export PATH=$PATH:~/bin", "python3 -m venv .venv"];
    for (let i = cmds.length - 1; i > 0; i--) { const j = rnd(i + 1); [cmds[i], cmds[j]] = [cmds[j], cmds[i]]; }   // seeded shuffle, no repeats within a round
    let score = 0, k = -1, target = "";
    box.innerHTML = `<div class="hud"><span>time <b data-t>30</b></span><span>chars <b data-s>0</b></span></div><div class="target" data-tg></div><input data-in autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="type the command">`;
    const input = box.querySelector("[data-in]"), tg = box.querySelector("[data-tg]");
    const esc = c => c === "<" ? "&lt;" : c === "&" ? "&amp;" : c;
    const draw = () => { const v = input.value; let h = ""; for (let i = 0; i < target.length; i++) h += `<span class="${i < v.length ? (v[i] === target[i] ? "ok" : "bad") : ""}">${esc(target[i])}</span>`; tg.innerHTML = h; };
    const next = () => { k = (k + 1) % cmds.length; target = cmds[k]; input.value = ""; draw(); };
    input.addEventListener("input", () => { if (input.value === target) { score += target.length; box.querySelector("[data-s]").textContent = score; next(); } else draw(); });
    next(); input.focus();
    return countdown(box, 30, () => finish(score));
  }
};

GAMES.snake = {
  title: "Snake", blurb: "Arrow keys / WASD, swipe, or the d-pad. Eat coins, don't hit walls or yourself. Score = coins.",
  start(box, finish, seed) {
    R = mulberry32(seed);
    const N = 20, C = 16;
    box.innerHTML = `<div class="hud"><span>coins <b data-s>0</b></span></div>
<canvas width="${N * C}" height="${N * C}" class="cv"></canvas>
<div class="ctl d small">controls: <button class="btn" data-ctl type="button" aria-pressed="false"></button></div>
<div class="dpad" aria-label="direction pad"><span></span><button class="btn" data-d="U" aria-label="up">&#9650;</button><span></span><button class="btn" data-d="L" aria-label="left">&#9664;</button><span></span><button class="btn" data-d="R" aria-label="right">&#9654;</button><span></span><button class="btn" data-d="D" aria-label="down">&#9660;</button><span></span></div>`;
    const cv = box.querySelector("canvas"), cx = cv.getContext("2d");
    let snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], dir = { x: 1, y: 0 }, q = dir, food = null, score = 0, fx = [], raf = 0, alive = true;
    const place = () => { do food = { x: rnd(N), y: rnd(N) }; while (snake.some(s => s.x === food.x && s.y === food.y)); };
    place();
    // Controls toggle: arrows/WASD/swipe always work; the on-screen d-pad can be shown or hidden.
    const pad = box.querySelector(".dpad"), ctl = box.querySelector("[data-ctl]");
    let usePad; try { const v = localStorage.getItem("snake_pad"); usePad = v === null ? matchMedia("(pointer:coarse)").matches : v === "1"; } catch (e) { usePad = false; }
    const showCtl = () => { pad.hidden = !usePad; ctl.textContent = usePad ? "d-pad (tap to switch to arrows)" : "arrows / swipe (tap to switch to d-pad)"; ctl.setAttribute("aria-pressed", usePad); };
    ctl.onclick = () => { usePad = !usePad; try { localStorage.setItem("snake_pad", usePad ? "1" : "0"); } catch (e) {} showCtl(); };
    showCtl();
    const set = d => { const m = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[d]; if (m && !(m[0] === -dir.x && m[1] === -dir.y)) q = { x: m[0], y: m[1] }; };
    const key = e => { const k = { ArrowLeft: "L", a: "L", ArrowRight: "R", d: "R", ArrowUp: "U", w: "U", ArrowDown: "D", s: "D" }[e.key]; if (k) { e.preventDefault(); set(k); } };
    document.addEventListener("keydown", key);
    box.querySelectorAll("[data-d]").forEach(b => { b.onclick = () => set(b.dataset.d); });
    let tx = 0, ty = 0;
    cv.addEventListener("touchstart", e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    cv.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) set(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "R" : "L") : (dy > 0 ? "D" : "U")); }, { passive: true });
    const splash = (x, y) => { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 2.5; fx.push({ x: x * C + C / 2, y: y * C + C / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: i % 2 ? "#d29922" : "#3fb950" }); } fx.push({ txt: "+1", x: x * C, y: y * C, vx: 0, vy: -0.7, life: 1 }); };
    const draw = () => {
      cx.fillStyle = "#010409"; cx.fillRect(0, 0, N * C, N * C);
      cx.fillStyle = "#d29922"; cx.beginPath(); cx.arc(food.x * C + C / 2, food.y * C + C / 2, C / 2 - 2, 0, 6.283); cx.fill();
      cx.fillStyle = "#3fb950"; snake.forEach((s, i) => { cx.globalAlpha = i ? 1 : 0.85; cx.fillRect(s.x * C + 1, s.y * C + 1, C - 2, C - 2); }); cx.globalAlpha = 1;
      fx = fx.filter(p => p.life > 0);
      fx.forEach(p => { p.x += p.vx; p.y += p.vy; p.life -= 0.045; cx.globalAlpha = Math.max(p.life, 0); if (p.txt) { cx.fillStyle = "#e6edf3"; cx.font = "bold 14px monospace"; cx.fillText(p.txt, p.x, p.y); } else { cx.fillStyle = p.c; cx.fillRect(p.x - 2, p.y - 2, 4, 4); } });
      cx.globalAlpha = 1;
      if (alive || fx.length) raf = requestAnimationFrame(draw);
    };
    draw();
    const id = setInterval(() => {
      dir = q; const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || snake.some(s => s.x === h.x && s.y === h.y)) { alive = false; stopLogic(); finish(score); return; }
      snake.unshift(h);
      if (h.x === food.x && h.y === food.y) { score++; box.querySelector("[data-s]").textContent = score; splash(h.x, h.y); place(); } else snake.pop();
    }, 110);
    function stopLogic() { clearInterval(id); document.removeEventListener("keydown", key); }
    return () => { alive = false; stopLogic(); cancelAnimationFrame(raf); };
  }
};

GAMES.hunt = {
  title: "Monster Hunt", blurb: "30 seconds. Whack monsters (click, or Q W E / A S D / Z X C). Goblin +1, Imp +2 (fast!), Gold +5 (rare). Never hit a Bomb (-3). Chain hits for a combo multiplier.",
  start(box, finish, seed) {
    R = mulberry32(seed);
    const TYPES = { goblin: { t: ">:(", pts: 1, life: 1100, cls: "bug" }, imp: { t: "o_O", pts: 2, life: 600, cls: "imp" }, gold: { t: "$$$", pts: 5, life: 500, cls: "gold" }, bomb: { t: "(*)", pts: -3, life: 1300, cls: "bomb" } };
    box.innerHTML = `<div class="hud"><span>time <b data-t>30</b></span><span>score <b data-s>0</b></span><span>combo <b data-c>x1</b></span></div><div class="grid" style="grid-template-columns:repeat(3,auto)">${Array.from({ length: 9 }, (_, i) => `<button class="cell" data-i="${i}" aria-label="cell ${i + 1}"></button>`).join("")}</div><div class="d" data-m>get ready…</div>`;
    const cells = [...box.querySelectorAll(".cell")], keys = "qweasdzxc", slot = Array(9).fill(null), msg = box.querySelector("[data-m]");
    let score = 0, streak = 0, elapsed = 0, spawnT = null, dead = false;
    const hud = () => { box.querySelector("[data-s]").textContent = score; box.querySelector("[data-c]").textContent = "x" + (1 + Math.floor(streak / 5)); };
    const clear = i => { if (slot[i]) { clearTimeout(slot[i].tm); slot[i] = null; } cells[i].className = "cell"; cells[i].textContent = ""; };
    const spawn = () => {
      if (dead) return;
      const free = [...Array(9).keys()].filter(i => !slot[i]);
      if (free.length) {
        const i = free[rnd(free.length)], r = R(), type = r < 0.55 ? "goblin" : r < 0.75 ? "imp" : r < 0.9 ? "bomb" : "gold", ty = TYPES[type];
        cells[i].className = "cell " + ty.cls; cells[i].textContent = ty.t;
        slot[i] = { type, tm: setTimeout(() => { if (type === "goblin" || type === "imp") { streak = 0; hud(); } clear(i); }, Math.max(350, ty.life - elapsed * 12)) };
      }
      spawnT = setTimeout(spawn, Math.max(260, 750 - elapsed * 15));
    };
    const hit = i => {
      const m = slot[i];
      if (!m) { streak = 0; msg.textContent = "miss! combo reset"; hud(); return; }
      const ty = TYPES[m.type];
      if (ty.pts < 0) { score = Math.max(0, score + ty.pts); streak = 0; msg.textContent = "BOOM! -3"; }
      else { score += ty.pts * (1 + Math.floor(streak / 5)); streak++; msg.textContent = m.type === "gold" ? "GOLD! +5" : "hit!"; }
      clear(i); hud();
    };
    cells.forEach((c, i) => { c.onpointerdown = e => { e.preventDefault(); hit(i); }; });
    const key = e => { const i = keys.indexOf(e.key.toLowerCase()); if (i >= 0 && !e.ctrlKey && !e.metaKey) hit(i); };
    document.addEventListener("keydown", key);
    spawn();
    const tick = setInterval(() => { elapsed++; }, 1000);
    const stopT = countdown(box, 30, () => { stop(); finish(score); });
    function stop() { dead = true; clearTimeout(spawnT); clearInterval(tick); stopT(); slot.forEach((_, i) => clear(i)); document.removeEventListener("keydown", key); }
    return stop;
  }
};

GAMES.binary = {
  title: "Binary Dash", blurb: "New to binary? Each switch is worth double the one on its right (8 4 2 1). Turn ON switches that add up to the target number. Starts with 4 switches, grows to 8. 30 seconds.",
  start(box, finish, seed) {
    R = mulberry32(seed);
    let score = 0, bits = 4, n = 0, on = [], busy = false;
    box.innerHTML = `<div class="hud"><span>time <b data-t>30</b></span><span>solved <b data-s>0</b></span></div>
<div class="target" data-tg></div><div class="bitrow" data-bits></div>
<div data-sum class="d"></div>
<div class="d small" data-hint>Example: 5 = 4 + 1, so switch on the <b>4</b> and the <b>1</b> (0101).</div>`;
    const tg = box.querySelector("[data-tg]"), row = box.querySelector("[data-bits]"), sum = box.querySelector("[data-sum]"), hint = box.querySelector("[data-hint]");
    const total = () => on.reduce((a, b, i) => a + (b ? 1 << (bits - 1 - i) : 0), 0);
    const render = () => {
      row.innerHTML = on.map((b, i) => `<button class="bit${b ? " on" : ""}" data-i="${i}" aria-pressed="${b}"><span class="bv">${b ? 1 : 0}</span><span class="bw">${1 << (bits - 1 - i)}</span></button>`).join("");
      sum.innerHTML = `your switches add up to <b class="${total() === n ? "g" : "y"}">${total()}</b>`;
    };
    const next = () => { bits = Math.min(8, 4 + Math.floor(score / 4)); n = 1 + rnd((1 << bits) - 1); on = Array(bits).fill(false); busy = false; tg.innerHTML = `make <b class="g">${n}</b>`; if (score >= 2) hint.textContent = score >= 4 ? "more switches unlock as you solve" : "tip: start from the biggest value that fits"; render(); };
    const flip = i => { if (busy || i < 0 || i >= bits) return; on[i] = !on[i]; render(); if (total() === n) { busy = true; score++; box.querySelector("[data-s]").textContent = score; tg.innerHTML = `<span class="g">correct! ${n} = ${on.map(b => +b).join("")}</span>`; setTimeout(next, 450); } };
    row.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) flip(+b.dataset.i); });
    const key = e => { const i = "12345678".indexOf(e.key); if (i >= 0) flip(i); };
    document.addEventListener("keydown", key);
    next();
    const stopT = countdown(box, 30, () => { document.removeEventListener("keydown", key); finish(score); });
    return () => { stopT(); document.removeEventListener("keydown", key); };
  }
};

GAMES.sequence = {
  title: "Sequence", blurb: "Watch the pattern, then repeat it (click the pads or press 1-4). Each round adds one. Score = longest sequence cleared.",
  start(box, finish, seed) {
    R = mulberry32(seed);
    const full = Array.from({ length: 45 }, () => rnd(4));
    box.innerHTML = `<div class="hud"><span>level <b data-s>0</b></span><span data-m class="d">watch…</span></div><div class="grid" style="grid-template-columns:repeat(2,auto)">${[0, 1, 2, 3].map(i => `<button class="pad pad${i}" data-i="${i}">${i + 1}</button>`).join("")}</div>`;
    const pads = [...box.querySelectorAll(".pad")], msg = box.querySelector("[data-m]");
    let len = 0, pos = 0, accept = false, dead = false, timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const flash = i => { pads[i].classList.add("lit"); later(() => pads[i].classList.remove("lit"), 280); };
    const round = () => {
      len++; pos = 0; accept = false; msg.textContent = "watch…";
      for (let k = 0; k < len; k++) later(() => flash(full[k]), 600 + k * 520);
      later(() => { accept = true; msg.textContent = "your turn"; }, 600 + len * 520);
    };
    const press = i => {
      if (!accept || dead) return; flash(i);
      if (i !== full[pos]) { dead = true; stop(); finish(len - 1); return; }
      if (++pos === len) { box.querySelector("[data-s]").textContent = len; accept = false; if (len >= full.length) { dead = true; stop(); finish(len); return; } later(round, 700); }
    };
    pads.forEach((p, i) => { p.onpointerdown = e => { e.preventDefault(); press(i); }; });
    const key = e => { const i = "1234".indexOf(e.key); if (i >= 0) press(i); };
    document.addEventListener("keydown", key);
    function stop() { timers.forEach(clearTimeout); document.removeEventListener("keydown", key); }
    round();
    return stop;
  }
};
