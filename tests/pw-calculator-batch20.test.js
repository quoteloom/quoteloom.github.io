const fs = require("fs");
const path = require("path");
const { pressureWash, money, fmtNum } = require("../assets/pressure-washing.js");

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

const html = read("pressure-washing-price-calculator/index.html");
const TITLE = "<title>Free Pressure Washing (Power Washing) Pricing and Cost Estimate Calculator | Quoteloom</title>";
check("title unchanged", html.includes(TITLE));
check("H1 unchanged", html.includes("<h1>Free pressure washing and power washing pricing and cost estimate calculator</h1>"));
check("visible last-reviewed date is December 2026", /Last reviewed:\s*December 2026/.test(html));
check("no invented author persona", !/I'm (a |an )|as a (veteran|professional|certified)/i.test(html));

function visibleWords(page) {
  const main = page.match(/<main>([\s\S]*)<\/main>/);
  let text = main ? main[1] : page;
  text = text.replace(/<script[\s\S]*?<\/script>/g, " ");
  text = text.replace(/<style[\s\S]*?<\/style>/g, " ");
  text = text.replace(/<[^>]+>/g, " ");
  text = text.replace(/&[a-zA-Z]+;/g, " ");
  return text.split(/\s+/).filter(Boolean);
}
const wordCount = visibleWords(html).length;
check("visible main word count is 1800-2800 (got " + wordCount + ")", wordCount >= 1800 && wordCount <= 2800);

check("has what-goes-into section", /<h2>What goes into a pressure washing estimate<\/h2>/.test(html));
check("has worked-example section", /<h2>Worked example: the default house, driveway and gutter job<\/h2>/.test(html));
check("has common-mistakes section", /<h2>Common estimating mistakes<\/h2>/.test(html));
check("has methodology section", /<h2>Methodology and limitations<\/h2>/.test(html));
check("has Other free tools strip", /<h2>Other free tools<\/h2>/.test(html));

check("related guides include 2027 pricing guide", /Related guides:[\s\S]*href="\/guides\/how-much-to-charge-for-pressure-washing\/"/.test(html));
check("related guides include business-plan guide", /Related guides:[\s\S]*href="\/guides\/pressure-washing-business-plan\/"/.test(html));
check("Other free tools links to Quote Maker", /<h2>Other free tools<\/h2>[\s\S]*href="\/quote-maker\/"/.test(html));

const exampleStart = html.indexOf("<h2>Worked example: the default house, driveway and gutter job</h2>");
const exampleEnd = html.indexOf("<h2>Common estimating mistakes</h2>");
const example = exampleStart >= 0 && exampleEnd > exampleStart ? html.slice(exampleStart, exampleEnd) : "";
check("worked example is present", example.length > 200);

const inputs = {
  qty: [2400, 900, 0, 0, 180],
  discountPct: 5,
  miles: 24,
  cpm: 0.7,
  setupHours: 0.75,
  laborRate: 22,
  crew: 2,
  targetPct: 35,
  fixedCost: 0,
};
check("example labels house 2,400 sq ft", /2,400 sq ft/.test(example));
check("example labels driveway 900 sq ft", /900 sq ft/.test(example));
check("example labels gutters 180 linear ft", /180 linear ft/.test(example));
check("example labels 5% discount", /5% discount/.test(example));
check("example labels 24 round-trip miles at $0.70", /24 round-trip miles at \$0\.70/.test(example));
check("example labels 0.75 setup hours", /0\.75 setup hours/.test(example));
check("example labels two-person crew at $22", /two-person crew at \$22/.test(example));
check("example labels 35% target margin", /35% target margin/.test(example));
check("example says deck and roof stay at 0", /Deck and roof stay at 0/.test(example));

const r = pressureWash(inputs);
check("formula quoted is 866.4", Math.abs(r.quoted - 866.4) < 1e-9);
check("formula cost is 311.3", Math.abs(r.cost - 311.3) < 1e-9);
check("example shows quoted " + money(r.quoted), example.includes(money(r.quoted)));
check("example shows crew hours 5.275 and display " + fmtNum(r.crewHours, 2), example.includes("5.275") && example.includes(fmtNum(r.crewHours, 2)));
check("example shows labor " + money(r.labor), example.includes(money(r.labor)));
check("example shows chemicals " + money(r.chem), example.includes(money(r.chem)));
check("example shows travel " + money(r.travel), example.includes(money(r.travel)));
check("example shows job cost " + money(r.cost), example.includes(money(r.cost)));
check("example shows profit " + money(r.profit), example.includes(money(r.profit)));
check("example shows margin " + fmtNum(r.margin * 100, 1) + "%", example.includes(fmtNum(r.margin * 100, 1) + "%"));
check("example shows min price " + money(r.minPrice), example.includes(money(r.minPrice)));
check("example shows subtotal $912.00", example.includes("$912.00"));

const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
  try { return JSON.parse(m[1]); } catch (e) { return { parseError: e.message, raw: m[1] }; }
});
check("all JSON-LD blocks parse", blocks.every((d) => !d.parseError));
const types = blocks.map((d) => d["@type"]);
for (const typ of ["FAQPage", "Product", "WebApplication", "BreadcrumbList"]) {
  check("JSON-LD includes " + typ, types.includes(typ));
}
const app = blocks.find((d) => d["@type"] === "WebApplication") || {};
check("WebApplication applicationCategory is BusinessApplication", app.applicationCategory === "BusinessApplication");
check("WebApplication has a free Offer priced 0 USD", !!(app.offers && app.offers["@type"] === "Offer" && String(app.offers.price) === "0" && app.offers.priceCurrency === "USD"));
const crumbs = blocks.find((d) => d["@type"] === "BreadcrumbList") || {};
check("BreadcrumbList has Home and Home services", Array.isArray(crumbs.itemListElement) && crumbs.itemListElement.some((x) => x.name === "Home") && crumbs.itemListElement.some((x) => /Home services/i.test(x.name || "")));
const allLd = JSON.stringify(blocks);
check("no Review or AggregateRating markup", !blocks.some((d) => {
  const typ = [].concat(d["@type"] || []);
  return typ.includes("Review") || typ.includes("AggregateRating") || d.review != null || d.aggregateRating != null;
}) && !/"Review"/.test(allLd) && !/AggregateRating/.test(allLd));

