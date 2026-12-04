const fs = require("fs");
const path = require("path");
const { springCleanup, money, fmtNum } = require("../assets/spring-cleanup.js");

const root = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

let n = 0, fail = 0;
function check(name, cond, detail) {
  n += 1;
  if (!cond) {
    fail += 1;
    console.log("FAIL", name, detail == null ? "" : detail);
  }
}
function r2(x) {
  return Number(x).toFixed(2);
}
function money3(o) {
  return r2(o.low) + " / " + r2(o.typ) + " / " + r2(o.high);
}

const TITLE = "Free Spring Yard Cleanup Price Calculator | Quoteloom";
const META = "Free spring yard cleanup price calculator: enter yard size, debris, haul-off and add-ons for a low, typical and high range with cited sources. No signup.";
const H1 = "Free spring yard cleanup price calculator";

// T1
const t1 = springCleanup({});
check("T1 area 100.00 / 175.00 / 250.00", money3(t1.area) === "100.00 / 175.00 / 250.00", money3(t1.area));
check("T1 haul 24.00 / 42.00 / 60.00", money3(t1.haulLine) === "24.00 / 42.00 / 60.00", money3(t1.haulLine));
check("T1 beds 60.00 / 90.00 / 120.00", money3(t1.bed) === "60.00 / 90.00 / 120.00", money3(t1.bed));
check("T1 subtotal = total 184.00 / 307.00 / 430.00", money3(t1.subtotal) === "184.00 / 307.00 / 430.00" && money3(t1.total) === "184.00 / 307.00 / 430.00", money3(t1.total));
check("T1 no minimum", t1.minApplied.low === false && t1.minApplied.typ === false && t1.minApplied.high === false);
check("T1 hours 3.07 to 6.14", r2(t1.hoursMin) === "3.07" && r2(t1.hoursMax) === "6.14", r2(t1.hoursMin) + " to " + r2(t1.hoursMax));
check("T1 dispatched", t1.dispatched === true);

// T2
const t2 = springCleanup({ area: 1000, haul: "none", bedSqft: 0 });
check("T2 total 100.00 / 112.50 / 125.00", money3(t2.total) === "100.00 / 112.50 / 125.00", money3(t2.total));
check("T2 minApplied true x3", t2.minApplied.low && t2.minApplied.typ && t2.minApplied.high);
check("T2 hours 1.13 to 2.25", r2(t2.hoursMin) === "1.13" && r2(t2.hoursMax) === "2.25", r2(t2.hoursMin) + " to " + r2(t2.hoursMax));

// T3
const t3 = springCleanup({ area: 10890, debris: "heavy", haul: "loads", haulQty: 2, bedSqft: 0, firstMow: true, gutter: true, shrubs: 10 });
check("T3 area 544.50 / 816.75 / 1089.00", money3(t3.area) === "544.50 / 816.75 / 1089.00", money3(t3.area));
check("T3 haul 150.00 / 325.00 / 500.00", money3(t3.haulLine) === "150.00 / 325.00 / 500.00", money3(t3.haulLine));
check("T3 mow 30.00 / 47.50 / 65.00", money3(t3.mow) === "30.00 / 47.50 / 65.00", money3(t3.mow));
check("T3 gutter 100.00 / 175.00 / 250.00", money3(t3.gutter) === "100.00 / 175.00 / 250.00", money3(t3.gutter));
check("T3 shrubs 50.00 / 125.00 / 200.00", money3(t3.shrub) === "50.00 / 125.00 / 200.00", money3(t3.shrub));
check("T3 total 874.50 / 1489.25 / 2104.00", money3(t3.total) === "874.50 / 1489.25 / 2104.00", money3(t3.total));
check("T3 hours 14.89 to 29.79", r2(t3.hoursMin) === "14.89" && r2(t3.hoursMax) === "29.79", r2(t3.hoursMin) + " to " + r2(t3.hoursMax));

// T4
const t4 = springCleanup({ area: 3000, debris: "overgrown", haul: "none", bedSqft: 0 });
check("T4 area line is the floor 400.00 / 600.00 / 800.00", money3(t4.area) === "400.00 / 600.00 / 800.00", money3(t4.area));
check("T4 total 400.00 / 600.00 / 800.00", money3(t4.total) === "400.00 / 600.00 / 800.00", money3(t4.total));
check("T4 hours 6.00 to 12.00", r2(t4.hoursMin) === "6.00" && r2(t4.hoursMax) === "12.00");

