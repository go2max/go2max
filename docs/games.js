// Five mini-games. Each: (box, finish) => stop(). finish(score) ends the round.
const GAMES = {};
const rnd = n => Math.floor(Math.random() * n);

function countdown(box, secs, onEnd) {
  const t = box.querySelector("[data-t]");
  let left = secs;
  const id = setInterval(() => { left--; if (t) t.textContent = left; if (left <= 0) { clearInterval(id); onEnd(); } }, 1000);
  return () => clearInterval(id);
}

GAMES.hack = {
  title: "Hack the Mainframe", blurb: "30 seconds. Type each command exactly. Score = characters typed correctly.",
  start(box, finish) {
    const cmds = ["sudo apt update","git commit -m 'fix'","ls -la ~/projects","grep -rn TODO src/","chmod +x deploy.sh","ssh user@10.0.0.7","docker compose up -d","tail -f /var/log/syslog","cat /etc/passwd | wc -l","git rebase -i HEAD~3","curl -s api.local/health","tar -xzf backup.tar.gz","ps aux | grep node","kill -9 1337","npm run build && npm test","find . -name '*.log'","df -h && free -m","systemctl restart nginx","export PATH=$PATH:~/bin","python3 -m venv .venv"];
    let score = 0, target = "";
    box.innerHTML = `<div class="hud"><span>time <b data-t>30</b></span><span>chars <b data-s>0</b></span></div><div class="target" data-tg></div><input data-in autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="type the command">`;
    const input = box.querySelector("[data-in]"), tg = box.querySelector("[data-tg]");
    const next = () => { target = cmds[rnd(cmds.length)]; input.value = ""; draw(); };
    const draw = () => { const v = input.value; let h = ""; for (let i = 0; i < target.length; i++) h += `<span class="${i < v.length ? (v[i] === target[i] ? "ok" : "bad") : ""}">${target[i].replace("<", "&lt;")}</span>`; tg.innerHTML = h; };
    input.addEventListener("input", () => { if (input.value === target) { score += target.length; box.querySelector("[data-s]").textContent = score; next(); } else draw(); });
    next(); input.focus();
    const stopT = countdown(box, 30, () => finish(score));
    return () => stopT();
  }
};

GAMES.snake = {
  title: "Snake", blurb: "Arrow keys / WASD (or the buttons). Eat food, don't hit walls or yourself. Score = food eaten.",
  start(box, finish) {
    const N = 20, C = 16;
    box.innerHTML = `<div class="hud"><span>food <b data-s>0</b></span></div><canvas width="${N * C}" height="${N * C}"></canvas><div><button class="btn" data-d="L">&lt;</button> <button class="btn" data-d="U">^</button> <button class="btn" data-d="D">v</button> <button class="btn" data-d="R">&gt;</button></div>`;
    const cv = box.querySelector("canvas"), cx = cv.getContext("2d");
    let snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], dir = { x: 1, y: 0 }, q = dir, food = null, score = 0;
    const place = () => { do food = { x: rnd(N), y: rnd(N) }; while (snake.some(s => s.x === food.x && s.y === food.y)); };
    place();
    const set = d => { const m = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[d]; if (m && !(m[0] === -dir.x && m[1] === -dir.y && (m[0] || m[1]))) q = { x: m[0], y: m[1] }; };
    const key = e => { const k = { ArrowLeft: "L", a: "L", ArrowRight: "R", d: "R", ArrowUp: "U", w: "U", ArrowDown: "D", s: "D" }[e.key]; if (k) { e.preventDefault(); set(k); } };
    document.addEventListener("keydown", key);
    box.querySelectorAll("[data-d]").forEach(b => b.onclick = () => set(b.dataset.d));
    const draw = () => { cx.fillStyle = "#010409"; cx.fillRect(0, 0, N * C, N * C); cx.fillStyle = "#d29922"; cx.fillRect(food.x * C + 2, food.y * C + 2, C - 4, C - 4); cx.fillStyle = "#3fb950"; snake.forEach(s => cx.fillRect(s.x * C + 1, s.y * C + 1, C - 2, C - 2)); };
    const id = setInterval(() => {
      dir = q; const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || snake.some(s => s.x === h.x && s.y === h.y)) { stop(); finish(score); return; }
      snake.unshift(h);
      if (h.x === food.x && h.y === food.y) { score++; box.querySelector("[data-s]").textContent = score; place(); } else snake.pop();
      draw();
    }, 110);
    function stop() { clearInterval(id); document.removeEventListener("keydown", key); }
    draw();
    return stop;
  }
};