const ctas = [...html.matchAll(/<a\b[^>]*class="cta"[^>]*>/g)].map((m) => m[0]);
const buyCtas = ctas.filter((a) => /data-buy=/.test(a));
check("buy CTAs are static a.cta with data-buy (found " + buyCtas.length + ")", buyCtas.length >= 1 && buyCtas.every((a) => a.startsWith("<a") && /data-buy=/.test(a)));

const guideAnchors = [
  ["guides/how-to-price-driveway-concrete-cleaning/index.html", "pressure washing estimate calculator"],
  ["guides/how-to-price-house-washing/index.html", "Free pressure washing estimate calculator"],
  ["guides/how-to-write-a-cleaning-quote/index.html", "Free pressure washing estimate calculator"],
  ["guides/how-to-price-roof-soft-washing/index.html", "pressure washing estimate calculator"],
  ["guides/how-to-compare-quoted-vs-actual-job-cost/index.html", "pressure washing estimate calculator"],
  ["guides/minimum-charge-walk-away-price/index.html", "pressure washing estimate calculator"],
  ["guides/track-jobs-quotes-invoices-in-notion/index.html", "pressure washing estimate calculator"],
];
for (const [rel, anchor] of guideAnchors) {
  const g = read(rel);
  const re = new RegExp(`href="/pressure-washing-price-calculator/[^"]*">` + anchor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "<");
  check(rel + " uses estimate-calculator anchor", re.test(g));
}


function visibleMain(page) {
  const main = page.match(/<main>([\s\S]*)<\/main>/);
  let text = main ? main[1] : page;
  text = text.replace(/<script[\s\S]*?<\/script>/g, " ");
  text = text.replace(/<style[\s\S]*?<\/style>/g, " ");
  text = text.replace(/<[^>]+>/g, " ");
  text = text.replace(/&[a-zA-Z]+;/g, " ");
  return text;
}
const visPw = visibleMain(html);
function countPhrase(s, phrase) {
  const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  return (s.match(re) || []).length;
}
check("intro or estimate section has power washing estimate", countPhrase(visPw, "power washing estimate") >= 1);
check("visible phrase pressure washing estimates", countPhrase(visPw, "pressure washing estimates") >= 1);
check("visible phrase pressure washing quote", countPhrase(visPw, "pressure washing quote") >= 1);
check("visible phrase power washing quote tool", countPhrase(visPw, "power washing quote tool") === 1);
check("visible phrase pressure washing cost calculator", countPhrase(visPw, "pressure washing cost calculator") === 1);
check("H2 Power washing vs pressure washing: how the estimate changes", /<h2[^>]*>Power washing vs pressure washing: how the estimate changes<\/h2>/.test(html));
check("power-vs-pressure section cites Joist and Thumbtack", /joist\.com\/workshop\/estimating-pricing\/pressure-washing-pricing-guide\//.test(html) && /thumbtack\.com\/p\/power-washing-prices/.test(html));
check("power-vs-pressure cites Thumbtack updated November 19, 2026", /November 19, 2026/.test(html));
check("power-vs-pressure does not quote a dollar gap", !/\$\d/.test((html.split("Power washing vs pressure washing: how the estimate changes")[1] || "").split("<h2>")[0]));
check("power-vs-pressure links pricing guide and per-sq-ft guide", /Power washing vs pressure washing[\s\S]*href="\/guides\/how-much-to-charge-for-pressure-washing\/"[\s\S]*href="\/guides\/pressure-washing-price-per-square-foot\//.test(html));
check("title and H1 still not retitled", html.includes(TITLE) && html.includes("<h1>Free pressure washing and power washing pricing and cost estimate calculator</h1>"));
const pwBuy = [...html.matchAll(/<a\b[^>]*class="cta"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
check("PW buy CTAs unchanged", pwBuy.some((a) => /data-buy="pressure-washing"/.test(a) && /Get the Starter Kit: US\$12/.test(a)) && pwBuy.some((a) => /data-buy="home-services-bundle"/.test(a) && /Get the Home Services Business Kit: US\$25/.test(a)));
check("ES pressure washing page was not edited in this job", !read("es/pressure-washing-price-calculator/index.html").includes("Power washing vs pressure washing: how the estimate changes"));

if (fail) {
  console.log(`${n - fail}/${n} PASS`);
  process.exit(1);
}
console.log(`${n - fail}/${n} PASS`);
process.exit(0);