// T5
const t5 = springCleanup({ unit: "acres", area: 0.25, haul: "none", bedSqft: 0 });
const t5sq = springCleanup({ area: 10890, haul: "none", bedSqft: 0 });
check("T5 A = 10,890", t5.sqft === 10890, t5.sqft);
check("T5 total 217.80 / 381.15 / 544.50", money3(t5.total) === "217.80 / 381.15 / 544.50", money3(t5.total));
check("T5 matches 10,890 sq ft light", money3(t5.total) === money3(t5sq.total));
check("T5 hours 3.81 to 7.62", r2(t5.hoursMin) === "3.81" && r2(t5.hoursMax) === "7.62");

// T6
const t6 = springCleanup({ local: 92 });
check("T6 subtotal still 184.00 / 307.00 / 430.00", money3(t6.subtotal) === "184.00 / 307.00 / 430.00", money3(t6.subtotal));
check("T6 total 169.28 / 282.44 / 395.60", money3(t6.total) === "169.28 / 282.44 / 395.60", money3(t6.total));
check("T6 hours 2.82 to 5.65", r2(t6.hoursMin) === "2.82" && r2(t6.hoursMax) === "5.65");

// T7
const t7 = springCleanup({ area: 0 });
check("T7 not dispatched, totals 0, message", t7.dispatched === false && t7.total.low === 0 && t7.total.typ === 0 && t7.total.high === 0 && t7.message === "Enter a yard area.");

// T8
const t8 = springCleanup({ area: 600000, haulQty: 1000, local: 40, bedSqft: -5, shrubs: -3 });
check("T8 area clamped to 435,600", t8.sqft === 435600, t8.sqft);
check("T8 bags clamped to 500", t8.haulQty === 500, t8.haulQty);
check("T8 local clamped to 50", t8.local === 50, t8.local);
check("T8 bed and shrubs clamped to 0", t8.bedSqft === 0 && t8.shrubs === 0);
check("T8 area 8712.00 / 15246.00 / 21780.00", money3(t8.area) === "8712.00 / 15246.00 / 21780.00", money3(t8.area));
check("T8 haul 2000.00 / 3500.00 / 5000.00", money3(t8.haulLine) === "2000.00 / 3500.00 / 5000.00", money3(t8.haulLine));
check("T8 subtotal 10712.00 / 18746.00 / 26780.00", money3(t8.subtotal) === "10712.00 / 18746.00 / 26780.00", money3(t8.subtotal));
check("T8 total 5356.00 / 9373.00 / 13390.00", money3(t8.total) === "5356.00 / 9373.00 / 13390.00", money3(t8.total));
check("T8 Area capped warning present", (t8.warnings || []).some((w) => /Area capped/.test(w)), JSON.stringify(t8.warnings));

// T9
const t9 = springCleanup({ area: 1500, haul: "none", bedSqft: 0, local: 50 });
check("T9 subtotal 30.00 / 52.50 / 75.00", money3(t9.subtotal) === "30.00 / 52.50 / 75.00", money3(t9.subtotal));
check("T9 adjusted 15.00 / 26.25 / 37.50", money3(t9.adjusted) === "15.00 / 26.25 / 37.50", money3(t9.adjusted));
check("T9 minimum after local 100.00 / 112.50 / 125.00", money3(t9.total) === "100.00 / 112.50 / 125.00" && t9.minApplied.low && t9.minApplied.typ && t9.minApplied.high, money3(t9.total));

// T10
const t10 = springCleanup({ area: 20000, debris: "overgrown", haul: "loads", haulQty: 3, bedSqft: 0 });
check("T10 area 1000.00 / 1500.00 / 2000.00 (floor does not bind)", money3(t10.area) === "1000.00 / 1500.00 / 2000.00", money3(t10.area));
check("T10 haul 225.00 / 487.50 / 750.00", money3(t10.haulLine) === "225.00 / 487.50 / 750.00", money3(t10.haulLine));
check("T10 total 1225.00 / 1987.50 / 2750.00", money3(t10.total) === "1225.00 / 1987.50 / 2750.00", money3(t10.total));

// T11
const t11a = springCleanup({ area: "abc" });
check("T11a non-numeric area not dispatched, totals 0", t11a.dispatched === false && t11a.total.low === 0 && t11a.total.typ === 0 && t11a.total.high === 0);
const t11b = springCleanup({ area: 5000, debris: "zzz" });
check("T11b unknown debris falls back to light, same as T1", money3(t11b.total) === "184.00 / 307.00 / 430.00" && t11b.debris === "light");

