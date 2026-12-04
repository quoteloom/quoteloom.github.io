const fs = require("fs");
const path = require("path");
const { snowRemoval, money, fmtNum } = require("../assets/snow-removal.js");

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
function close(a, b, eps) {
  return Math.abs(a - b) <= (eps == null ? 1e-9 : eps);
}

const DEFAULTS = {
  priceMode: "tier",
  size: "medium",
  smallPrice: 50,
  mediumPrice: 80,
  largePrice: 110,
  area: 800,
  ppu: 0.1,
  depth: 6,
  triggerIn: 2,
  baseUpToIn: 4,
  surchargeMode: "perInch",
  extraPerInch: 12,
  midFromIn: 6,
  midMult: 1.25,
  heavyFromIn: 10,
  heavyMult: 1.5,
  saltMode: "perApplication",
  saltRate: 25,
  saltQty: 2,
  saltApps: 1,
  minimum: 40,
  expectedPushes: 10,
  contractPrice: 850,
  crew: 2,
  laborRate: 22,
  minutesPerPush: 45,
  miles: 12,
  cpm: 0.7,
  equipMode: "perPush",
  equipRate: 15,
  saltCost: 8,
  targetPct: 30,
};

const r0 = snowRemoval(DEFAULTS);
check("default quoted is 129", close(r0.quoted, 129));
check("default surcharge is 24", close(r0.surcharge, 24));
check("default push is 104", close(r0.pushPrice, 104));
check("default salt is 25", close(r0.saltPrice, 25));
check("default subtotal is 129", close(r0.subtotal, 129));
check("default labor is 33", close(r0.labor, 33));
check("default travel is 8.40", close(r0.travel, 8.4));
check("default equipment is 15", close(r0.equipment, 15));
check("default salt cost is 8", close(r0.saltCost, 8));
check("default cost is 64.40", close(r0.cost, 64.4));
check("default profit is 64.60", close(r0.profit, 64.6));
check("default margin is ~50.1%", close(r0.margin, 64.6 / 129));
check("default min price is 92", close(r0.minPrice, 92));
check("default meets target", r0.meetsTarget === true && r0.dispatched === true);
check("default break-even is 850/129", close(r0.breakEvenPushes, 850 / 129));
check("default season per-push revenue is 1290", close(r0.seasonPerPushRevenue, 1290));
check("default season contract profit is 206", close(r0.seasonContractProfit, 206));

const small = snowRemoval({ ...DEFAULTS, size: "small" });
check("small tier uses smallPrice 50", close(small.basePrice, 50) && close(small.pushPrice, 74));
const large = snowRemoval({ ...DEFAULTS, size: "large" });
check("large tier uses largePrice 110", close(large.basePrice, 110) && close(large.pushPrice, 134));

const sqft = snowRemoval({ ...DEFAULTS, priceMode: "sqft" });
check("sqft mode is area × rate", close(sqft.basePrice, 80) && close(sqft.pushPrice, 104));

const below = snowRemoval({ ...DEFAULTS, depth: 1 });
check("below trigger: no dispatch, zero quote and cost", below.dispatched === false && below.quoted === 0 && below.cost === 0 && below.saltPrice === 0 && below.breakEvenPushes == null);

const noSnow = snowRemoval({ ...DEFAULTS, depth: 0, triggerIn: 0 });
check("zero depth is not a visit even if trigger is 0", noSnow.dispatched === false && noSnow.quoted === 0);

const neg = snowRemoval({ ...DEFAULTS, mediumPrice: -80, extraPerInch: -12, laborRate: -22, miles: -12, expectedPushes: -4, contractPrice: -10 });
check("negative inputs clamp to zero base and no surcharge dollars", close(neg.basePrice, 0) && close(neg.surcharge, 0) && close(neg.labor, 0) && close(neg.travel, 0) && close(neg.expectedPushes, 0) && close(neg.contractPrice, 0));

const minHit = snowRemoval({ ...DEFAULTS, mediumPrice: 10, extraPerInch: 0, saltApps: 0, minimum: 100 });
check("minimum binds when subtotal is lower", minHit.minApplied === true && close(minHit.subtotal, 10) && close(minHit.quoted, 100));

