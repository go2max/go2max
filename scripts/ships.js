// Pulls the latest entry from Kheldra's own patch notes page into the README (between SHIPS markers).
const fs = require("fs");
const URL_ = "https://kheldra.com/site/patch-notes.html";
const strip = h => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
(async () => {
  const r = await fetch(URL_); if (!r.ok) throw new Error("patch notes HTTP " + r.status);
  const html = await r.text(), m = /<h2[^>]*id="(patch-[\d-]+)"[^>]*>([^<]+)<\/h2>([\s\S]*?)(?=<h2|<\/main>|<footer)/.exec(html);
  if (!m) throw new Error("no patch entry found");
  let body = strip(m[3]).replace(/Read the full .*? changelog.*$/i, "").trim();
  if (body.length > 420) body = body.slice(0, 420).replace(/\s+\S*$/, "") + "...";
  const block = `<!--SHIPS-->\n**${m[2].trim()}**: ${body} [Full changelog](${URL_}#${m[1]})\n<!--/SHIPS-->`;
  const md = fs.readFileSync("README.md", "utf8");
  if (!md.includes("<!--SHIPS-->")) throw new Error("markers missing");
  const out = md.replace(/<!--SHIPS-->[\s\S]*?<!--\/SHIPS-->/, block);
  if (out !== md) fs.writeFileSync("README.md", out);
  console.log(block);
})().catch(e => { console.error(String(e)); process.exit(1); });
