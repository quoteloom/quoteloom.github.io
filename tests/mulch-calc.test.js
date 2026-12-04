const fs = require("fs");
const path = require("path");
const { mulch, RATES } = require("../assets/mulch.js");

const root = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
let n = 0, fail = 0;
function check(name, cond, detail) {
  n += 1;
  if (!cond) { fail += 1; console.log("FAIL", name, detail == null ? "" : detail); }
}
const r2 = (x) => Number(x).toFixed(2);
const t3 = (o) => r2(o.low) + " / " + r2(o.typ) + " / " + r2(o.high);
const hasW = (o, re) => (o.warnings || []).some((w) => re.test(w));

const TITLE = "Free Mulch Installation Price Calculator | Quoteloom";
const META = "Free mulch installation price calculator: enter bed size and depth to get cubic yards, bags and a low, typical and high price with cited sources. No signup.";
const H1 = "Free mulch installation price calculator";

// T1
const t1 = mulch({});
check("T1 yards 4.63, bags 0", r2(t1.yards) === "4.63" && t1.bags === 0, r2(t1.yards));
check("T1 material", t3(t1.material) === "115.74 / 289.35 / 462.96", t3(t1.material));
check("T1 delivery", t3(t1.delivery) === "50.00 / 100.00 / 150.00");
check("T1 labor", t3(t1.labor) === "92.59 / 162.04 / 231.48", t3(t1.labor));
check("T1 subtotal = total", t3(t1.subtotal) === "258.33 / 551.39 / 844.44" && t3(t1.total) === "258.33 / 551.39 / 844.44", t3(t1.total));
check("T1 per yard 119.10, per sq ft 1.10, hours 4.63", r2(t1.perYard) === "119.10" && r2(t1.perSqft) === "1.10" && r2(t1.hours) === "4.63");
check("T1 yards at 2/3/4 = 3.09 / 4.63 / 6.17", r2(t1.yardsAt2) === "3.09" && r2(t1.yardsAt3) === "4.63" && r2(t1.yardsAt4) === "6.17");
check("T1 no minimum", !t1.minApplied.low && !t1.minApplied.typ && !t1.minApplied.high);
// T2
const t2 = mulch({ supply: "bagged", bagCuFt: 2, bedSqft: 100, depth: 2 });
check("T2 yards 0.62, bags 9", r2(t2.yards) === "0.62" && t2.bags === 9, t2.bags);
check("T2 material 18.00 / 45.00 / 72.00, delivery 0", t3(t2.material) === "18.00 / 45.00 / 72.00" && t3(t2.delivery) === "0.00 / 0.00 / 0.00");
check("T2 labor", t3(t2.labor) === "12.35 / 21.60 / 30.86", t3(t2.labor));
check("T2 total", t3(t2.total) === "30.35 / 66.60 / 102.86", t3(t2.total));
// T3
const t3r = mulch({ mtype: "inorganic", supply: "bagged", bagCuFt: 3, bedSqft: 240, depth: 3 });
check("T3 yards 2.22, bags 20", r2(t3r.yards) === "2.22" && t3r.bags === 20, t3r.bags);
check("T3 material 40.00 / 100.00 / 160.00", t3(t3r.material) === "40.00 / 100.00 / 160.00");
check("T3 labor", t3(t3r.labor) === "44.44 / 77.78 / 111.11", t3(t3r.labor));
check("T3 total", t3(t3r.total) === "84.44 / 177.78 / 271.11", t3(t3r.total));
check("T3 W3 bag type warning", hasW(t3r, /type is ignored for bagged mulch/));
// T4
const t4 = mulch({ bedSqft: 1000, depth: 3, specialty: true, removeOld: true, oldDepth: 2, edging: true, edgingFt: 200, barrier: true, weeding: true });
check("T4 yards 9.26", r2(t4.yards) === "9.26");
check("T4 material (rates 35 / 82.5 / 130)", t3(t4.material) === "324.07 / 763.89 / 1203.70", t3(t4.material));
check("T4 delivery", t3(t4.delivery) === "50.00 / 100.00 / 150.00");
check("T4 labor", t3(t4.labor) === "185.19 / 324.07 / 462.96", t3(t4.labor));
check("T4 removal", t3(t4.removal) === "123.46 / 216.05 / 308.64", t3(t4.removal));
check("T4 edging", t3(t4.edging) === "200.00 / 600.00 / 1000.00", t3(t4.edging));
check("T4 barrier", t3(t4.barrier) === "400.00 / 600.00 / 800.00", t3(t4.barrier));
check("T4 weeding", t3(t4.weeding) === "50.00 / 87.50 / 125.00");
check("T4 total", t3(t4.total) === "1332.72 / 2691.51 / 4050.31", t3(t4.total));
// T5
const t5 = mulch({ areaMode: "rect", lengthFt: 20, widthFt: 5, bedCount: 2, depth: 2, waste: 10 });
check("T5 area 200 and yards with waste 1.36", t5.area === 200 && r2(t5.yards) === "1.36", r2(t5.yards));
check("T5 material", t3(t5.material) === "33.95 / 84.88 / 135.80", t3(t5.material));
check("T5 labor", t3(t5.labor) === "27.16 / 47.53 / 67.90", t3(t5.labor));
check("T5 total", t3(t5.total) === "111.11 / 232.41 / 353.70", t3(t5.total));
// T6
const t6 = mulch({ mtype: "inorganic", labor: false, delivery: false, bedSqft: 324, depth: 3 });
check("T6 yards 3.00", r2(t6.yards) === "3.00");
check("T6 materials only 90.00 / 315.00 / 540.00", t3(t6.material) === "90.00 / 315.00 / 540.00" && t3(t6.total) === "90.00 / 315.00 / 540.00");
// T7
const t7 = mulch({ local: 92, minCharge: 400 });
check("T7 subtotal", t3(t7.subtotal) === "258.33 / 551.39 / 844.44");
check("T7 adjusted", t3(t7.adjusted) === "237.67 / 507.28 / 776.89", t3(t7.adjusted));
check("T7 total with minimum", t3(t7.total) === "400.00 / 507.28 / 776.89", t3(t7.total));
check("T7 minApplied true / false / false", t7.minApplied.low === true && t7.minApplied.typ === false && t7.minApplied.high === false);
// T8
const t8a = mulch({ bedSqft: 0 }), t8b = mulch({ depth: 0 });
check("T8 bedSqft 0 not dispatched, message, zeros", t8a.dispatched === false && t8a.message === "Enter a bed area and a depth." && t8a.total.low === 0 && t8a.total.typ === 0 && t8a.total.high === 0 && t8a.yards === 0);
check("T8 depth 0 not dispatched", t8b.dispatched === false && t8b.message === "Enter a bed area and a depth.");
// T9
const t9 = mulch({ bedSqft: 90000, depth: 9, waste: 80, local: 300, minCharge: -5, edgingFt: -1 });
check("T9 clamps area 50,000, depth 6, waste 50, local 200, minCharge 0", t9.area === 50000 && t9.depth === 6 && t9.waste === 50 && t9.local === 200 && t9.minCharge === 0, JSON.stringify([t9.area, t9.depth, t9.waste, t9.local, t9.minCharge]));
check("T9 yards 1388.89", r2(t9.yards) === "1388.89");
check("T9 subtotal", t3(t9.subtotal) === "62550.00 / 135516.67 / 208483.33", t3(t9.subtotal));
check("T9 total", t3(t9.total) === "125100.00 / 271033.33 / 416966.67", t3(t9.total));
check("T9 warnings W1 and W2", hasW(t9, /2 to 4 inches/) && hasW(t9, /Area capped at 50,000 sq ft/));
const t9b = mulch({ edging: true, edgingFt: -1 });
check("negative edging length is 0", t9b.edging.low === 0 && t9b.edging.high === 0);
// T10
const t10 = mulch({ bedSqft: "abc" });
check("T10 non-numeric area not dispatched", t10.dispatched === false);
check("negative area not dispatched", mulch({ bedSqft: -50 }).dispatched === false);
// T11
const t11 = mulch({ mtype: "inorganic", specialty: true, labor: false, delivery: false, bedSqft: 324, depth: 3 });
check("T11 specialty ignored for inorganic", t3(t11.material) === "90.00 / 315.00 / 540.00" && hasW(t11, /specialty add-on applies only to bulk organic/));
// T12
const t12 = mulch({ bedSqft: 324, depth: 5 });
check("T12 yards 5.00, total, W1", r2(t12.yards) === "5.00" && t3(t12.total) === "275.00 / 587.50 / 900.00" && hasW(t12, /2 to 4 inches/), t3(t12.total));
// T13
const t13 = mulch({ mtype: "zzz", supply: "zzz", bagCuFt: 7, bedSqft: 324, depth: 3 });
check("T13 unknown values fall back", t3(t13.material) === "75.00 / 187.50 / 300.00" && t3(t13.labor) === "60.00 / 105.00 / 150.00" && t3(t13.total) === "185.00 / 392.50 / 600.00" && t13.mtype === "organic" && t13.supply === "bulk", t3(t13.total));
const t13b = mulch({ supply: "bagged", bagCuFt: 7, bedSqft: 324, depth: 3 });
check("invalid bag size falls back to 2 cu ft", t13b.bagCuFt === 2 && t13b.bags === 41, t13b.bags);
// T14 invariants
const inv = [t1, t2, t3r, t4, t5, t6, t7, t9, t11, t12, t13];
check("T14 low <= typ <= high on every case", inv.every((o) => o.total.low <= o.total.typ && o.total.typ <= o.total.high));
check("T14 yardsAt3 / yardsAt2 = 1.5", inv.every((o) => Math.abs(o.yardsAt3 / o.yardsAt2 - 1.5) < 1e-9));
check("T14 yardsAt2 = bedSqft / 162 (324 sq ft gives 2.00)", r2(mulch({ bedSqft: 324 }).yardsAt2) === "2.00");
check("T14 bags * bagCuFt >= yards * 27 for T2 and T3", t2.bags * 2 >= t2.yards * 27 - 1e-9 && t3r.bags * 3 >= t3r.yards * 27 - 1e-9);
check("rect area uses whole bed count, min 1", mulch({ areaMode: "rect", lengthFt: 10, widthFt: 10, bedCount: 0 }).area === 100 && mulch({ areaMode: "rect", lengthFt: 10, widthFt: 10, bedCount: 2.9 }).area === 200);
check("custom rates override defaults and clamp negatives", t3(mulch({ delivery: true, labor: false, rates: { delivery: { low: 10, typ: 20, high: -5 } } }).delivery) === "10.00 / 20.00 / 0.00");
check("RATES covers every priced line", ["organic", "inorganic", "specialty", "bag", "delivery", "labor", "removal", "edging", "barrier", "weeding"].every((k) => Array.isArray(RATES[k]) && RATES[k][0] <= RATES[k][1] && RATES[k][1] <= RATES[k][2]));

