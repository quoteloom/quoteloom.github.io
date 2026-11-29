const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const ROOT = path.resolve(__dirname, "..");
const GUIDE = "guides/how-to-price-lawn-fertilization/index.html";

let n = 0, fail = 0;
function check(name, cond, extra) {
  n++;
  if (cond) console.log(`ok  ${name}`);
  else {
    fail++;
    console.log(`FAIL  ${name}${extra != null ? " — " + extra : ""}`);
  }
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

const html = read(GUIDE);
check("guide file exists", fs.existsSync(path.join(ROOT, GUIDE)));
check("title", html.includes("<title>How to Price Lawn Fertilization and Treatment Programs | Quoteloom</title>"));
check("h1", /<h1>How to price lawn fertilization and treatment programs<\/h1>/.test(html));
check("canonical", html.includes('href="https://quoteloom.github.io/guides/how-to-price-lawn-fertilization/"'));
check("published date", html.includes("Published 2026-11-28"));
check("english nav", html.includes('href="/guides/"') && html.includes('href="/home-services/"') && html.includes('href="/property/"') && html.includes('href="/trucking/"') && html.includes('href="/#free-calculators"'));
check("footer feed and llms", /<footer>[\s\S]*href="\/feed.xml"[\s\S]*href="\/llms.txt"[\s\S]*<\/footer>/.test(html));
check("atom alternate", html.includes('rel="alternate" type="application/atom+xml"') && html.includes('href="https://quoteloom.github.io/feed.xml"'));

// JSON-LD
const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const article = scripts.find((s) => s["@type"] === "Article");
const crumbs = scripts.find((s) => s["@type"] === "BreadcrumbList");
check("Article JSON-LD present", !!article);
check("Article has no ratings", article && !("aggregateRating" in article) && !("review" in article) && article["@type"] !== "Review");
check("Article headline", article && article.headline === "How to Price Lawn Fertilization and Treatment Programs");
check("Article dates", article && article.datePublished === "2026-11-28" && article.dateModified === "2026-11-28");
check("Article mainEntityOfPage", article && article.mainEntityOfPage && article.mainEntityOfPage["@id"] === "https://quoteloom.github.io/guides/how-to-price-lawn-fertilization/");
check("BreadcrumbList present", !!crumbs && Array.isArray(crumbs.itemListElement) && crumbs.itemListElement.length === 3);
check("Breadcrumb last item", crumbs && crumbs.itemListElement[2].item === "https://quoteloom.github.io/guides/how-to-price-lawn-fertilization/");
const rawLd = scripts.map((s) => JSON.stringify(s)).join(" ");
check("no review or aggregateRating anywhere in JSON-LD", !/"aggregateRating"/.test(rawLd) && !/"@type":"Review"/.test(rawLd) && !/"@type":"AggregateRating"/.test(rawLd));

// Required links
const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
for (const href of [
  "/lawn-care-price-calculator/",
  "/home-services/",
  "/quote-checker/",
  "/guides/how-to-price-lawn-care-jobs/",
]) {
  check(`links to ${href}`, hrefs.includes(href));
}

// Sources
const sources = [
  "https://www.k-state.edu/turf/resources/lawn-problem-solver/maintenance/fertilizing/",
  "https://yardandgarden.extension.iastate.edu/faq/when-should-i-fertilize-my-lawn",
  "https://ag.purdue.edu/department/hla/extension/extension-publications-library/ext-pubs/ay-22-w.html",
  "https://www.epa.gov/pesticide-registration/pesticide-registration-manual-chapter-1-overview-requirements-pesticide",
  "https://extension.illinois.edu/blogs/pesticide-news/2026-01-23-answers-common-questions-about-pesticide-licensing-training-and",
  "https://extension.missouri.edu/publications/g855",
  "https://www.fdacs.gov/Business-Services/Pest-Control/Pest-Control-FAQ/Do-commercial-fertilizer-applicators-need-to-be-licensed-to-apply-fertilizers",
];
for (const url of sources) {
  check(`cites ${url}`, html.includes(`href="${url}"`));
}

// Worked example arithmetic (example data, 8,000 sq ft etc.)
const bags = 8000 / 5000;
const product = bags * 40;
const hours = (15 / 60) * (8000 / 1000) + 0.5;
const labor = hours * 22;
const direct = product + labor;
const overhead = direct * 0.2;
const cost = direct + overhead;
const priceBefore = cost / (1 - 0.3);
const price = Math.max(priceBefore, 175);
const annual = price * 4;
const monthly = annual / 12;
const profitRound = price - cost;
const profitYear = profitRound * 4;
check("example labeled as example data", /example data/i.test(html) && /not a recommended/i.test(html));
check("worked example cost $142.80", html.includes("$142.80") && Math.abs(cost - 142.8) < 0.005);
check("worked example price $204.00", html.includes("$204.00") && Math.abs(price - 204) < 0.005);
check("worked example annual $816.00", html.includes("$816.00") && Math.abs(annual - 816) < 0.005);
check("worked example monthly $68.00", html.includes("$68.00") && Math.abs(monthly - 68) < 0.005);
check("worked example profit/round $61.20", html.includes("$61.20") && Math.abs(profitRound - 61.2) < 0.005);
check("worked example profit/year $244.80", html.includes("$244.80") && Math.abs(profitYear - 244.8) < 0.005);
check("min-binds what-if $250 / $1,000", html.includes("$250") && html.includes("$1,000"));
check("tells reader to use their own numbers", /use your own/i.test(html));
check("no invented market fertilizer price range card", !/typical (market )?rate of \$/.test(html) && !/average fertilization (program )?costs? \$/.test(html));

// Wiring
const sitemap = read("sitemap.xml");
check("sitemap lists the guide", sitemap.includes("https://quoteloom.github.io/guides/how-to-price-lawn-fertilization/") && sitemap.includes("<lastmod>2026-11-28</lastmod>"));
const guidesIndex = read("guides/index.html");
check("guides index links the guide", guidesIndex.includes('href="/guides/how-to-price-lawn-fertilization/"'));
const hub = read("home-services/index.html");
check("hub page links the guide", hub.includes('href="/guides/how-to-price-lawn-fertilization/"'));
const hubLists = [...hub.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
function findItemList(o) {
  if (o && typeof o === "object") {
    if (o["@type"] === "ItemList" && Array.isArray(o.itemListElement)) return o;
    for (const v of Object.values(o)) {
      const found = findItemList(v);
      if (found) return found;
    }
  }
  return null;
}
const il = hubLists.map(findItemList).find(Boolean);
check("hub ItemList includes the guide", !!(il && il.itemListElement.some((e) => (e.url || "") === "https://quoteloom.github.io/guides/how-to-price-lawn-fertilization/")));
const positions = il ? il.itemListElement.map((e) => e.position) : [];
check("hub ItemList positions are 1..n", positions.length > 0 && positions.every((p, i) => p === i + 1), JSON.stringify(positions.slice(0, 5)) + ".." + positions.slice(-2));

const productPage = read("lawn-care-price-calculator/index.html");
check("product page mentions Fertilization & Treatment Programs tab", /Fertilization &amp; Treatment Programs tab/.test(productPage));
check("product page links the guide", productPage.includes('href="/guides/how-to-price-lawn-fertilization/"'));
check("product page keeps data-buy lawn-care CTA", productPage.includes('data-buy="lawn-care"') && productPage.includes("https://quoteloom.gumroad.com/l/lawn-care-calculator"));

console.log(`\n${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