// T12 invariant over T1–T10
const invariantCases = [t1, t2, t3, t4, t5, t6, t8, t9, t10];
// t7 is not dispatched
check("T12 low <= typ <= high and low >= 100 when dispatched",
  invariantCases.every((o) => o.dispatched && o.total.low <= o.total.typ && o.total.typ <= o.total.high && o.total.low >= 100));
check("T7 excluded from dispatched invariant", t7.dispatched === false);

// Page tests
const html = read("spring-cleanup-price-calculator/index.html");
const title = (html.match(/<title>(.*?)<\/title>/) || [])[1];
const meta = (html.match(/<meta name="description" content="(.*?)">/) || [])[1];
const h1 = (html.match(/<h1>(.*?)<\/h1>/) || [])[1];
check("title equals the specified string", title === TITLE, title);
check("meta description equals the specified string", meta === META, meta);
check("meta description length 100–160", meta && meta.length >= 100 && meta.length <= 160, meta && meta.length);
check("H1 exact", h1 === H1, h1);
check("Last reviewed present", /Last reviewed:\s*December 2026/.test(html));
check("no invented author persona", !/I'm (a |an )|as a (veteran|professional|certified)/i.test(html) && html.includes("no named individual author"));
check("section How it works", /<h2>How it works<\/h2>/.test(html));
check("section Where the ranges come from", /<h2>Where the ranges come from<\/h2>/.test(html));
check("section Worked example", /<h2>Worked example<\/h2>/.test(html));
check("section Methodology and limitations", /<h2>Methodology and limitations<\/h2>/.test(html));
check("section FAQ", /<h2>Frequently asked questions<\/h2>/.test(html));
check("worked example shows 184.00, 307.00, 430.00, 3.07 and 6.14",
  html.includes("$184.00 / $307.00 / $430.00") && html.includes("3.07") && html.includes("6.14"));
check("HomeGuide link and Feb 4, 2026 date", html.includes("https://homeguide.com/costs/yard-cleanup-cost") && /Feb 4, 2026/.test(html));
check("Angi link and Oct 29, 2026 date", html.includes("https://www.angi.com/articles/yard-clean-up-cost.htm") && /Oct 29, 2026/.test(html));
check("LawnStarter link and Nov 3, 2026 date", html.includes("https://www.lawnstarter.com/blog/cost/yard-cleanup-price/") && /Nov 3, 2026/.test(html));
check("text contains published and not a quote", /published/i.test(html) && /not a quote/i.test(html));
const midHeaders = html.match(/Typical \([^)]*\)/g) || [];
check("midpoint column label does not contain average", midHeaders.length > 0 && midHeaders.every((h) => !/average/i.test(h)), JSON.stringify(midHeaders));
check("defaults match T1: area 5000, bedSqft 120, haulQty 6, local 100",
  /id="area"[^>]*value="5000"/.test(html) && /id="bedSqft"[^>]*value="120"/.test(html) && /id="haulQty"[^>]*value="6"/.test(html) && /id="local"[^>]*value="100"/.test(html));
check("links to lawn calculator", html.includes('href="/lawn-care-price-calculator/"'));
check("links to Gumroad lawn-care listing", html.includes("https://quoteloom.gumroad.com/l/lawn-care-calculator"));
check("links to snow calculator", html.includes('href="/snow-removal-price-calculator/"'));
check("links to year-end checklist", html.includes('href="/guides/home-service-year-end-records-checklist/"'));
check("links to the mulch installation calculator", html.includes('href="/mulch-installation-price-calculator/"'));
check("ASSUMPTION labels visible as our modeling choice", (html.match(/our modeling choice/g) || []).length >= 7);
check("loads spring-cleanup.js", html.includes('src="/assets/spring-cleanup.js"'));
check("buy CTA is a static a.cta with data-buy lawn-care", /<a class="cta" href="https:\/\/quoteloom\.gumroad\.com\/l\/lawn-care-calculator" data-buy="lawn-care"/.test(html));

const blocks = [];
const ldRe = /<script type="application\/ld\+json">(.*?)<\/script>/gs;
let m;
while ((m = ldRe.exec(html))) {
  try {
    blocks.push(JSON.parse(m[1]));
  } catch (e) {
    check("JSON-LD parses", false, e.message);
  }
}
const types = blocks.map((d) => d["@type"]);
check("JSON-LD includes FAQPage, WebApplication, BreadcrumbList",
  types.includes("FAQPage") && types.includes("WebApplication") && types.includes("BreadcrumbList"), JSON.stringify(types));
