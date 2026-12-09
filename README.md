<h1 align="center">Max Uland</h1>
<p align="center">Technical founder and software architect. AI systems, SaaS, fintech, multiplayer games. I turn complex ideas into working software.</p>
<p align="center"><a href="https://www.linkedin.com/in/maxuland/">LinkedIn</a> · <a href="https://maxuland.com">maxuland.com</a> · <a href="https://maxuland.com/contact/">Contact</a> · <a href="https://maxuland.com/resume/">Resume</a> · <a href="https://go2max.github.io/go2max/"><b>Try the terminal</b></a><br>
Founder, <a href="https://github.com/Maxxed-Technical-Systems">Maxxed Technical Systems</a>. Sacramento, CA. Open to part-time roles and retainer work.</p>

<p align="center"><img src="assets/terminal.svg" alt="Terminal: whoami, projects, stack" width="820"></p>

<p align="center"><img src="assets/stats.svg" alt="GitHub contributions in the last year" width="820"></p>
<p align="center"><sub>GitHub's contribution count for the last 12 months, public and private, read daily from my profile. It counts commits, pull requests, issues and reviews, so it is not a commit count.</sub></p>

## Work with me

I take part-time roles and retainer projects, about 10 hours a week each. The work I do best:

- **Software architecture and backend design** for products that need to stay up: data models, APIs, queues, deployment, rollback.
- **AI agent workflows** for software teams: from a written task to a reviewed pull request, with a human on the merge button.
- **SaaS and business software**, including email systems built to protect sender reputation.
- **Multiplayer game servers**: persistent worlds, server-side authority, tooling.
- **WordPress plugins** with tests and documentation.