// Page tests
const html = read("mulch-installation-price-calculator/index.html");
const title = (html.match(/<title>(.*?)<\/title>/) || [])[1];
const meta = (html.match(/<meta name="description" content="(.*?)">/) || [])[1];
const h1 = (html.match(/<h1>(.*?)<\/h1>/) || [])[1];
check("title equals the specified string", title === TITLE, title);
check("meta description equals the specified string, 100-160", meta === META && meta.length >= 100 && meta.length <= 160, meta && meta.length);
check("H1 exact", h1 === H1, h1);
check("canonical URL", html.includes('<link rel="canonical" href="https://quoteloom.github.io/mulch-installation-price-calculator/">'));
check("Last reviewed December 2026", /Last reviewed:\s*December 2026/.test(html));
check("no invented author persona", !/I'm (a |an )|as a (veteran|professional|certified)/i.test(html) && html.includes("no named individual author"));
["How it works", "Where the ranges come from", "Worked example", "How depth changes the price", "Bulk or bagged", "What costs extra", "Methodology and limitations", "Turn this price into a PDF quote", "Need editable rates, overhead and a job log?", "Frequently asked questions"].forEach((h) =>
  check("section " + h, html.includes("<h2>" + h + "</h2>")));
["4.63", "115.74", "289.35", "462.96", "258.33", "551.39", "844.44", "119.10"].forEach((s) => check("worked example shows " + s, html.includes(s)));
check("HomeGuide link with Apr 30, 2025", html.includes("https://homeguide.com/costs/mulch-prices") && /Apr 30, 2025/.test(html));
check("Angi link with Oct 6, 2026", html.includes("https://www.angi.com/articles/how-much-does-mulch-delivery-and-install-cost.htm") && /Oct 6, 2026/.test(html));
check("LawnStarter links with Oct 5 and Oct 19, 2026", html.includes("https://www.lawnstarter.com/blog/cost/mulch-price/") && html.includes("https://www.lawnstarter.com/blog/landscaping/how-often-should-you-replace-mulch/") && /Oct 5, 2026/.test(html) && /Oct 19, 2026/.test(html));
check("Colorado State Extension link", html.includes("https://extension.colostate.edu/resource/mulches-for-home-gardens/"));
check("UMN and Iowa State links", html.includes("extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/mulching-for-soil-and-garden-health") && html.includes("yardandgarden.extension.iastate.edu/how-to/how-determine-amount-mulch-needed-garden-bed"));
check("unverified NRCS source is not cited", !/nrcs\.usda\.gov|NRCS/.test(html));
check("text contains published and not a quote", /published/i.test(html) && /not a quote/i.test(html));
const mid = html.match(/Typical \([^)]*\)/g) || [];
check("midpoint column label has no 'average'", mid.length > 0 && mid.every((h) => !/average/i.test(h)), JSON.stringify(mid));
check("at least 6 'our modeling choice' labels", (html.match(/our modeling choice/g) || []).length >= 6, (html.match(/our modeling choice/g) || []).length);
check("states no published mulch minimum was found", /no published minimum charge for mulch was found/.test(html));
const dv = { bedSqft: 500, depth: 3, bagCuFt: 2, local: 100, minCharge: 0, waste: 0, oldDepth: 2, edgingFt: 100 };
Object.keys(dv).forEach((id) => {
  const re = new RegExp('<(?:input|select)[^>]*id="' + id + '"[^>]*value="' + dv[id] + '"[^>]*>|<select id="' + id + '">.*?<option value="' + dv[id] + '" selected');
  check("default " + id + " = " + dv[id], re.test(html));
});
check("exactly one <details> block", (html.match(/<details>/g) || []).length === 1);
const det = (html.match(/<details>[\s\S]*?<\/details>/) || [""])[0];
Object.keys(RATES).forEach((k) => {
  const id = "rate" + k[0].toUpperCase() + k.slice(1);
  check("details has rate inputs for " + k, ["Low", "Typ", "High"].every((s, i) => new RegExp('id="' + id + s + '"[^>]*value="' + String(RATES[k][i]).replace(".", "\\.") + '"').test(det) || new RegExp('id="' + id + s + '"[^>]*value="' + Number(RATES[k][i]).toFixed(2).replace(".", "\\.") + '"').test(det)), id);
});
check("links to spring, lawn, snow, year-end and gutter calculators",
  ['/spring-cleanup-price-calculator/', '/lawn-care-price-calculator/', '/snow-removal-price-calculator/', '/guides/home-service-year-end-records-checklist/', '/gutter-cleaning-price-calculator/', '/pressure-washing-price-calculator/', '/quote-maker/', '/home-services/'].every((h) => html.includes('href="' + h + '"')));