check("no Product, Review or AggregateRating",
  !types.includes("Product") && !types.includes("Review") && !types.includes("AggregateRating") &&
  blocks.every((d) => d.review == null && d.aggregateRating == null) &&
  !/"@type":\s*"Product"/.test(html) && !/"Review"/.test(html) && !/AggregateRating/.test(html));
const web = blocks.find((d) => d["@type"] === "WebApplication");
check("WebApplication is a free Offer 0 USD",
  !!(web && web.applicationCategory === "BusinessApplication" && web.offers && web.offers["@type"] === "Offer" && String(web.offers.price) === "0" && web.offers.priceCurrency === "USD"));
const faq = blocks.find((d) => d["@type"] === "FAQPage");
check("FAQPage has 6 questions", !!(faq && faq.mainEntity && faq.mainEntity.length === 6));
if (faq && faq.mainEntity) {
  faq.mainEntity.forEach((q, i) => {
    const name = q.name;
    const text = q.acceptedAnswer && q.acceptedAnswer.text;
    const hasQ = html.includes("<h3>" + name.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</h3>") || html.includes("<h3>" + name + "</h3>");
    check("FAQ " + (i + 1) + " question visible", html.includes(name) || hasQ, name);
    check("FAQ " + (i + 1) + " answer visible and matches JSON-LD", text && html.includes(text), name);
  });
}

const snow = read("snow-removal-price-calculator/index.html");
check("snow page contains the After snow season strip and links to the spring page",
  snow.includes("<b>After snow season:</b>") && snow.includes('href="/spring-cleanup-price-calculator/"') &&
  snow.includes("Spring yard cleanup price calculator"));

const lawn = read("lawn-care-price-calculator/index.html");
check("lawn-care calculator links to the spring page", lawn.includes('href="/spring-cleanup-price-calculator/"'));
const lawnGuide = read("guides/how-to-price-lawn-care-jobs/index.html");
check("lawn-care guide links to the spring page", lawnGuide.includes('href="/spring-cleanup-price-calculator/"'));

const home = read("index.html");
const hub = read("home-services/index.html");
check("homepage lists the calculator", home.includes('href="/spring-cleanup-price-calculator/"'));
check("home-services hub lists the calculator", hub.includes('href="/spring-cleanup-price-calculator/"'));
check("homepage ItemList includes the calculator URL", home.includes("https://quoteloom.github.io/spring-cleanup-price-calculator/"));
check("home-services ItemList includes the calculator URL", hub.includes("https://quoteloom.github.io/spring-cleanup-price-calculator/"));
function itemPositions(page) {
  const lists = [];
  const re = /<script type="application\/ld\+json">(.*?)<\/script>/gs;
  let mm;
  while ((mm = re.exec(page))) {
    try { lists.push(JSON.parse(mm[1])); } catch (e) {}
  }
  function find(o) {
    if (!o || typeof o !== "object") return null;
    if (o["@type"] === "ItemList" && Array.isArray(o.itemListElement)) return o;
    for (const v of Object.values(o)) {
      const f = find(v);
      if (f) return f;
    }
    return null;
  }
  const il = lists.map(find).find(Boolean);
  return il ? il.itemListElement : [];
}
const hubItems = itemPositions(hub);
check("home-services ItemList positions are sequential", hubItems.length > 0 && hubItems.every((it, i) => it.position === i + 1), hubItems.length);
const homeItems = itemPositions(home);
check("homepage ItemList positions are sequential", homeItems.length > 0 && homeItems.every((it, i) => it.position === i + 1), homeItems.length);

const sitemap = read("sitemap.xml");
const llms = read("llms.txt");
const llmsFull = read("llms-full.txt");
const feed = read("feed.xml");
const rss = read("rss.xml");
check("sitemap includes the calculator", sitemap.includes("https://quoteloom.github.io/spring-cleanup-price-calculator/"));
check("llms.txt includes the calculator", /spring-cleanup-price-calculator/.test(llms));
check("llms-full.txt includes the calculator", /spring-cleanup-price-calculator/.test(llmsFull));
check("Atom feed includes the calculator", feed.includes("https://quoteloom.github.io/spring-cleanup-price-calculator/"));
check("RSS includes the calculator", rss.includes("https://quoteloom.github.io/spring-cleanup-price-calculator/"));

if (fail) {
  console.log(`${n - fail}/${n} PASS`);
  process.exit(1);
}
console.log(`${n - fail}/${n} PASS`);
process.exit(0);
