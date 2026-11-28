/* Hub pages: exist, are in the sitemap and English nav, internal links resolve, no review/rating. */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const HUBS = ["home-services", "property", "trucking"];
const PREFIX = "https://quoteloom.github.io";

let n = 0, fail = 0;
function check(name, ok, detail) {
  n++;
  if (!ok) { fail++; console.log("FAIL", name, detail || ""); }
}

function resolve(href, fromFile) {
  if (!href || href.startsWith("mailto:") || href.startsWith("https://") && !href.startsWith(PREFIX + "/") && href !== PREFIX && href !== PREFIX + "/") {
    return { skip: true };
  }
  let rel = href.split("#")[0].split("?")[0];
  if (rel.startsWith(PREFIX)) rel = rel.slice(PREFIX.length) || "/";
  if (!rel || rel === "#") return { skip: true };
  if (!rel.startsWith("/")) {
    // relative
    const dir = path.dirname(fromFile);
    rel = path.normalize(path.join(dir, rel));
    const fp = rel;
    return { fp, ok: fs.existsSync(fp) };
  }
  let fp = path.join(root, rel.replace(/^\//, ""));
  if (rel.endsWith("/")) fp = path.join(fp, "index.html");
  else if (!path.extname(rel) && !fs.existsSync(fp) && fs.existsSync(fp + "/index.html")) fp = fp + "/index.html";
  return { fp, ok: fs.existsSync(fp) };
}

const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
for (const slug of HUBS) {
  const file = path.join(root, slug, "index.html");
  check(`${slug} page exists`, fs.existsSync(file));
  check(`${slug} in sitemap`, sitemap.includes(`${PREFIX}/${slug}/`));
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, "utf8");
  check(`${slug} has catalog title and h1`, /<title>.+<\/title>/.test(html) && /<h1>.+<\/h1>/.test(html));
  check(`${slug} canonical`, html.includes(`<link rel="canonical" href="${PREFIX}/${slug}/">`));
  check(`${slug} nav links to all hubs`,
    html.includes('href="/home-services/"') && html.includes('href="/property/"') && html.includes('href="/trucking/"') &&
    html.includes('href="/guides/"') && html.includes('href="/#free-calculators"'));
  check(`${slug} no review field`, !/"review"\s*:/.test(html) && !/"aggregateRating"\s*:/.test(html) && !/"@type"\s*:\s*"Review"/.test(html) && !/"@type"\s*:\s*"AggregateRating"/.test(html));
  check(`${slug} no Product JSON-LD`, !/"@type"\s*:\s*"Product"/.test(html));
  const hasList = html.includes('"@type":"BreadcrumbList"') || html.includes('"@type": "BreadcrumbList"');
  const hasCol = html.includes('"@type":"CollectionPage"') || html.includes('"@type": "CollectionPage"') || html.includes('"@type":"ItemList"') || html.includes('"@type": "ItemList"');
  check(`${slug} has BreadcrumbList or CollectionPage/ItemList`, hasList && hasCol);

  // parse JSON-LD
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  for (let i = 0; i < blocks.length; i++) {
    let data;
    try { data = JSON.parse(blocks[i][1]); }
    catch (e) { check(`${slug} JSON-LD ${i} parses`, false, e.message); continue; }
    check(`${slug} JSON-LD ${i} parses`, true);
    const raw = JSON.stringify(data);
    check(`${slug} JSON-LD ${i} has no review/rating`, !raw.includes('"review"') && !raw.includes("aggregateRating") && !raw.includes('"Review"') && !raw.includes('"AggregateRating"'));
  }

  const re = /<a\s[^>]*href="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const href = m[1];
    const r = resolve(href, file);
    if (r.skip) continue;
    check(`${slug} link ${href}`, r.ok, r.fp);
  }
}

// English pages that share the site nav should link the hubs
function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".git" || ent.name === "es") continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else if (ent.name.endsWith(".html") && ent.name !== "google8ec85f707f9dffab.html") acc.push(p);
  }
  return acc;
}
let navPages = 0;
for (const file of walk(root)) {
  const html = fs.readFileSync(file, "utf8");
  const header = html.match(/<header class="top">[\s\S]*?<\/header>/);
  if (!header) continue;
  if (!header[0].includes(">Guides</a>")) continue;
  navPages++;
  const rel = path.relative(root, file);
  check(`${rel} nav has hub links`,
    header[0].includes('href="/home-services/"') && header[0].includes('href="/property/"') && header[0].includes('href="/trucking/"'));
}
check("found English nav pages", navPages >= 50, navPages);

const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
check("homepage links to /home-services/", home.includes('href="/home-services/"'));
check("homepage links to /property/", home.includes('href="/property/"'));
check("homepage links to /trucking/", home.includes('href="/trucking/"'));

console.log(`${n - fail}/${n} PASS (${navPages} English nav pages)`);
process.exit(fail ? 1 : 0);