const exactBase = snowRemoval({ ...DEFAULTS, depth: 4, saltApps: 0 });
check("depth at base-up-to adds no per-inch surcharge", close(exactBase.surcharge, 0) && close(exactBase.pushPrice, 80) && close(exactBase.quoted, 80));

const mid = snowRemoval({ ...DEFAULTS, surchargeMode: "multiplier", saltApps: 0 });
check("mid multiplier 1.25 at 6 in", close(mid.multiplier, 1.25) && close(mid.surcharge, 0) && close(mid.pushPrice, 100) && close(mid.quoted, 100));

const heavy = snowRemoval({ ...DEFAULTS, surchargeMode: "multiplier", depth: 10, saltApps: 0 });
check("heavy multiplier 1.5 wins at 10 in", close(heavy.multiplier, 1.5) && close(heavy.pushPrice, 120));

const lightMult = snowRemoval({ ...DEFAULTS, surchargeMode: "multiplier", depth: 3, saltApps: 0 });
check("below mid threshold uses 1×", close(lightMult.multiplier, 1) && close(lightMult.pushPrice, 80));

const saltFt = snowRemoval({ ...DEFAULTS, saltMode: "perSqFt", saltRate: 0.02, saltQty: 800, saltApps: 1 });
check("salt per sq ft is rate × qty × apps", close(saltFt.saltPrice, 16));

const saltBag = snowRemoval({ ...DEFAULTS, saltMode: "perBag", saltRate: 8, saltQty: 2, saltApps: 1 });
check("salt per bag is rate × bags × apps", close(saltBag.saltPrice, 16));

const noSalt = snowRemoval({ ...DEFAULTS, saltApps: 0, saltCost: 8 });
check("zero salt applications skips salt price and cost", close(noSalt.saltPrice, 0) && close(noSalt.saltCost, 0) && close(noSalt.quoted, 104));

const perHour = snowRemoval({ ...DEFAULTS, equipMode: "perHour", equipRate: 15 });
check("equipment per hour is hours × rate", close(perHour.equipment, 0.75 * 15) && close(perHour.cost, 33 + 8.4 + 11.25 + 8));

const zeroQuote = snowRemoval({ ...DEFAULTS, mediumPrice: 0, extraPerInch: 0, saltApps: 0, minimum: 0 });
check("zero quote has null break-even and 0 margin", zeroQuote.quoted === 0 && zeroQuote.breakEvenPushes == null && zeroQuote.margin === 0);

const target0 = snowRemoval({ ...DEFAULTS, targetPct: 0 });
check("0% target floor equals cost", close(target0.minPrice, target0.cost) && target0.meetsTarget === true);

const season0 = snowRemoval({ ...DEFAULTS, expectedPushes: 0 });
check("zero expected pushes zeros the season per-push totals", close(season0.seasonPerPushRevenue, 0) && close(season0.seasonPerPushCost, 0) && close(season0.breakEvenPushes, 850 / 129));