check("links to Gumroad lawn-care listing, static a.cta data-buy", /<a class="cta" href="https:\/\/quoteloom\.gumroad\.com\/l\/lawn-care-calculator" data-buy="lawn-care"/.test(html));
check("does not claim a mulch tab in the workbook", /no dedicated mulch tab/.test(html));
check("loads mulch.js", html.includes('src="/assets/mulch.js"'));

const blocks = [];
const ldRe = /<script type="application\/ld\+json">(.*?)<\/script>/gs;
let m;
while ((m = ldRe.exec(html))) { try { blocks.push(JSON.parse(m[1])); } catch (e) { check("JSON-LD parses", false, e.message); } }
const types = blocks.map((d) => d["@type"]);
check("JSON-LD has FAQPage, WebApplication, BreadcrumbList", ["FAQPage", "WebApplication", "BreadcrumbList"].every((x) => types.includes(x)) && types.length === 3, JSON.stringify(types));
check("no Product, Review or AggregateRating", !/"Product"|"Review"|AggregateRating/.test(html) && blocks.every((d) => d.review == null && d.aggregateRating == null));
const web = blocks.find((d) => d["@type"] === "WebApplication");
check("WebApplication is a free Offer 0 USD, BusinessApplication", !!(web && web.applicationCategory === "BusinessApplication" && web.offers["@type"] === "Offer" && String(web.offers.price) === "0" && web.offers.priceCurrency === "USD" && web.name === "Free Mulch Installation Price Calculator"));
const crumb = blocks.find((d) => d["@type"] === "BreadcrumbList");
check("BreadcrumbList has 3 items ending at this page", crumb.itemListElement.length === 3 && crumb.itemListElement[2].item === "https://quoteloom.github.io/mulch-installation-price-calculator/" && crumb.itemListElement[1].item === "https://quoteloom.github.io/home-services/");
const faq = blocks.find((d) => d["@type"] === "FAQPage");
check("FAQPage has 6 questions", faq && faq.mainEntity.length === 6);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
faq.mainEntity.forEach((q, i) => {
  check("FAQ " + (i + 1) + " question and answer visible and equal to JSON-LD", html.includes("<h3>" + esc(q.name) + "</h3>") && html.includes("<p>" + esc(q.acceptedAnswer.text) + "</p>"), q.name);
});

