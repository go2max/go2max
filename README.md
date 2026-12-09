<p align="center"><img src="assets/headshot.jpg" alt="Max Uland" width="120"></p>
<h1 align="center">Max Uland</h1>
<p align="center">Technical founder and software architect. AI systems, SaaS, fintech, multiplayer games. I turn complex ideas into working software.</p>
<p align="center"><a href="https://www.linkedin.com/in/maxuland/">LinkedIn</a> · <a href="https://maxuland.com">maxuland.com</a> · <a href="https://maxuland.com/contact/">Contact</a> · <a href="https://maxuland.com/resume/">Resume</a><br>
Founder, <a href="https://github.com/Maxxed-Technical-Systems">Maxxed Technical Systems</a>. Sacramento, CA. Open to part-time roles and retainer work.</p>

<p align="center"><img src="assets/terminal.svg" alt="Terminal: whoami, projects, stack" width="820"></p>

<p align="center"><img src="assets/stats.svg" alt="GitHub contributions in the last year" width="820"></p>
<p align="center"><sub>GitHub's contribution count for the last 12 months, public and private, read daily from my profile. It counts commits, pull requests, issues and reviews, so it is not a commit count.</sub></p>

## What I build

| Project | What it is | Status |
| --- | --- | --- |
| [Kheldra](https://kheldra.com) | Persistent browser MMORPG: game server, world, tools | Pre-alpha, playable |
| [BayLineUp](https://baylineup.com) | SOP and operations software for businesses, with network features such as sale boards | In development |
| Maxxed AI | Agent workflow from prompt to reviewed pull request | Workflow working; wider autonomy planned |
| [Open Faldon v2](https://open-faldon.org) | MMORPG project under Maxxed Technical Systems | See the site |
| Sentt | International money-transfer fintech | Technical lead on a small team, 2024 |

### Kheldra

<p align="center"><img src="assets/kheldra.jpg" alt="Kheldra in-game world art" width="640"></p>

An original, persistent MMORPG that runs in the browser. Per kheldra.com, accounts, combat, mazes, quests, markets, housing, guilds and professions are playable now, with many systems still being tuned.

- World and map systems, wilderness spawning, NPC and monster populations
- Combat, skills, progression, items, equipment and loot
- Quests, merchants, mazes and dungeons
- Persistence, server performance, administration tools, map editing and world-building tools

The hard problem is the world architecture: coordinating map geography, NPCs, monster populations, spawning and gameplay systems inside one persistent simulation. The goal is a much larger world with more players and specialized map regions. That is a goal, not a finished feature. The first true dungeon is still in development.

[Play](https://play.kheldra.com/play) · [Patch notes](https://kheldra.com/site/patch-notes.html) · [Server status](https://kheldra.com/site/status.html)

### BayLineUp

Business software built around standard operating procedures and day-to-day operations, designed so that businesses connect through shared features (sale boards and related tools) instead of staying isolated.

- Business onboarding and business data management
- Email automation and AI-assisted workflows
- Contact acquisition and enrichment, with source validation
- An email agent for business outreach with safeguards: contact-quality checks, deduplication, suppression, bounce handling and sending limits

I do not publish user or customer counts. [baylineup.com](https://baylineup.com)

### Maxxed AI

The aim is development agents that work on real projects, not a chatbot or autocomplete.

| | |
| --- | --- |
| Working | A web app where I enter a prompt and an agent scopes the task, assigns it, writes the code, reviews it and opens a pull request. Merging happens only when I approve. |
| Evidence | Five public WordPress plugins built this way (below) |
| Planned or researched | Agents coordinating across several repositories, specialized roles, dedicated GPU hardware. None of this is running yet. |

| Plugin | What it does |
| --- | --- |
| [WordPress Role Auditor](https://github.com/go2max/wordpress-role-auditor-lite) | Lists roles, flags sensitive capabilities, labels accounts worth reviewing |
| [Orphan Page Finder](https://github.com/go2max/orphan-page-finder-lite) | Finds published pages nothing links to, with CSV export |
| [Duplicate Media Finder](https://github.com/go2max/duplicate-media-finder-lite) | Finds byte-identical media files and writes a review-only plan |
| [Broken Shortcode Finder](https://github.com/go2max/broken-shortcode-finder-lite) | Finds leftover or malformed shortcodes in posts |
| [Accessibility Task Tracker](https://github.com/go2max/accessibility-task-tracker-lite) | Tracks accessibility fixes inside WordPress |

GPL-2.0-or-later, with tests and docs. Each README states that the code is AI-generated and should be tried on staging first.

### Sentt

Technical lead on a small team at an international money-transfer company, 2024. Individual contributor with no direct reports; my role centered on technical meetings and decisions.

- Oversaw how the software systems were implemented
- Led technical meetings and coordinated implementation decisions with the team
- Worked through international licensing requirements and country-specific regulatory permissions
- Reviewed KYC requirements and allowances across jurisdictions, and worked to keep the technical implementation aligned with them

This was work at the boundary between the technology, the business and regulation, not only developer management.

## Stack

| Area | Hands-on | Directed or coordinated |
| --- | --- | --- |
| Languages | SQL, C, Java, JavaScript, Python | |
| Runtime and data | Node.js, PostgreSQL | Database and infrastructure decisions |
| Hosting | Vercel, self-hosted game servers | Deployment strategy |
| Architecture | System and backend design | Overall architecture, technical planning |
| Delivery | Product development | Developer coordination, code review, implementation oversight, integration planning |
| AI | Agent workflows | AI agent orchestration |

I write code and I also direct implementation. Most production work is in private repositories, so the public ones here are a small sample.

## Play and learn

A terminal that teaches the command line and how real systems are built, plus five small games with a signed guestbook (your GitHub username is the signature). No analytics or tracking. Counts come only from signatures and opt-in check-ins, which are public GitHub issues counted by a bot in this repository (see the stats tab).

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

## Latest ships

<!--SHIPS-->
**October 28, 2026**: Mazes now support room-by-room travel, puzzle hints, boss-room interactions and clear finish or leave controls. Pressing F inside an instance now finds nearby lootable corpses. Resource nodes use per-character cooldowns, while wilderness resources and monsters respawn over time. Fishing spots now appear across lakes, ponds, rivers and coasts. Tool and gear durability now follows a tier-based use model, and repair... [Full changelog](https://kheldra.com/site/patch-notes.html#patch-2026-10-28)
<!--/SHIPS-->

## Contact

[LinkedIn](https://www.linkedin.com/in/maxuland/) or the [contact form](https://maxuland.com/contact/). Open to part-time roles and retainer projects.