Message me on [LinkedIn](https://www.linkedin.com/in/maxuland/) or use the [contact form](https://maxuland.com/contact/).

## What I build

| Project | What it is | Status |
| --- | --- | --- |
| Maxxed AI | Agent workflow from prompt to reviewed pull request | Workflow working; wider autonomy planned |
| [BayLineUp](https://baylineup.com) | SOP and operations software for businesses, with network features such as sale boards | In development |
| [Open Faldon v2](https://open-faldon.org) | MMORPG project under Maxxed Technical Systems | See the site |
| [Kheldra](https://kheldra.com) | Persistent browser MMORPG: game server, world, tools | Pre-alpha, playable |

### Maxxed AI

I build development agents that work on real projects, not a chatbot or autocomplete. In the working version, I enter a prompt in a web app. An agent scopes the task, assigns it, writes the code, reviews it and opens a pull request. Nothing merges until I approve it.

| | |
| --- | --- |
| Working | The prompt-to-pull-request flow described above |
| Evidence | Five public WordPress plugins built this way (below) |
| Planned or researched | Agents coordinating across several repositories, specialized roles, dedicated GPU hardware. None of this is running yet. |

The plugins are released under GPL-2.0-or-later with tests and documentation. Each README says the code is AI-generated and should be tried on a staging site first.

| Plugin | What it does |
| --- | --- |
| [WordPress Role Auditor](https://github.com/go2max/wordpress-role-auditor-lite) | Lists roles, flags sensitive capabilities, labels accounts worth reviewing |
| [Orphan Page Finder](https://github.com/go2max/orphan-page-finder-lite) | Finds published pages nothing links to, with CSV export |
| [Duplicate Media Finder](https://github.com/go2max/duplicate-media-finder-lite) | Finds byte-identical media files and writes a review-only plan |
| [Broken Shortcode Finder](https://github.com/go2max/broken-shortcode-finder-lite) | Finds leftover or malformed shortcodes in posts |
| [Accessibility Task Tracker](https://github.com/go2max/accessibility-task-tracker-lite) | Tracks accessibility fixes inside WordPress |

### BayLineUp

Business software built around standard operating procedures and day-to-day operations. Businesses connect through shared features, such as sale boards, instead of working in isolation.

- Business onboarding and business data management
- Email automation and AI-assisted workflows
- Contact acquisition and enrichment, with source validation
- An email agent for business outreach with safeguards: contact-quality checks, deduplication, suppression, bounce handling and sending limits

I do not publish user or customer counts. [baylineup.com](https://baylineup.com)

## How I work

| Area | Hands-on | Directed or coordinated |
| --- | --- | --- |
| Languages | SQL, C, Java, JavaScript, Python | |
| Runtime and data | Node.js, PostgreSQL | Database and infrastructure decisions |
| Hosting | Vercel, self-hosted game servers | Deployment strategy |
| Architecture | System and backend design | Overall architecture, technical planning |
| Delivery | Product development | Developer coordination, code review, implementation oversight, integration planning |
| AI | Agent workflows | AI agent orchestration |

I write code and I also direct implementation. Most production work is in private repositories, so the public ones here are a small sample.

## Learn the Linux command line

A browser terminal with 17 short lessons on the command line, git, debugging and how real systems are built, plus a quiz and five small games. Sign the guestbook with your GitHub username.

<p align="center">
<a href="https://go2max.github.io/go2max/#terminal"><b>terminal</b></a> ·
<a href="https://go2max.github.io/go2max/#hack"><b>hack</b></a> ·
<a href="https://go2max.github.io/go2max/#snake"><b>snake</b></a> ·
<a href="https://go2max.github.io/go2max/#hunt"><b>hunt</b></a> ·
<a href="https://go2max.github.io/go2max/#binary"><b>binary</b></a> ·
<a href="https://go2max.github.io/go2max/#sequence"><b>sequence</b></a> ·
<a href="https://go2max.github.io/go2max/#stats"><b>stats</b></a>
</p>

<p align="center"><img src="assets/leaderboard.svg" alt="Guestbook: top players per game" width="820"></p>
<p align="center"><sub>Stopped by? <a href="https://github.com/go2max/go2max/issues/new?title=checkin&body=Check-in.%20Submit%20as%20is;%20the%20bot%20counts%20it%20and%20closes%20it.">Check in</a> (GitHub login, public issue, one per day) and the bot gives you a friendly public name.</sub></p>

<sub>Visit counts are anonymous: a random browser id, hashed on my own server, with no IP, cookie or account stored by my code, and Do Not Track is honored. Signatures and check-ins are opt-in public GitHub issues counted by a bot in this repository. Counts are approximate and update hourly.</sub>

## Kheldra

<p align="center"><img src="assets/kheldra.jpg" alt="Kheldra in-game world art" width="640"></p>

An original, persistent MMORPG that runs in the browser. Per kheldra.com, accounts, combat, mazes, quests, markets, housing, guilds and professions are playable now, with many systems still being tuned.

- World and map systems, wilderness spawning, NPC and monster populations
- Combat, skills, progression, items, equipment and loot
- Quests, merchants, mazes and dungeons
- Persistence, server performance, administration tools, map editing and world-building tools

The hard problem is the world architecture: coordinating map geography, NPCs, monster populations, spawning and gameplay systems inside one persistent simulation. The goal is a much larger world with more players and specialized map regions. That is a goal, not a finished feature. The first true dungeon is still in development.

[Play](https://play.kheldra.com/play) · [Patch notes](https://kheldra.com/site/patch-notes.html) · [Server status](https://kheldra.com/site/status.html)

**Latest patch notes**

<!--SHIPS-->
**October 28, 2026**: Mazes now support room-by-room travel, puzzle hints, boss-room interactions and clear finish or leave controls. Pressing F inside an instance now finds nearby lootable corpses. Resource nodes use per-character cooldowns, while wilderness resources and monsters respawn over time. Fishing spots now appear across lakes, ponds, rivers and coasts. Tool and gear durability now follows a tier-based use model, and repair... [Full changelog](https://kheldra.com/site/patch-notes.html#patch-2026-10-28)
<!--/SHIPS-->

## Contact

[LinkedIn](https://www.linkedin.com/in/maxuland/) or the [contact form](https://maxuland.com/contact/). Open to part-time roles and retainer projects.