GAMES.hunt = {
  title: "Monster Hunt", blurb: "30 seconds. Monsters pop out of the 3x3 grid. Click them (or press Q W E / A S D / Z X C). Score = kills.",
  start(box, finish) {
    box.innerHTML = `<div class="hud"><span>time <b data-t>30</b></span><span>kills <b data-s>0</b></span></div><div class="grid" style="grid-template-columns:repeat(3,auto)">${Array.from({ length: 9 }, (_, i) => `<button class="cell" data-i="${i}" aria-label="cell ${i + 1}"></button>`).join("")}</div>`;
    const cells = [...box.querySelectorAll(".cell")], keys = "qweasdzxc";
    let on = -1, score = 0, timer = null;
    const show = () => { cells.forEach(c => { c.classList.remove("bug"); c.textContent = ""; }); on = rnd(9); cells[on].classList.add("bug"); cells[on].textContent = "[X]"; timer = setTimeout(show, 650 + rnd(300)); };
    const hit = i => { if (i === on) { score++; box.querySelector("[data-s]").textContent = score; clearTimeout(timer); show(); } };
    cells.forEach((c, i) => c.onclick = () => hit(i));
    const key = e => { const i = keys.indexOf(e.key.toLowerCase()); if (i >= 0) hit(i); };
    document.addEventListener("keydown", key);
    show();
    const stopT = countdown(box, 30, () => { stop(); finish(score); });
    function stop() { clearTimeout(timer); stopT(); document.removeEventListener("keydown", key); }
    return stop;
  }
};

GAMES.binary = {
  title: "Binary Dash", blurb: "30 seconds. Convert the decimal number to binary and press Enter. Numbers get bigger as you go. Score = solved.",
  start(box, finish) {
    let score = 0, n = 0;
    box.innerHTML = `<div class="hud"><span>time <b data-t>30</b></span><span>solved <b data-s>0</b></span></div><div class="target" data-tg></div><input data-in autocomplete="off" inputmode="numeric" aria-label="binary answer"><div class="d">hint: 128 64 32 16 8 4 2 1</div>`;
    const input = box.querySelector("[data-in]"), tg = box.querySelector("[data-tg]");
    const next = () => { const hi = Math.min(255, 7 + score * 8); n = 1 + rnd(hi); tg.textContent = `${n}  ->  ?`; input.value = ""; };
    input.addEventListener("keydown", e => { if (e.key === "Enter") { if (input.value.trim() === n.toString(2)) { score++; box.querySelector("[data-s]").textContent = score; next(); } else { input.value = ""; tg.innerHTML = `<span class="bad">${n} -> ?</span>`; } } });
    next(); input.focus();
    const stopT = countdown(box, 30, () => finish(score));
    return () => stopT();
  }
};

GAMES.sequence = {
  title: "Sequence", blurb: "Watch the pattern, then repeat it (click the pads or press 1-4). Each round adds one. Score = longest sequence cleared.",
  start(box, finish) {
    box.innerHTML = `<div class="hud"><span>level <b data-s>0</b></span><span data-m class="d">watch…</span></div><div class="grid" style="grid-template-columns:repeat(2,auto)">${[0, 1, 2, 3].map(i => `<button class="pad pad${i}" data-i="${i}">${i + 1}</button>`).join("")}</div>`;
    const pads = [...box.querySelectorAll(".pad")], msg = box.querySelector("[data-m]");
    let seq = [], pos = 0, accept = false, dead = false, timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const flash = i => { pads[i].classList.add("lit"); later(() => pads[i].classList.remove("lit"), 280); };
    const round = () => {
      seq.push(rnd(4)); pos = 0; accept = false; msg.textContent = "watch…";
      seq.forEach((v, k) => later(() => flash(v), 600 + k * 520));
      later(() => { accept = true; msg.textContent = "your turn"; }, 600 + seq.length * 520);
    };
    const press = i => {
      if (!accept || dead) return; flash(i);
      if (i !== seq[pos]) { dead = true; stop(); finish(seq.length - 1); return; }
      if (++pos === seq.length) { box.querySelector("[data-s]").textContent = seq.length; accept = false; later(round, 700); }
    };
    pads.forEach((p, i) => p.onclick = () => press(i));
    const key = e => { const i = "1234".indexOf(e.key); if (i >= 0) press(i); };
    document.addEventListener("keydown", key);
    function stop() { timers.forEach(clearTimeout); document.removeEventListener("keydown", key); }
    round();
    return stop;
  }
};
