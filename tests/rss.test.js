const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const BASE = "https://quoteloom.github.io";
const RFC822 = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} [+-]\d{4}$/;

let n = 0, fail = 0;
function check(name, cond, extra) {
  n++;
  if (cond) return;
  fail++;
  console.log(`FAIL  ${name}${extra != null ? " — " + extra : ""}`);
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

function parseXml(rel) {
  execSync(`python3 -c "import xml.etree.ElementTree as ET; ET.parse('${rel}')"`, {
    cwd: root,
    stdio: "pipe",
  });
}

check("rss.xml exists", exists("rss.xml"));
let wellFormed = false;
try {
  parseXml("rss.xml");
  wellFormed = true;
} catch (e) {
  wellFormed = false;
}
check("rss.xml is well-formed", wellFormed);

const rss = read("rss.xml");
check("rss is RSS 2.0", /<rss\b[^>]*\bversion="2.0"/.test(rss));
check("rss declares atom namespace", rss.includes('xmlns:atom="http://www.w3.org/2005/Atom"'));
check("rss declares media namespace", rss.includes('xmlns:media="http://search.yahoo.com/mrss/"'));
check("no Gumroad URLs in rss.xml", !/gumroad/i.test(rss));

// Channel required + requested elements
const parsed = JSON.parse(execSync(`python3 "${path.join(__dirname, "rss_parse.py")}" "${root}"`, { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 }));

check("channel title", !!parsed.title);
check("channel link is site root", parsed.link === BASE + "/");
check("channel description", !!parsed.description);
check("channel language", parsed.language === "en");
check("channel lastBuildDate RFC 822", RFC822.test(parsed.lastBuildDate), parsed.lastBuildDate);
check("atom:link rel=self href", parsed.self_href === BASE + "/rss.xml" && parsed.self_rel === "self");
check("atom:link type", parsed.self_type === "application/rss+xml");

check("item count matches Atom feed.xml", parsed.items.length === parsed.atom_ids.length, `${parsed.items.length} vs ${parsed.atom_ids.length}`);
check("item count is at least 40", parsed.items.length >= 40, parsed.items.length);

const atomSet = new Set(parsed.atom_ids);
const rssLinks = parsed.items.map((it) => it.link);
check("every RSS link is an Atom entry id", rssLinks.every((l) => atomSet.has(l)));
check("every Atom entry has an RSS item", parsed.atom_ids.every((id) => rssLinks.includes(id)));

let enclosureCount = 0;
for (const it of parsed.items) {
  const label = it.link || it.title || "(item)";
  check(`${label} has title`, !!it.title);
  check(`${label} link is absolute site URL`, typeof it.link === "string" && it.link.startsWith(BASE + "/"));
  check(`${label} link is not Gumroad`, !/gumroad/i.test(it.link || ""));
  check(`${label} guid is the permalink`, it.guid === it.link && it.guid_permalink === "true");
  check(`${label} has description`, typeof it.description === "string" && it.description.length > 0);
  check(`${label} pubDate is RFC 822`, RFC822.test(it.pubDate || ""), it.pubDate);
  if (it.enclosure) {
    enclosureCount++;
    check(`${label} enclosure url is a site pin`, (it.enclosure.url || "").startsWith(BASE + "/assets/pins/"));
    check(`${label} enclosure type`, !!it.enclosure.type);
    check(`${label} enclosure file exists`, it.enclosure_file_exists === true, it.enclosure.url);
    check(`${label} enclosure length matches file`, it.enclosure_file_exists && it.enclosure_length_int === it.enclosure_file_size, `${it.enclosure.length} vs ${it.enclosure_file_size}`);
    check(`${label} has media:content`, !!it.media);
    if (it.media) {
      check(`${label} media url matches enclosure`, it.media.url === it.enclosure.url);
      check(`${label} media medium is image`, it.media.medium === "image");
      check(`${label} media type matches enclosure`, it.media.type === it.enclosure.type);
    }
  } else {
    check(`${label} has no guessed media:content`, !it.media);
  }
}
check("some items have enclosures", enclosureCount >= 1, enclosureCount);
check("not every item is forced to have an image", enclosureCount < parsed.items.length, `${enclosureCount}/${parsed.items.length}`);

// Head + footer wiring on shared-head pages; verification file stays clean.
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
let wired = 0;
for (const abs of htmlFiles) {
  const rel = path.relative(root, abs).replace(/\\/g, "/");
  const html = fs.readFileSync(abs, "utf8");
  if (rel === "google8ec85f707f9dffab.html") {
    check("verification file has no rss link", !html.includes("rss.xml") && !html.includes("application/rss+xml"));
    continue;
  }
  if (!html.includes('rel="alternate" type="application/atom+xml"')) continue;
  wired++;
  check(`${rel} head has RSS alternate`, html.includes('rel="alternate" type="application/rss+xml"') && html.includes('href="/rss.xml"') && html.includes('title="Quoteloom RSS"'));
  check(`${rel} footer links rss.xml next to feed`, /<footer>[\s\S]*href="\/feed.xml"[\s\S]*href="\/rss.xml"[\s\S]*<\/footer>/.test(html));
}
check("wired RSS on the same pages as Atom", wired >= 50, wired);

console.log(`\n${n - fail}/${n} PASS (${parsed.items.length} items, ${enclosureCount} with images)`);
process.exit(fail ? 1 : 0);
