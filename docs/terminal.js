// A small simulated Linux terminal for learning. Everything is virtual: nothing touches your machine.
const Term = (() => {
  const FILES = {
    "about.txt": "Max Uland. Founder, Maxxed Technical Systems.\nI build and lead complex software: games, SaaS, AI agents, fintech.\nType 'learn' to start the lessons, 'projects' to see my work, 'play' for games.\n",
    "projects": {
      "kheldra.md": "Kheldra: an original persistent browser MMORPG, playable in pre-alpha.\nhttps://kheldra.com\n",
      "baylineup.md": "BayLineUp: SaaS where local businesses run operations and connect.\nhttps://baylineup.com\n",
      "maxxed-ai.md": "Maxxed AI: prompt -> scope -> assign -> code -> review -> PR -> merge (human approves the merge).\nSee the README for what is working and what is planned.\n",
      "open-faldon.md": "Open Faldon: https://open-faldon.org\n"
    },
    "sandbox": {
      "hello.txt": "hello, world\nthis is your sandbox\nbreak things here, it resets on reload\n",
      "notes.log": "INFO boot ok\nWARN disk 81%\nERROR db timeout\nINFO retry 1\nERROR db timeout\nINFO retry 2\nINFO connected\nWARN slow query\n",
      "fruit.txt": "banana\napple\ncherry\napple\nbanana\napple\n",
      ".secret": "you found a hidden file. ls -a shows dotfiles.\n"
    }
  };
  const LESSONS = [
    ["Where am I? (pwd, ls, cd)", "The shell always has a current directory. Three commands get you around:\n  pwd         print where you are\n  ls          list what is here (ls -l = details, ls -a = include hidden)\n  cd <dir>    move (cd .. = up, cd ~ = home)\n\nTry:  cd sandbox   then   ls -a   then   cat .secret"],
    ["Reading files (cat, head, tail, wc)", "  cat <file>        print a file\n  head -n 3 <file>  first 3 lines\n  tail -n 3 <file>  last 3 lines\n  wc -l <file>      count lines\n\nTry:  cat sandbox/notes.log   then   tail -n 2 sandbox/notes.log"],
    ["Searching (grep, find)", "grep finds lines that match a pattern. It is the tool you will use most.\n  grep ERROR sandbox/notes.log\n  grep -i warn sandbox/notes.log     (-i ignore case)\n  grep -n ERROR sandbox/notes.log    (-n line numbers)\n  grep -c ERROR sandbox/notes.log    (-c just count)\n  find . -name '*.md'                (search by file name)\n\nTry:  find . -name '*.md'"],
    ["Pipes: small tools, big results", "A pipe (|) sends one command's output into the next. Small tools that do one thing, chained together, is the Unix idea.\n  cat sandbox/notes.log | grep ERROR | wc -l\n  cat sandbox/fruit.txt | sort | uniq\n  cat sandbox/fruit.txt | sort | uniq -c\n\nChallenge: how many times does 'apple' appear? (hint: grep -c, or sort | uniq -c)"],
    ["Making and changing files", "  mkdir <dir>             make a directory\n  touch <file>            create an empty file\n  echo hi > file          write text (>> appends)\n  rm <file>               delete (there is no trash can in a real shell, be careful)\n\nTry, one per line:\n  mkdir sandbox/lab\n  echo hi > sandbox/lab/a.txt\n  cat sandbox/lab/a.txt"],
    ["Git in five commands", "Git records snapshots of your project so you can undo, compare and collaborate.\n  git init                 start tracking a folder\n  git status               what changed?\n  git add .                stage everything\n  git commit -m 'msg'      save a snapshot (write messages for future you)\n  git log --oneline        history\nHabits that save you: commit small, commit often, never commit secrets, work on branches (git switch -c my-feature), open a pull request to merge.\n(These run on your real machine; this sandbox does not run git.)"],
    ["Read the error", "Most beginners skip the error message. Do not. The answer is usually in it.\n  1. Read the last line first, then the line number it points to.\n  2. Reproduce it with the smallest possible input.\n  3. Change one thing at a time.\n  4. Search the exact message in quotes.\n  5. Explain the bug out loud to someone (or something). Half of bugs die here.\nTry:  cat nothere.txt   and notice how clear the error is."],
    ["Thinking in systems", "How to design something bigger than one file:\n  - Write down what must be true no matter what (the invariants). Example: an item ID never changes; a transfer never loses money.\n  - Decide who owns each piece of state. One owner per fact.\n  - Draw boxes and arrows before writing code.\n  - Make the boring parts boring: logs, backups, deploys, rollbacks.\n  - Build the smallest slice that works end to end, then widen it.\nThis applies to a game server, a SaaS, or a payments flow."],
    ["Working with AI agents", "AI agents write code fast. Your job becomes direction and review.\n  - Give the goal, constraints and what 'done' means. Vague in, vague out.\n  - Small tasks beat big ones. Review every diff.\n  - Tests are your safety net. Ask for them, and run them yourself.\n  - Never paste secrets into prompts. Keep a human on the merge button.\n  - The agent can be wrong with total confidence. Verify claims."],
    ["Prototype vs production", "A prototype answers: can this work? Production answers: what happens when it breaks at 3 a.m.?\n  Before real users touch it:\n  - validate input at the edge; never trust what arrives\n  - handle the error paths, not only the happy one\n  - logs you can search, with enough context to replay a failure\n  - backups you have restored at least once\n  - config and secrets outside the code\n  - a way to roll back a bad deploy\n  - limits: request rate, payload size, run time\nThe day a prototype gets real users it becomes production. Budget for that day early."],
    ["Databases: why the schema matters", "Code is cheap to rewrite. Data is not.\n  - Pick one source of truth for every fact.\n  - Use stable IDs. Never reuse them, never derive them from something that can change (an email is a bad primary key).\n  - Let the database enforce rules: NOT NULL, UNIQUE, foreign keys. Bad data that cannot enter cannot spread.\n  - Add indexes for queries you actually run, and check with EXPLAIN.\n  - Keep migrations as files in git. Test them on a copy first.\n  - Never hand-edit production without a backup and a second look."],
    ["APIs and third-party integrations", "Assume the other side is slow, wrong and sometimes down.\n  - Always set timeouts.\n  - Retry with backoff and a cap, and only retry things that are safe to repeat.\n  - Use idempotency keys so a retry cannot charge or send twice.\n  - Verify webhook signatures. Anyone can post to your URL.\n  - Wrap each vendor in one module so replacing it is a one-file change.\n  - Log raw responses while you build; redact secrets before you ship.\n  - Read the rate limits before you hit them."],
    ["Debugging complex systems", "  1. Make it reproducible. If you cannot trigger it, you cannot prove you fixed it.\n  2. Follow one record end to end instead of reading all the code.\n  3. Check what changed recently first (git log, deploys, config).\n  4. Bisect: cut the pipeline in half and see which half is wrong. git bisect does this for commits.\n  5. Log at the boundaries between components, not inside every function.\n  6. Write the failing test, then the fix.\n  7. After the fix, ask why nothing caught it, and add that check."],
    ["Multiplayer servers: who is in charge", "The server is the authority. Clients send intentions (I want to move, I attack); the server decides what happened. Never trust the client.\n  - Run the world on a fixed tick so behavior does not depend on frame rate.\n  - Send each player only what is near them. Sending everything to everyone does not scale.\n  - Give every entity a stable ID so saves, logs and bug reports can point at it.\n  - Persist on important events and on a timer, not every tick.\n  - Decide what is lost if the process dies right now, then make that acceptable.\n  - Test with many fake clients early. Load problems hide until then."],
    ["Technical debt", "Debt is a loan. It is fine if you know the interest rate.\n  - Write it down: a TODO with the reason and what it costs.\n  - Pay it where you are already working, not in a giant rewrite.\n  - Deleting code is a feature.\n  - Find the parts that slow every change down. Fix those first.\n  - Shortcuts around data, security and money are expensive loans. Shortcuts around styling are cheap ones."],
    ["Coordinating developers and reviewing work", "  - Write the task as: outcome, constraints, what done looks like.\n  - Keep changes small enough to review in one sitting.\n  - Review for correctness first, then clarity, then style (automate style).\n  - Ask how it fails: empty input, huge input, two users at once, the network dropping.\n  - One owner per module, so there is always someone who decides.\n  - Write decisions down in a few lines so they are not argued again.\n  - Unblock people quickly. Waiting is the most expensive thing on a team."],
    ["Email systems that do not burn your reputation", "Sending email is easy. Staying deliverable is the work.\n  - Dedupe before you send.\n  - Suppression is permanent: unsubscribes and complaints never get mailed again.\n  - Remove hard-bounced addresses immediately.\n  - Cap how much you send and ramp up slowly.\n  - Record where each address came from and when it was validated.\n  - Make unsubscribing one click.\n  - Log why every contact was sent or skipped, so you can explain any decision later."]
  ];
  const QUIZ = [
    ["Which command prints your current directory?", ["pwd"]],
    ["Which flag makes ls show hidden files?", ["-a", "ls -a"]],
    ["Which command counts lines in a file called log.txt? (give the full command)", ["wc -l log.txt", "wc -l < log.txt"]],
    ["What symbol sends one command's output into another?", ["|", "pipe"]],
    ["Which git command saves a snapshot of staged changes? (two words)", ["git commit", "commit"]]
  ];
  const root = JSON.parse(JSON.stringify(FILES));
  let cwd = [], history = [], hi = 0, quiz = null, login = null, el, out, input, promptEl, ready = false;

  const ls_ = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: k => { try { localStorage.removeItem(k); } catch (e) {} } };
  const user = () => ls_.get("handle") || "guest";
  const sig = h => `username = ${h}. Public = ${Names.alias(h)}`;
  const isDir = n => n && typeof n === "object";
  function walk(parts) { let n = root; for (const p of parts) { if (!isDir(n) || !(p in n)) return undefined; n = n[p]; } return n; }
  function resolve(path) {
    let parts = path.startsWith("/") || path.startsWith("~") ? [] : cwd.slice();
    for (const seg of path.replace(/^~\/?/, "").split("/")) { if (!seg || seg === ".") continue; if (seg === "..") parts.pop(); else parts.push(seg); }
    return parts;
  }
  const dirStr = () => "~" + (cwd.length ? "/" + cwd.join("/") : "");
  function glob(pat) { return new RegExp("^" + pat.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$"); }

  function tokenize(s) { const m = s.match(/"[^"]*"|'[^']*'|\S+/g) || []; return m.map(t => /^["'].*["']$/.test(t) ? t.slice(1, -1) : t); }
  function lines(t) { return t.replace(/\n$/, "").split("\n"); }
  function getText(args, stdin, name) {
    if (args.length) { const n = walk(resolve(args[0])); if (n === undefined) throw `${name}: ${args[0]}: No such file or directory`; if (isDir(n)) throw `${name}: ${args[0]}: Is a directory`; return n; }
    if (stdin !== null) return stdin;
    throw `${name}: missing file operand`;
  }
  function flags(args) { const f = {}, rest = []; for (const a of args) { if (/^-[a-zA-Z]+$/.test(a)) for (const c of a.slice(1)) f[c] = true; else rest.push(a); } return { f, rest }; }
  function numFlag(args) { const i = args.indexOf("-n"); if (i >= 0) { const v = args[i + 1]; args.splice(i, 2); return parseInt(v, 10) || 10; } return 10; }

  const CMDS = {
    help: () => "commands:\n  login       get your public name  logout     sign out\n  learn [n]   lessons (start here)    quiz       test yourself\n  projects    see my work             play [game] open a game tab\n  scores      leaderboard             neofetch   about me\n  ls cd pwd cat head tail grep find wc sort uniq echo mkdir touch rm man history clear\ntip: Tab completes, Up/Down browse history, pipes work (cat a | grep b).",
    pwd: () => dirStr().replace("~", "/home/guest"),
    whoami: () => (ls_.get("handle") ? sig(ls_.get("handle")) : "guest (type login to get a public name)"),
    date: () => new Date().toString(),
    clear: () => { out.innerHTML = ""; return ""; },
    history: () => history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join("\n"),
    ls(args) {
      const { f, rest } = flags(args), p = rest[0] || ".", n = walk(resolve(p));
      if (n === undefined) throw `ls: cannot access '${p}': No such file or directory`;
      if (!isDir(n)) return p;
      let names = Object.keys(n).sort(); if (!f.a) names = names.filter(x => !x.startsWith("."));
      if (f.a) names = [".", "..", ...names];
      const dir = x => x === "." || x === ".." || isDir(n[x]);
      return f.l ? names.map(x => `${dir(x) ? "drwxr-xr-x" : "-rw-r--r--"} guest ${String(dir(x) ? 4096 : n[x].length).padStart(5)} ${x}${dir(x) ? "/" : ""}`).join("\n") : names.map(x => x + (dir(x) ? "/" : "")).join("  ");
    },
    cd(args) { const p = args[0] || "~", parts = resolve(p), n = walk(parts); if (n === undefined) throw `cd: ${p}: No such file or directory`; if (!isDir(n)) throw `cd: ${p}: Not a directory`; cwd = parts; return ""; },
    cat(args, stdin) { if (!args.length) return getText([], stdin, "cat"); return args.map(a => getText([a], null, "cat")).join(""); },
    head(args, stdin) { const k = numFlag(args); return lines(getText(args, stdin, "head")).slice(0, k).join("\n"); },
    tail(args, stdin) { const k = numFlag(args); return lines(getText(args, stdin, "tail")).slice(-k).join("\n"); },
    wc(args, stdin) { const { f, rest } = flags(args), t = getText(rest, stdin, "wc"), L = t === "" ? 0 : lines(t).length, W = t.split(/\s+/).filter(Boolean).length; return f.l ? String(L) : f.w ? String(W) : f.c ? String(t.length) : `${L} ${W} ${t.length}`; },
    sort(args, stdin) { const { f, rest } = flags(args), r = lines(getText(rest, stdin, "sort")).sort(); return (f.r ? r.reverse() : r).join("\n"); },
    uniq(args, stdin) { const { f, rest } = flags(args), r = lines(getText(rest, stdin, "uniq")), o = []; r.forEach(l => { if (o.length && o[o.length - 1][0] === l) o[o.length - 1][1]++; else o.push([l, 1]); }); return o.map(([l, c]) => f.c ? `${String(c).padStart(4)} ${l}` : l).join("\n"); },
    grep(args, stdin) {
      const { f, rest } = flags(args); if (!rest.length) throw "usage: grep [-icnv] pattern [file]";
      let re; try { re = new RegExp(rest[0], f.i ? "i" : ""); } catch (e) { throw "grep: invalid pattern"; }
      const ls = lines(getText(rest.slice(1), stdin, "grep")), hits = [];
      ls.forEach((l, i) => { if (re.test(l) !== !!f.v) hits.push(f.n ? `${i + 1}:${l}` : l); });
      return f.c ? String(hits.length) : hits.join("\n");
    },
    find(args) {
      const i = args.indexOf("-name"), pat = i >= 0 ? glob(args[i + 1] || "*") : /.*/, start = args[0] && args[0] !== "-name" ? args[0] : ".", base = walk(resolve(start)), res = [];
      if (base === undefined) throw `find: '${start}': No such file or directory`;
      (function rec(n, path) { if (isDir(n)) Object.keys(n).sort().forEach(k => { const p = path + "/" + k; if (pat.test(k)) res.push(p); rec(n[k], p); }); })(base, start.replace(/\/$/, ""));
      return res.join("\n");
    },
    echo: args => args.join(" "),
    mkdir(args) { args.forEach(a => { const p = resolve(a), name = p.pop(), par = walk(p); if (!isDir(par)) throw `mkdir: cannot create directory '${a}': No such file or directory`; if (name in par) throw `mkdir: cannot create directory '${a}': File exists`; par[name] = {}; }); return ""; },
    touch(args) { args.forEach(a => { const p = resolve(a), name = p.pop(), par = walk(p); if (!isDir(par)) throw `touch: cannot touch '${a}': No such file or directory`; if (!(name in par)) par[name] = ""; }); return ""; },
    rm(args) { const { f, rest } = flags(args); rest.forEach(a => { const p = resolve(a), name = p.pop(), par = walk(p); if (!isDir(par) || !(name in par)) throw `rm: cannot remove '${a}': No such file or directory`; if (isDir(par[name]) && !f.r) throw `rm: cannot remove '${a}': Is a directory (use -r)`; delete par[name]; }); return ""; },
    man(args) {
      const M = { ls: "ls [-a] [-l] [path]\n  list directory contents", cd: "cd [dir]\n  change directory. .. is up, ~ is home", cat: "cat [file...]\n  print files", grep: "grep [-i] [-n] [-c] [-v] pattern [file]\n  print lines matching pattern", find: "find [path] -name pattern\n  search for files by name", wc: "wc [-l|-w|-c] [file]\n  count lines, words, characters", sort: "sort [-r] [file]\n  sort lines", uniq: "uniq [-c] [file]\n  collapse adjacent duplicate lines (sort first)", head: "head [-n N] [file]\n  first N lines", tail: "tail [-n N] [file]\n  last N lines", echo: "echo text [> file]\n  print text; > writes, >> appends", mkdir: "mkdir dir\n  make a directory", touch: "touch file\n  create an empty file", rm: "rm [-r] file\n  remove (no undo!)" };
      if (!args[0]) throw "What manual page do you want? try: man grep";
      if (!M[args[0]]) throw `No manual entry for ${args[0]}`;
      return M[args[0]];
    },
    neofetch: () => "  max@maxxed\n  ----------\n  role:    founder, Maxxed Technical Systems\n  writes:  SQL C Java JavaScript Python\n  builds:  games, SaaS, AI agents\n  shell:   guest-sh (virtual)\n  mission: pass on what I know",
    projects: () => "kheldra      https://kheldra.com\nbaylineup    https://baylineup.com\nopen-faldon  https://open-faldon.org\nmaxxed-ai    (see README)\n\ncat projects/kheldra.md   for more",
    learn(args) {
      if (!args[0]) return "LESSONS\n" + LESSONS.map((l, i) => `  ${i + 1}. ${l[0]}`).join("\n") + "\n\nstart with: learn 1";
      const n = parseInt(args[0], 10); if (!(n >= 1 && n <= LESSONS.length)) throw `no lesson ${args[0]}. try: learn`;
      return `LESSON ${n}: ${LESSONS[n - 1][0]}\n\n${LESSONS[n - 1][1]}${n < LESSONS.length ? `\n\nnext: learn ${n + 1}` : "\n\nThat is the set. Keep building things; that is the real lesson."}`;
    },
    quiz() { quiz = { i: 0, ok: 0 }; return "QUIZ: 5 questions. Type your answer.\n\n" + QUIZ[0][0]; },
    scores() {
      const b = window.Board && Board.get(); if (!b) return "guestbook not loaded";
      const r = window.Board.rules(); let s = `${b.plays} signatures, ${b.players.length} players\n`;
      for (const id of Object.keys(b.games)) { const t = b.games[id].top.slice(0, 3); s += `\n${(r[id] || {}).name || id}\n` + (t.length ? t.map((e, i) => `  ${i + 1}. @${e.handle} ${e.score}`).join("\n") : "  (no signatures yet)"); }
      return s;
    },
    play(args) { const g = ["hack", "snake", "hunt", "binary", "sequence"]; if (!args[0]) return "games: " + g.join(", ") + "\nusage: play snake"; if (!g.includes(args[0])) throw `no such game: ${args[0]}`; location.hash = args[0]; return `launching ${args[0]}…`; },
    login(args) {
      if (args.length > 1) throw "usage: login <github-username> (one word)";
      if (args[0]) return doLogin(args[0]);
      login = true; return "Enter your GitHub username (letters, numbers, hyphens). It stays in your browser. Blank = cancel.";
    },
    logout() { ls_.del("handle"); return "signed out. you are guest again."; },
    stats: () => "open the stats tab for charts. try: scores",
    sudo: () => "guest is not in the sudoers file. This incident will be reported. (to nobody; it's a sandbox)",
    exit: () => "there is no escape. (try the tabs above)"
  };

  function doLogin(h) {
    if (!/^[A-Za-z0-9-]{1,39}$/.test(h)) throw "that doesn't look like a GitHub username (letters, numbers, hyphens, max 39).";
    ls_.set("handle", h);
    return `printf "${sig(h)}"\n${sig(h)}\nwelcome, ${h}. your public name is "${Names.alias(h)}".`;
  }
  function runOne(seg, stdin) {
    const toks = tokenize(seg); if (!toks.length) return stdin === null ? "" : stdin;
    let redir = null, mode = ">";
    const ri = toks.findIndex(t => t === ">" || t === ">>"); if (ri >= 0) { mode = toks[ri]; redir = toks[ri + 1]; toks.splice(ri); }
    const name = toks.shift(), fn = Object.prototype.hasOwnProperty.call(CMDS, name) ? CMDS[name] : null;
    if (!fn) throw `${name}: command not found. try 'help'`;
    const res = fn(toks, stdin);
    if (redir) { const p = resolve(redir), nm = p.pop(), par = walk(p); if (!isDir(par)) throw `${redir}: No such file or directory`; par[nm] = (mode === ">>" && typeof par[nm] === "string" ? par[nm] : "") + res + "\n"; return ""; }
    return res;
  }
  function run(line) {
    const segs = line.split(/\s\|\s/); let data = null;
    for (const s of segs) data = runOne(s, data);
    return data || "";
  }

  function print(text, cls) { const d = document.createElement("div"); if (cls) d.className = cls; d.textContent = text; out.appendChild(d); el.scrollTop = el.scrollHeight; }
  function setPrompt() { promptEl.textContent = login ? "github username:" : quiz ? "quiz>" : `${user()}@maxxed:${dirStr()}$`; }
  function submit(line) {
    print(`${login ? "github username:" : quiz ? "quiz>" : user() + "@maxxed:" + dirStr() + "$"} ${line}`, "d");
    if (login) {
      login = null; const h = line.trim();
      if (h) { try { print(doLogin(h), "g"); } catch (e) { print(String(e), "r"); } } else print("cancelled");
      setPrompt(); return;
    }
    if (quiz) {
      const q = QUIZ[quiz.i], ok = q[1].includes(line.trim().toLowerCase());
      if (ok) quiz.ok++; print(ok ? "correct" : `not quite. answer: ${q[1][0]}`, ok ? "g" : "r");
      if (++quiz.i < QUIZ.length) print("\n" + QUIZ[quiz.i][0]); else { print(`\nscore: ${quiz.ok}/${QUIZ.length}. ${quiz.ok >= 4 ? "Nice. Try 'learn' next." : "Run 'learn 1' and try again."}`, "y"); quiz = null; }
      setPrompt(); return;
    }
    if (line.trim()) { history.push(line); hi = history.length; try { const r = run(line); if (r) print(r); } catch (e) { print(String(e), "r"); } }
    setPrompt();
  }
  function complete() {
    const v = input.value, parts = v.split(/\s+/), last = parts[parts.length - 1];
    let cands;
    if (parts.length === 1) cands = Object.keys(CMDS); else { const sl = last.lastIndexOf("/"), dir = sl >= 0 ? last.slice(0, sl + 1) : "", n = walk(resolve(dir || ".")); cands = isDir(n) ? Object.keys(n).map(k => dir + k + (isDir(n[k]) ? "/" : "")) : []; }
    const m = cands.filter(c => c.startsWith(last)); if (m.length === 1) input.value = v.slice(0, v.length - last.length) + m[0]; else if (m.length > 1) print(m.join("  "), "d");
  }

  function init() {
    if (ready) return; ready = true;
    el = document.getElementById("term");
    el.innerHTML = `<div id="out"></div><div class="row"><span class="g" id="pr"></span><input id="cmd" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="terminal input"></div>`;
    out = el.querySelector("#out"); input = el.querySelector("#cmd"); promptEl = el.querySelector("#pr");
    print("max@maxxed: welcome, guest.\nThis is a safe, virtual terminal. Nothing here touches your machine.\n\nnew to the command line? type: learn\nwant a challenge? type: play\nlost? type: help\nwant a public name? type: login\n", "g");
    setPrompt();
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") { const v = input.value; input.value = ""; submit(v); }
      else if (e.key === "Tab") { e.preventDefault(); complete(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) input.value = history[--hi]; }
      else if (e.key === "ArrowDown") { e.preventDefault(); if (hi < history.length - 1) input.value = history[++hi]; else { hi = history.length; input.value = ""; } }
      else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
    });
    el.addEventListener("click", () => { if (!getSelection().toString()) input.focus(); });
  }
  document.addEventListener("DOMContentLoaded", init);
  if (document.readyState !== "loading") init();
  return { focus: () => input && input.focus(), run: l => { try { return run(l); } catch (e) { return "ERR:" + e; } } };
})();