// --- page ---
const html = read("snow-removal-price-calculator/index.html");
const TITLE = "<title>Free Snow Removal Price Calculator | Quoteloom</title>";
check("page title", html.includes(TITLE));
check("page H1", html.includes("<h1>Free snow removal price calculator</h1>"));
check("defaults labeled as placeholders, not market rates", /placeholder/i.test(html) && /not (a |typical )?market rates?/i.test(html));
check("visible last-reviewed date", /Last reviewed:\s*December 2026/.test(html));
check("no invented author persona", !/I'm (a |an )|as a (veteran|professional|certified)/i.test(html));
check("has how-it-works section", /<h2>How (this calculator works|it works)<\/h2>|<h2>How it works<\/h2>/.test(html));
check("has worked-example section", /<h2>Worked example/.test(html));
check("has limitations section", /<h2>[^<]*[Ll]imitations/.test(html));
check("has FAQ heading", /<h2>(Frequently asked questions|Questions)<\/h2>/.test(html));

const exStart = html.indexOf("<h2>Worked example");
const exEnd = html.indexOf("<h2>", exStart + 4);
const example = exStart >= 0 && exEnd > exStart ? html.slice(exStart, exEnd) : "";
check("worked example uses default medium $80 and 6 inches", /\$80/.test(example) && /6(\.0)? inches|6-inch/.test(example));
check("worked example shows quoted " + money(r0.quoted), example.includes(money(r0.quoted)));
check("worked example shows cost " + money(r0.cost), example.includes(money(r0.cost)));
check("worked example shows profit " + money(r0.profit), example.includes(money(r0.profit)));
check("worked example shows margin " + fmtNum(r0.margin * 100, 1) + "%", example.includes(fmtNum(r0.margin * 100, 1) + "%"));
check("worked example shows min price " + money(r0.minPrice), example.includes(money(r0.minPrice)));
check("worked example shows break-even " + fmtNum(r0.breakEvenPushes, 2), example.includes(fmtNum(r0.breakEvenPushes, 2)));
check("page default medium price is 80", /id="mediumPrice"[^>]*value="80"/.test(html) || /id="mediumPrice"[^>]*value="80\.00"/.test(html));
check("page default depth is 6", /id="depth"[^>]*value="6"/.test(html));
check("page default contract is 850", /id="contractPrice"[^>]*value="850"/.test(html));

check("links to the snow pricing guide", html.includes('href="/guides/how-to-price-snow-removal/"'));
check("links to Quote Maker", html.includes('href="/quote-maker/"'));
check("loads snow-removal.js", html.includes('src="/assets/snow-removal.js"'));
check("After snow season strip links to the spring and mulch calculators", html.includes("<b>After snow season:</b>") && html.includes('href="/spring-cleanup-price-calculator/"') && html.includes('href="/mulch-installation-price-calculator/"'));

const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
  try { return JSON.parse(m[1]); } catch (e) { return { parseError: e.message }; }
});
check("all JSON-LD blocks parse", blocks.every((d) => !d.parseError));
const types = blocks.map((d) => d["@type"]);
check("JSON-LD has WebApplication", types.includes("WebApplication"));
check("JSON-LD has BreadcrumbList", types.includes("BreadcrumbList"));
check("JSON-LD has FAQPage", types.includes("FAQPage"));
check("JSON-LD has no Product", !types.includes("Product"));
const app = blocks.find((d) => d["@type"] === "WebApplication") || {};
check("WebApplication is BusinessApplication with free Offer 0 USD", app.applicationCategory === "BusinessApplication" && app.offers && app.offers["@type"] === "Offer" && String(app.offers.price) === "0" && app.offers.priceCurrency === "USD");
const allLd = JSON.stringify(blocks);
check("no Review or AggregateRating markup", !/"Review"/.test(allLd) && !/AggregateRating/.test(allLd) && blocks.every((d) => d.review == null && d.aggregateRating == null));

const guide = read("guides/how-to-price-snow-removal/index.html");
check("snow guide links back to the calculator", guide.includes('href="/snow-removal-price-calculator/"'));

const home = read("index.html");
const hub = read("home-services/index.html");
check("homepage lists the calculator", home.includes('href="/snow-removal-price-calculator/"'));
check("home-services hub lists the calculator", hub.includes('href="/snow-removal-price-calculator/"'));
check("homepage ItemList includes the calculator URL", home.includes("https://quoteloom.github.io/snow-removal-price-calculator/"));
check("home-services ItemList includes the calculator URL", hub.includes("https://quoteloom.github.io/snow-removal-price-calculator/"));

const sitemap = read("sitemap.xml");
const llms = read("llms.txt");
const llmsFull = read("llms-full.txt");
const feed = read("feed.xml");
const rss = read("rss.xml");
check("sitemap includes the calculator", sitemap.includes("https://quoteloom.github.io/snow-removal-price-calculator/"));
check("llms.txt includes the calculator", /snow-removal-price-calculator/.test(llms));
check("llms-full.txt includes the calculator", /snow-removal-price-calculator/.test(llmsFull));
check("Atom feed includes the calculator", feed.includes("https://quoteloom.github.io/snow-removal-price-calculator/"));
check("RSS includes the calculator", rss.includes("https://quoteloom.github.io/snow-removal-price-calculator/"));

if (fail) {
  console.log(`${n - fail}/${n} PASS`);
  process.exit(1);
}
console.log(`${n - fail}/${n} PASS`);
process.exit(0);
