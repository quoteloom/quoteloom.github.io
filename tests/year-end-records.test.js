const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

let n = 0, fail = 0;
function check(name, cond) {
  n += 1;
  if (!cond) {
    fail += 1;
    console.log("FAIL", name);
  }
}

const rel = "guides/home-service-year-end-records-checklist/index.html";
const html = read(rel);
const TITLE = "Home-Service Year-End Records Checklist for Tax Season";
check("title", html.includes(`<title>${TITLE} | Quoteloom</title>`));
check("H1", html.includes("<h1>Home-service year-end records checklist for tax season</h1>"));
check("canonical", html.includes('href="https://quoteloom.github.io/guides/home-service-year-end-records-checklist/"'));
check("visible last-reviewed date", /Last reviewed:\s*December 2026/.test(html));
check("no invented author persona", !/I'm (a |an )|as a (veteran|professional|certified)/i.test(html));

const disclaimer = /general record-keeping information/i.test(html) && /not tax or legal advice/i.test(html) && /consult a tax professional/i.test(html);
check("disclaimer present: general record-keeping, not tax or legal advice, consult a professional", disclaimer);

check("has what-to-gather section", /<h2>What to gather<\/h2>/.test(html));
check("has records-by-job section", /<h2>Records by job<\/h2>/.test(html));
check("has questions-for-a-preparer section", /<h2>Questions to bring to a preparer<\/h2>/.test(html));
check("blank job table has no dollar figures", /<table>[\s\S]*?<\/table>/.test(html) && !/\$\d/.test(html.match(/<table>[\s\S]*?<\/table>/)[0]));
check("page invents no dollar amounts", !/\$\d/.test(html));

const researchPaths = [
  path.join(root, "research/irs-year-end-records.md"),
  path.join(root, "../research/irs-year-end-records.md"),
];
const researchFile = researchPaths.find((p) => fs.existsSync(p));
check("research file exists", !!researchFile);
const research = researchFile ? fs.readFileSync(researchFile, "utf8") : "";
check("research file records fetch date 2026-12-03", /Fetch date:.*2026-12-03/.test(research) && /HTTP 200/.test(research));

const cited = [
  "https://www.irs.gov/publications/p583",
  "https://www.irs.gov/businesses/small-businesses-self-employed/recordkeeping",
  "https://www.irs.gov/publications/p463",
];
for (const u of cited) {
  check("page links to " + u, html.includes(`href="${u}"`));
  check("research file records " + u, research.includes(u));
}
check("EITC Central URL is in the research file but not linked on the page",
  research.includes("https://www.irs.gov/tax-professionals/eitc-central/recordkeeping") &&
  !html.includes("https://www.irs.gov/tax-professionals/eitc-central/recordkeeping"));
const irsHrefs = [...html.matchAll(/href="(https:\/\/www\.irs\.gov\/[^"]+)"/g)].map((m) => m[1]);
check("every irs.gov href on the page is in the research file", irsHrefs.length >= 3 && irsHrefs.every((u) => research.includes(u)));

const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
  try { return JSON.parse(m[1]); } catch (e) { return { parseError: e.message }; }
});
check("all JSON-LD blocks parse", blocks.every((d) => !d.parseError));
const types = blocks.map((d) => d["@type"]);
check("JSON-LD has Article", types.includes("Article"));
check("JSON-LD has BreadcrumbList", types.includes("BreadcrumbList"));
check("JSON-LD has FAQPage", types.includes("FAQPage"));
check("JSON-LD has no Product", !types.includes("Product"));
const art = blocks.find((d) => d["@type"] === "Article") || {};
check("Article dates are 2026-12-03 and author is the organization", art.datePublished === "2026-12-03" && art.dateModified === "2026-12-03" && art.author && art.author.name === "Quoteloom");
const allLd = JSON.stringify(blocks);
check("no Review or AggregateRating markup", !/"Review"/.test(allLd) && !/AggregateRating/.test(allLd) && blocks.every((d) => d.review == null && d.aggregateRating == null));
check("FAQ JSON-LD questions match visible h3", (blocks.find((d) => d["@type"] === "FAQPage") || { mainEntity: [] }).mainEntity.every((q) => html.includes(`<h3>${q.name}</h3>`)));
check("no data-buy or Gumroad checkout CTA", !/data-buy=/.test(html) && !/gumroad\.com\/l\//i.test(html));

const twoWay = [
  ["guides/january-rate-review/index.html", "january-rate-review"],
  ["guides/how-to-compare-quoted-vs-actual-job-cost/index.html", "quoted-vs-actual"],
  ["quote-maker/index.html", "Quote Maker"],
  ["invoice-maker/index.html", "Invoice Maker"],
  ["pressure-washing-price-calculator/index.html", "PW calculator"],
  ["house-cleaning-price-calculator/index.html", "house cleaning calculator"],
  ["lawn-care-price-calculator/index.html", "lawn calculator"],
  ["snow-removal-price-calculator/index.html", "snow calculator"],
];
check("guide links to January rate review", html.includes('href="/guides/january-rate-review/"'));
check("guide links to Quote Maker and Invoice Maker", html.includes('href="/quote-maker/"') && html.includes('href="/invoice-maker/"'));
check("guide links to quoted-vs-actual guide", html.includes('href="/guides/how-to-compare-quoted-vs-actual-job-cost/"'));
check("guide links to PW, house cleaning, lawn and snow calculators",
  html.includes('href="/pressure-washing-price-calculator/"') &&
  html.includes('href="/house-cleaning-price-calculator/"') &&
  html.includes('href="/lawn-care-price-calculator/"') &&
  html.includes('href="/snow-removal-price-calculator/"'));
check("guide links to the home-services hub", html.includes('href="/home-services/"'));
for (const [file, label] of twoWay) {
  check(label + " links back to the checklist", read(file).includes('href="/guides/home-service-year-end-records-checklist/"'));
}

const cardNeedles = [
  ["guides/index.html", '<a href="/guides/home-service-year-end-records-checklist/">Home-service year-end records checklist for tax season</a>'],
  ["home-services/index.html", '<a href="/guides/home-service-year-end-records-checklist/">Home-service year-end records checklist for tax season</a>'],
  ["index.html", "<h3>Home-service year-end records checklist for tax season</h3>"],
];
for (const [hub, needle] of cardNeedles) {
  check("card on " + hub, read(hub).includes(needle));
}
const il = [...read("home-services/index.html").matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "CollectionPage").mainEntity.itemListElement;
check("home-services ItemList includes the guide and positions are sequential",
  il.some((i) => i.url.endsWith("/guides/home-service-year-end-records-checklist/")) && il.every((i, k) => i.position === k + 1));

const sitemap = read("sitemap.xml");
const llms = read("llms.txt");
const llmsFull = read("llms-full.txt");
const feed = read("feed.xml");
const rss = read("rss.xml");
check("sitemap includes the guide", sitemap.includes("https://quoteloom.github.io/guides/home-service-year-end-records-checklist/"));
check("llms.txt includes the guide", /home-service-year-end-records-checklist/.test(llms));
check("llms-full.txt includes the guide", /home-service-year-end-records-checklist/.test(llmsFull));
check("Atom feed includes the guide", feed.includes("https://quoteloom.github.io/guides/home-service-year-end-records-checklist/"));
check("RSS includes the guide", rss.includes("https://quoteloom.github.io/guides/home-service-year-end-records-checklist/"));

if (fail) {
  console.log(`${n - fail}/${n} PASS`);
  process.exit(1);
}
console.log(`${n - fail}/${n} PASS`);
process.exit(0);
