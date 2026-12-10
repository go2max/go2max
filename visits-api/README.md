# go2max-visits

Anonymous visit counter for go2max.github.io/go2max. Runs as a Neon Function (project go2max-visits, function slug visits) on a small Neon Postgres database.

- The browser keeps a random id in localStorage and sends it with the section being viewed.
- The function stores a salted SHA-256 of that id, the UTC day, and the section. It does not read or store IPs, user agents, referrers or cookies in its code.
- The platform may log request metadata such as IPs for a short time. That is outside this code.
- Counts are approximate: ad blockers stop some requests, and bot filtering is a simple user-agent check.

Environment: DATABASE_URL is injected by Neon. HASH_SALT is a secret set on the function, never committed. Routes: POST /hit, GET /stats.

Tables: visitors(vid, first_day, last_day, days), daily(day, vid, is_new), sections(day, section, hits).

## Hardening

- Rows older than 120 days are deleted when the stats snapshot runs.
- Stats responses are cached in memory for 60 seconds, so repeated requests do not hit the database.
- A daily cap applies to both new visitors (5000) and total section hits (50000).
- Input is validated: id must match `[a-z0-9]{16,40}`, section must be one of a fixed list.
- The Origin check blocks other websites in browsers. It is not authentication, since non-browser clients can set any Origin; the caps are the real abuse limit.
