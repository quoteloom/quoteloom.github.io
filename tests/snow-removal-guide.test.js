const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
let n = 0, fail = 0;
function check(name, cond, extra) { n++; if (cond) console.log(`ok  ${name}`); else { fail++; console.log(`FAIL  ${name}${extra != null ? " - " + extra : ""}`); } }
const read = (r) => fs.readFileSync(path.join(ROOT, r), "utf8");

const G = "guides/how-to-price-snow-removal/index.html";
const g = read(G);
const TITLE = "Snow Removal Pricing: Per Push vs a Seasonal Contract";
const H1 = "Snow removal pricing: per push vs a seasonal contract";

check("canonical URL unchanged", g.includes('<link rel="canonical" href="https://quoteloom.github.io/guides/how-to-price-snow-removal/">'));
check("title includes pricing", g.includes(`<title>${TITLE} | Quoteloom</title>`) && /<title>[^<]*[Pp]ricing/.test(g));
check("h1 includes pricing", g.includes(`<h1>${H1}</h1>`));
check("meta description leads with snow removal pricing", /<meta name="description" content="Snow removal pricing/.test(g));
check("og:title, og:description, twitter:title include pricing",
  g.includes(`<meta property="og:title" content="${TITLE}">`) &&
  /og:description" content="Snow removal pricing/.test(g) &&
  g.includes(`<meta name="twitter:title" content="${TITLE}">`));
const lds = [...g.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
const art = lds.find((d) => d["@type"] === "Article");
const bc = lds.find((d) => d["@type"] === "BreadcrumbList");
check("Article headline has pricing; datePublished kept; dateModified bumped",
  art && art.headline === TITLE && art.datePublished === "2026-11-27" && art.dateModified === "2026-12-02");
check("Breadcrumb name mirrors title, same URL",
  bc && bc.itemListElement[2].name === TITLE && bc.itemListElement[2].item.endsWith("/guides/how-to-price-snow-removal/"));

// Math snapshot — existing per-push vs seasonal figures must stay intact.
const MATH = [
  "$400 ÷ $125 = <b>3.2 visits</b>; $400 ÷ $75 = <b>5.33 visits</b>",
  "$600 ÷ $125 = <b>4.8 visits</b>; $600 ÷ $75 = <b>8.00 visits</b>",
  "0.50 + (10 ÷ 60) = <b>0.667 hours</b>",
  "0.667 × 2 × $20.00 = <b>$26.67</b>",
  "0.667 × $9.00 = <b>$6.00</b>",
  "8 × $0.75 = <b>$6.00</b>",
  "Total cost = <b>$38.67</b>. Minimum price for a 30% margin = 38.67 ÷ 0.70 = <b>$55.24</b>",
  "profit = 75.00 − 38.67 = <b>$36.33</b>, margin <b>48.4%</b>",
  "Cost = <b>$309.33</b>. Profit = 500.00 − 309.33 = <b>$190.67</b>. Margin = <b>38.13%</b>. Minimum for a 30% margin = 309.33 ÷ 0.70 = <b>$441.90</b>",
  "Cost = <b>$464.00</b>. Profit = 500.00 − 464.00 = <b>$36.00</b>. Margin = <b>7.20%</b>. Minimum for a 30% margin = 464.00 ÷ 0.70 = <b>$662.86</b>",
];
MATH.forEach((s, i) => check(`math snapshot ${i + 1} unchanged`, g.includes(s)));
check("operator formula is their rate × their visits or their seasonal flat plus their minimum",
  /your<\/em> per-push rate/.test(g) && /your<\/em> estimated visits/.test(g) && /your<\/em> seasonal flat/.test(g) && /your<\/em> minimum/.test(g));
check("links to the snow removal price calculator", g.includes('href="/snow-removal-price-calculator/"'));
check("links to Quote Maker and the minimum-charge guide",
  g.includes('href="/quote-maker/"') && g.includes('href="/guides/minimum-charge-walk-away-price/"'));
check("Angi 2026 source still cited", /Angi, .How Much Does Snow Removal Cost\? \[2026 Data\]/.test(g) && g.includes("https://www.angi.com/articles/how-much-does-annual-snow-removal-contract-cost.htm"));
check("placeholders still labeled as illustration / not a market rate", /Illustration, not a measured job/.test(g) && /not a recommended bid/.test(g));

for (const [hub, needle] of [
  ["guides/index.html", '<a href="/guides/how-to-price-snow-removal/">Snow removal pricing: per push vs a seasonal contract</a>'],
  ["home-services/index.html", '<a href="/guides/how-to-price-snow-removal/">Snow removal pricing: per push vs a seasonal contract</a>'],
  ["index.html", "<h3>Snow removal pricing: per push vs a seasonal contract</h3>"],
]) {
  const h = read(hub);
  check(`card title on ${hub}`, h.includes(needle));
  check(`old card title gone from ${hub}`, !/>How to price (residential )?snow removal( per push vs a seasonal contract)?</.test(h));
}
const il = [...read("home-services/index.html").matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "CollectionPage").mainEntity.itemListElement;
const item = il.find((i) => i.url.endsWith("/guides/how-to-price-snow-removal/"));
check("ItemList name updated, URL unchanged, positions sequential",
  item && item.name === "Snow removal pricing: per push vs a seasonal contract" && il.every((i, k) => i.position === k + 1));

console.log(`\n${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
