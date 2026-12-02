const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
let n = 0, fail = 0;
function check(name, cond, extra) { n++; if (cond) console.log(`ok  ${name}`); else { fail++; console.log(`FAIL  ${name}${extra != null ? " - " + extra : ""}`); } }
const read = (r) => fs.readFileSync(path.join(ROOT, r), "utf8");

const G = "guides/pressure-washing-business-plan/index.html";
const g = read(G);
const TITLE = "How to Write a Pressure Washing Business Plan (Using Your Own Rates)";
const H1 = "How to write a pressure washing business plan (using your own rates)";
check("file exists", fs.existsSync(path.join(ROOT, G)));
check("title", g.includes(`<title>${TITLE} | Quoteloom</title>`));
check("h1", g.includes(`<h1>${H1}</h1>`));
check("canonical unchanged slug", g.includes('<link rel="canonical" href="https://quoteloom.github.io/guides/pressure-washing-business-plan/">'));
check("published 2026-12-02", g.includes("Published 2026-12-02"));
const lds = [...g.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
check("Article, Breadcrumb and FAQPage JSON-LD", lds.length === 3 && lds[0]["@type"] === "Article" && lds[1]["@type"] === "BreadcrumbList" && lds[2]["@type"] === "FAQPage");
check("Article headline and dates", lds[0].headline === TITLE && lds[0].datePublished === "2026-12-02" && lds[0].dateModified === "2026-12-02");
check("Breadcrumb last item", lds[1].itemListElement[2].name === TITLE && lds[1].itemListElement[2].item.endsWith("/guides/pressure-washing-business-plan/"));
check("FAQ JSON-LD has 5 questions matching visible h3", lds[2].mainEntity.length === 5 && lds[2].mainEntity.every((q) => g.includes(`<h3>${q.name.replace(/&/g, "&amp;")}</h3>`)));

// Required tool links
for (const u of [
  "/pressure-washing-price-calculator/",
  "/guides/how-much-to-charge-for-pressure-washing/#rate-planning",
  "/guides/pressure-washing-price-per-square-foot/",
  "/guides/how-to-price-house-washing/",
  "/guides/how-to-price-roof-soft-washing/",
  "/guides/minimum-charge-walk-away-price/",
  "/guides/how-to-compare-quoted-vs-actual-job-cost/",
  "/pressure-washing-business-starter-kit/",
]) check(`links to ${u}`, g.includes(`href="${u}"`));

check("CTA to starter kit page", /href="\/pressure-washing-business-starter-kit\/"/.test(g));
check("buy button is static a.cta with data-buy", /<a class="cta" href="https:\/\/quoteloom.gumroad.com\/l\/pressure-washing-calculator" data-buy="pressure-washing"/.test(g));
check("says it is not a second paid pack", /not a second paid (plan )?pack/.test(g));
check("does not publish year-one revenue or typical startup costs", /does not publish year-one revenue/.test(g) && /typical startup-cost/.test(g));
check("placeholders labeled, not market rates", /labeled example \/ placeholder rates/.test(g) && /not market rates/.test(g));
check("reuses existing calculator placeholders", g.includes("$0.20 per sq ft") && g.includes("$250 minimum") && g.includes("$866.40"));
check("no invented year-one revenue figure", !/year-one revenue of \$|typical startup cost of \$|first-year (sales|revenue) of \$/i.test(g));
check("house-cleaning is a section, not a second URL", /house-cleaning section to the same plan/.test(g) && g.includes("/house-cleaning-price-calculator/") && g.includes("/guides/how-to-price-house-cleaning-jobs/"));
check("12-month milestone list is something the reader types", /12-month milestone list you type yourself/.test(g) && /Leave the dollars in this list blank/.test(g));

// Hub cards and cross-links
for (const [hub, needle] of [
  ["guides/index.html", '<a href="/guides/pressure-washing-business-plan/">How to write a pressure washing business plan</a>'],
  ["home-services/index.html", '<a href="/guides/pressure-washing-business-plan/">How to write a pressure washing business plan</a>'],
  ["index.html", "<h3>How to write a pressure washing business plan</h3>"],
]) check(`card on ${hub}`, read(hub).includes(needle));
const il = [...read("home-services/index.html").matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "CollectionPage").mainEntity.itemListElement;
check("home-services ItemList includes guide and positions are sequential", il.some((i) => i.url.endsWith("/guides/pressure-washing-business-plan/")) && il.every((i, k) => i.position === k + 1));
check("pricing guide links here", read("guides/how-much-to-charge-for-pressure-washing/index.html").includes("/guides/pressure-washing-business-plan/"));
check("starter kit page links here", read("pressure-washing-business-starter-kit/index.html").includes("/guides/pressure-washing-business-plan/"));
check("sitemap entry", read("sitemap.xml").includes("<loc>https://quoteloom.github.io/guides/pressure-washing-business-plan/</loc>"));

console.log(`\n${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
