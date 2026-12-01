const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const root = path.join(__dirname, "..");
const BASE = "https://quoteloom.github.io";

let n = 0, fail = 0;
function check(name, ok, detail) {
  n++;
  if (!ok) { fail++; console.log("FAIL", name, detail || ""); }
  else console.log("PASS", name);
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

function gitDates(rel) {
  const out = execSync(`git log --format=%aI -- "${rel}"`, { cwd: root, encoding: "utf8" })
    .trim()
    .split("\n")
    .filter(Boolean);
  if (!out.length) throw new Error(`no git dates for ${rel}`);
  return { updated: out[0], published: out[out.length - 1] };
}

function urlToRepoFile(url) {
  if (!url.startsWith(BASE + "/") && url !== BASE && url !== BASE + "/") return null;
  let p = url.slice(BASE.length) || "/";
  p = p.split("#")[0].split("?")[0];
  if (p === "/") return "index.html";
  p = p.replace(/^\//, "");
  if (p.endsWith("/")) return p + "index.html";
  return p;
}

// llms.txt
check("llms.txt exists", exists("llms.txt"));
const llms = read("llms.txt");
check("llms.txt H1", /^# Quoteloom\s*$/m.test(llms));
check("llms.txt blockquote", /^> /m.test(llms));
check("llms.txt no invented stats phrasing", !/tested in Excel/i.test(llms) && !/\d[\d,]+\s+(users|reviews|customers)/i.test(llms));
check("llms.txt no Gumroad links", !/gumroad/i.test(llms));

const mdLinks = [...llms.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => m[2]);
check("llms.txt has markdown links", mdLinks.length > 0);
const requiredNeedles = [
  "/home-services/index.html.md",
  "/property/index.html.md",
  "/trucking/index.html.md",
  "/es/index.html.md",
  "/index.html.md",
  "/guides/",
  "/house-cleaning-price-calculator/index.html.md",
  "/pressure-washing-business-starter-kit/index.html.md",
  "/rental-host-os/index.html.md",
  "/home-services-business-os/index.html.md",
  "/trucking-cost-per-mile-calculator/index.html.md",
];
for (const needle of requiredNeedles) {
  check(`llms.txt includes ${needle}`, llms.includes(needle));
}

for (const url of mdLinks) {
  const rel = urlToRepoFile(url);
  check(`llms.txt link resolves ${url}`, !!rel && exists(rel), rel);
}

check("llms-full.txt exists", exists("llms-full.txt") && fs.statSync(path.join(root, "llms-full.txt")).size > 1000);
check(".nojekyll exists", exists(".nojekyll"));

// Key markdown versions
const keyMd = [
  "index.html.md",
  "home-services/index.html.md",
  "property/index.html.md",
  "trucking/index.html.md",
  "house-cleaning-price-calculator/index.html.md",
  "pressure-washing-business-starter-kit/index.html.md",
];
for (const rel of keyMd) {
  check(`${rel} exists`, exists(rel) && fs.statSync(path.join(root, rel)).size > 100);
  if (exists(rel)) {
    const md = read(rel);
    check(`${rel} has source URL`, md.includes(BASE));
    check(`${rel} no tested-in-Excel claim`, !/tested in Excel/i.test(md));
  }
}

// feed.xml
check("feed.xml exists", exists("feed.xml"));
let feedOk = false;
try {
  execSync("python3 -c \"import xml.etree.ElementTree as ET; ET.parse('feed.xml')\"", { cwd: root, stdio: "pipe" });
  feedOk = true;
} catch (e) {
  feedOk = false;
}
check("feed well-formed", feedOk);

const feed = read("feed.xml");
check("feed is Atom", feed.includes('xmlns="http://www.w3.org/2005/Atom"') && feed.includes("<feed"));
check("feed self link", feed.includes(`${BASE}/feed.xml`));

const entryBlocks = feed.match(/<entry>[\s\S]*?<\/entry>/g) || [];
check("feed has entries", entryBlocks.length >= 40, entryBlocks.length);

for (const block of entryBlocks) {
  const id = (block.match(/<id>([^<]+)<\/id>/) || [])[1];
  const published = (block.match(/<published>([^<]+)<\/published>/) || [])[1];
  const updated = (block.match(/<updated>([^<]+)<\/updated>/) || [])[1];
  check(`entry id ${id}`, !!id && id.startsWith(BASE + "/"));
  const rel = urlToRepoFile(id);
  check(`entry id resolves ${id}`, !!rel && exists(rel), rel);
  check(`entry ${id} has dates`, !!published && !!updated);
  if (rel && published && updated) {
    const d = gitDates(rel);
    check(`entry ${id} published is first git date`, published === d.published, `${published} vs ${d.published}`);
    check(`entry ${id} updated is last git date`, updated === d.updated, `${updated} vs ${d.updated}`);
  }
}

// head alternate link on pages that share the site head
const htmlFiles = [];
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".git") continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (ent.name.endsWith(".html")) htmlFiles.push(p);
  }
}
walk(root);

const atomNeedle = 'rel="alternate" type="application/atom+xml"';
const atomHref = 'href="https://quoteloom.github.io/feed.xml"';
let sharedHead = 0;
for (const abs of htmlFiles) {
  const rel = path.relative(root, abs).replace(/\\/g, "/");
  const html = fs.readFileSync(abs, "utf8");
  if (rel === "google8ec85f707f9dffab.html") {
    check("verification file has no feed link", !html.includes(atomNeedle) && !html.includes("/feed.xml") && !html.includes("/rss.xml") && !html.includes("application/rss+xml"));
    continue;
  }
  if (!html.includes('href="/assets/style.css"')) continue;
  sharedHead++;
  check(`${rel} head has atom alternate`, html.includes(atomNeedle) && html.includes(atomHref));
  check(`${rel} head has rss alternate`, html.includes('rel="alternate" type="application/rss+xml"') && html.includes('title="Quoteloom RSS"') && html.includes('href="/rss.xml"'));
  check(`${rel} footer links feed, rss and llms.txt`, /<footer>[\s\S]*href="\/feed.xml"[\s\S]*href="\/rss.xml"[\s\S]*href="\/llms.txt"[\s\S]*<\/footer>/.test(html));
}
check("shared-head pages found", sharedHead === 63, sharedHead);

// robots.txt
const robots = read("robots.txt");
check("robots keeps Allow /", /User-agent:\s*\*\s*\nAllow:\s*\/\s*$/m.test(robots) || /User-agent: \*\nAllow: \//.test(robots));
check("robots keeps Sitemap", robots.includes("Sitemap: https://quoteloom.github.io/sitemap.xml"));
check("robots has feed Sitemap line", robots.includes("Sitemap: https://quoteloom.github.io/feed.xml"));
check("robots has rss Sitemap line", robots.includes("Sitemap: https://quoteloom.github.io/rss.xml"));
check("robots references feed", /feed\.xml/.test(robots));
check("robots references rss.xml", /rss\.xml/.test(robots));
check("robots references llms.txt", /llms\.txt/.test(robots));

const sitemapXml = read("sitemap.xml");
const lastmods = [...sitemapXml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const todayYmd = new Date().toLocaleDateString("en-CA", { timeZone: "America/Hermosillo" });
check("sitemap loc and lastmod counts match", locs.length === lastmods.length && lastmods.length > 0);
check("every sitemap lastmod is a valid date no later than today", lastmods.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= todayYmd && d >= "2020-01-01"));

// protected files still present
check("verification html present", exists("google8ec85f707f9dffab.html"));
check("indexnow key file present", exists("6f872f94fd3a77b44b01e2fd1c988e57.txt"));

console.log(`\n${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