// Links both ways and registrations
const spring = read("spring-cleanup-price-calculator/index.html");
check("spring page links back to mulch", spring.includes('href="/mulch-installation-price-calculator/"'));
const snow = read("snow-removal-price-calculator/index.html");
check("snow strip links to mulch", snow.includes("<b>After snow season:</b>") && snow.includes('href="/mulch-installation-price-calculator/"'));
check("lawn calculator links to mulch", read("lawn-care-price-calculator/index.html").includes('href="/mulch-installation-price-calculator/"'));
check("lawn guide links to mulch", read("guides/how-to-price-lawn-care-jobs/index.html").includes('href="/mulch-installation-price-calculator/"'));
const home = read("index.html"), hub = read("home-services/index.html");
check("homepage and hub cards", home.includes('href="/mulch-installation-price-calculator/"') && hub.includes('href="/mulch-installation-price-calculator/"'));
function items(page) {
  const re = /<script type="application\/ld\+json">(.*?)<\/script>/gs; let mm;
  const find = (o) => { if (!o || typeof o !== "object") return null; if (o["@type"] === "ItemList" && Array.isArray(o.itemListElement)) return o; for (const v of Object.values(o)) { const f = find(v); if (f) return f; } return null; };
  while ((mm = re.exec(page))) { let d; try { d = JSON.parse(mm[1]); } catch (e) { continue; } const f = find(d); if (f) return f.itemListElement; }
  return [];
}
const hi = items(home), hu = items(hub);
check("homepage ItemList includes mulch and is sequential", hi.some((e) => e.url === "https://quoteloom.github.io/mulch-installation-price-calculator/") && hi.every((e, i) => e.position === i + 1));
check("hub ItemList includes mulch and is sequential", hu.some((e) => e.url === "https://quoteloom.github.io/mulch-installation-price-calculator/") && hu.every((e, i) => e.position === i + 1));
const u = "https://quoteloom.github.io/mulch-installation-price-calculator/";
check("sitemap includes mulch with lastmod", new RegExp("<loc>" + u + "</loc>\\s*<lastmod>\\d{4}-\\d{2}-\\d{2}</lastmod>").test(read("sitemap.xml")));
check("llms.txt includes mulch", read("llms.txt").includes("mulch-installation-price-calculator"));
check("llms-full.txt includes mulch", read("llms-full.txt").includes("mulch-installation-price-calculator"));
check("Atom feed includes mulch", read("feed.xml").includes(u));
check("RSS includes mulch", read("rss.xml").includes(u));
check("research file exists and records the NRCS drop", /NRCS/.test(read("research/mulch-sources.md")) && /192/.test(read("research/mulch-sources.md")));

console.log(`${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
