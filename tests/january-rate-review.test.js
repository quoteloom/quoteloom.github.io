const fs = require("fs");
const path = require("path");
const R = require("../assets/january-rate-review.js");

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
function eq(name, a, b) {
  check(name, Object.is(a, b) || a === b, a, b);
  if (!(Object.is(a, b) || a === b)) console.log(" ", a, "!==", b);
}

// Labeled example from the page: 20 clients, $150 → $165, 2 visits/month, assume 2 leave, $90 cost
const ex = R.reviewRates({
  clients: 20, lost: 2, visitsPerMonth: 2,
  currentRate: 150, proposedRate: 165, costPerVisit: 90
});
eq("example ok", ex.ok, true);
eq("remaining", ex.remaining, 18);
eq("monthly revenue now", ex.monthlyRevenueNow, 6000);
eq("monthly revenue after", ex.monthlyRevenueAfter, 5940);
eq("monthly revenue change", ex.monthlyRevenueChange, -60);
eq("annual revenue change", ex.annualRevenueChange, -720);
eq("monthly contribution now", ex.monthlyContributionNow, 2400);
eq("monthly contribution after", ex.monthlyContributionAfter, 2700);
eq("monthly contribution change", ex.monthlyContributionChange, 300);
eq("annual contribution change", ex.annualContributionChange, 3600);
eq("has cost", ex.hasCost, true);

const noCost = R.reviewRates({
  clients: 20, lost: 2, visitsPerMonth: 2,
  currentRate: 150, proposedRate: 165, costPerVisit: ""
});
eq("blank cost omits contribution", noCost.hasCost, false);
eq("blank cost contribution is null", noCost.monthlyContributionChange, null);
eq("blank cost still has revenue change", noCost.monthlyRevenueChange, -60);

const bad = R.reviewRates({
  clients: 10, lost: 11, visitsPerMonth: 2,
  currentRate: 100, proposedRate: 110, costPerVisit: 40
});
eq("lost > clients is not ok", bad.ok, false);
check("lost-exceeds-clients error", bad.errors.includes("lost-exceeds-clients"));

eq("zero lost keeps all clients", R.reviewRates({
  clients: 10, lost: 0, visitsPerMonth: 4,
  currentRate: 80, proposedRate: 90, costPerVisit: ""
}).monthlyRevenueChange, 400);

const notices = R.fillNotices({
  service: "biweekly house cleaning",
  effectiveDate: "1 February 2027",
  currentRate: 150,
  proposedRate: 165
});
check("same-scope notice has both rates and date", /\$150\.00/.test(notices.sameScope) && /\$165\.00/.test(notices.sameScope) && /1 February 2027/.test(notices.sameScope) && /scope of the work stays the same/.test(notices.sameScope));
check("discuss-scope notice does not impose a change", /No rate change is in effect until we agree/.test(notices.discussScope));

const g = read("guides/january-rate-review/index.html");
check("canonical", g.includes('href="https://quoteloom.github.io/guides/january-rate-review/"'));
check("h1", g.includes("<h1>January rate review for recurring home-service work (using your own numbers)</h1>"));
check("published date", g.includes("Published 2026-12-02"));
check("no typical raise invented", !/typical (raise|increase|price hike) of/i.test(g) && !/typical cancellation/i.test(g) && !/expect \d+% (of )?clients to leave/i.test(g));
check("placeholders labeled", /EXAMPLE \/ PLACEHOLDER/.test(g) && /not a market survey/.test(g));
check("not legal advice", /not legal advice/i.test(g) && /does not change an existing contract/.test(g));
check("does not promise clients stay", /does not promise that customers will stay/.test(g));
check("links house cleaning calculator", g.includes("/house-cleaning-price-calculator/"));
check("links lawn care calculator", g.includes("/lawn-care-price-calculator/"));
check("links quote maker", g.includes("/quote-maker/"));
check("links minimum charge", g.includes("/guides/minimum-charge-walk-away-price/"));
check("planner fields present", /id="rr-current"/.test(g) && /id="rr-proposed"/.test(g) && /id="rr-visits"/.test(g) && /id="rr-lost"/.test(g) && /id="rr-clients"/.test(g) && /id="rr-cost"/.test(g));
check("two notice templates", /id="rr-notice-same"/.test(g) && /id="rr-notice-scope"/.test(g));
check("script included", g.includes('src="/assets/january-rate-review.js"'));
check("no invented market rate table", !/typical rate in (your )?city/i.test(g));

const lds = [...g.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
const article = lds.find((d) => d["@type"] === "Article");
const crumbs = lds.find((d) => d["@type"] === "BreadcrumbList");
const faq = lds.find((d) => d["@type"] === "FAQPage");
check("Article JSON-LD", article && article.headline.includes("January Rate Review") && article.datePublished === "2026-12-02" && article.dateModified === "2026-12-02" && article.mainEntityOfPage["@id"].endsWith("/guides/january-rate-review/"));
check("Breadcrumb JSON-LD", crumbs && crumbs.itemListElement.length === 3 && crumbs.itemListElement[2].item.endsWith("/guides/january-rate-review/"));
check("short FAQPage", faq && faq.mainEntity.length === 3);
check("visible FAQ matches", /Does this page recommend a typical January raise\?/.test(g) && /Are the notice templates a legal notice\?/.test(g));
check("FAQ answers visible", /There is no typical raise percentage here/.test(g));

for (const [hub, needle] of [
  ["guides/index.html", '<a href="/guides/january-rate-review/">January rate review for recurring home-service work</a>'],
  ["home-services/index.html", '<a href="/guides/january-rate-review/">January rate review for recurring home-service work</a>'],
  ["index.html", "<h3>January rate review for recurring home-service work</h3>"],
]) check(`card on ${hub}`, read(hub).includes(needle));

const il = [...read("home-services/index.html").matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "CollectionPage").mainEntity.itemListElement;
check("home-services ItemList includes guide and positions are sequential", il.some((i) => i.url.endsWith("/guides/january-rate-review/")) && il.every((i, k) => i.position === k + 1));
check("house-cleaning guide links here", read("guides/how-to-price-house-cleaning-jobs/index.html").includes("/guides/january-rate-review/"));
check("lawn-care guide links here", read("guides/how-to-price-lawn-care-jobs/index.html").includes("/guides/january-rate-review/"));
check("house-cleaning calculator links here", read("house-cleaning-price-calculator/index.html").includes("/guides/january-rate-review/"));
check("lawn-care calculator links here", read("lawn-care-price-calculator/index.html").includes("/guides/january-rate-review/"));
check("sitemap entry", read("sitemap.xml").includes("<loc>https://quoteloom.github.io/guides/january-rate-review/</loc>"));
check("no gumroad product claim for this kit", !/gumroad.com\/l\/january/i.test(g) && !/paid workbook includes a rate-review tab/i.test(g));

console.log(`${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
