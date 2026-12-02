const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
let n = 0, fail = 0;
function check(name, cond, extra) { n++; if (cond) console.log(`ok  ${name}`); else { fail++; console.log(`FAIL  ${name}${extra != null ? " - " + extra : ""}`); } }
const read = (r) => fs.readFileSync(path.join(ROOT, r), "utf8");
const { pressureWash, ratePlan, SERVICES } = require("../assets/pressure-washing.js");
const near = (a, b) => Math.abs(a - b) < 1e-9;

// Existing calculator function and example rates are unchanged.
const snap = {"subtotal":912,"quoted":866.4,"crewHours":5.275,"labor":232.10000000000002,"chem":62.4,"travel":16.799999999999997,"cost":311.3,"profit":555.0999999999999,"margin":0.640697137580794,"minPrice":478.9230769230769,"meetsTarget":true};
const now = pressureWash({ qty: [2400, 900, 0, 0, 180], discountPct: 5, miles: 24, cpm: 0.7, setupHours: 0.75, laborRate: 22, crew: 2, targetPct: 35, fixedCost: 0 });
check("pressureWash example snapshot unchanged", JSON.stringify(now) === JSON.stringify(snap));
check("SERVICES example rates unchanged", SERVICES[0].ppu === 0.2 && SERVICES[0].min === 250 && SERVICES[1].ppu === 0.18 && SERVICES[4].ppu === 1.5);

const G = "guides/how-much-to-charge-for-pressure-washing/index.html";
const g = read(G);
const TITLE = "How to Price Pressure Washing (Power Washing): 2027 Rate Planning";
const H1 = "How to price pressure washing (power washing): 2027 rate planning";
check("canonical URL unchanged", g.includes('<link rel="canonical" href="https://quoteloom.github.io/guides/how-much-to-charge-for-pressure-washing/">'));
check("title leads with how to price, year 2027 if present", g.includes(`<title>${TITLE} | Quoteloom</title>`) && /<title>[^<]*How to Price Pressure Washing \(Power Washing\)/.test(g) && !/<title>[^<]*2026/.test(g));
check("h1", g.includes(`<h1>${H1}</h1>`));
check("meta description mentions how to price and user-entered rates", /<meta name="description" content="[^"]*How to price pressure washing \(power washing\)[^"]*numbers you enter/i.test(g));
check("og:title and og:description", g.includes(`<meta property="og:title" content="${TITLE}">`) && /og:description" content="[^"]*2027/.test(g) && !/og:title"[^>]*2026/.test(g));
const lds = [...g.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
const art = lds.find((d) => d["@type"] === "Article");
const bc = lds.find((d) => d["@type"] === "BreadcrumbList");
check("Article headline and dateModified", art && art.headline === TITLE && art.datePublished === "2026-11-21" && art.dateModified === "2026-12-01");
check("Breadcrumb last item uses new title, same URL", bc && bc.itemListElement[2].name === TITLE && bc.itemListElement[2].item.endsWith("/guides/how-much-to-charge-for-pressure-washing/"));
check("no invented 2027 market rate", !/2027 (national )?average|typical 2027|2027 rates? (are|is) \$/i.test(g) && /does not publish a 2027 market rate/.test(g));
check("2026 cited ranges still attributed, not relabeled as 2027", /What 2026 cost guides actually say/.test(g) && /Angi/i.test(g) && /HomeAdvisor/i.test(g) && !/Angi[^.]{0,40}2027|2027[^.]{0,40}Angi/.test(g));

// Rate planner on the page
check("rate-planning section present", /<h2[^>]*id="rate-planning">Set your rates for 2027<\/h2>/.test(g));
check("planner uses existing JS file", g.includes('src="/assets/pressure-washing.js"'));
function pageVal(id) { const m = g.match(new RegExp(`<input id="${id}"[^>]*value="([^"]*)"`)); return m ? +m[1] : null; }
const D = { size: pageVal("rp-size"), rate: pageVal("rp-rate"), minimum: pageVal("rp-min"), hours: pageVal("rp-hours"), crew: pageVal("rp-crew"), wage: pageVal("rp-wage"), chem: pageVal("rp-chem"), travel: pageVal("rp-travel"), targetPct: pageVal("rp-target") };
check("planner defaults are the page's example figures", D.size === 2400 && D.rate === 0.2 && D.minimum === 250 && D.hours === 2.35 && D.crew === 2 && D.wage === 22 && D.chem === 48 && D.travel === 16.8 && D.targetPct === 35, JSON.stringify(D));
check("rate and minimum labels say PLACEHOLDER", /PLACEHOLDER, set yours<input id="rp-rate"/.test(g) && /PLACEHOLDER, set yours<input id="rp-min"/.test(g));
check("size/hours/wage/chem/travel labeled EXAMPLE", /EXAMPLE measurement<input id="rp-size"/.test(g) && /EXAMPLE<input id="rp-hours"/.test(g) && /EXAMPLE<input id="rp-wage"/.test(g));
let r = ratePlan(D);
check("default planner: quote 480, cost 168.20, profit 311.80", near(r.quote, 480) && near(r.cost, 168.2) && near(r.profit, 311.8));
check("default planner: margin and floor", near(r.margin, 311.8 / 480) && near(r.minPrice, 168.2 / 0.65) && r.meetsTarget === true);
r = ratePlan(Object.assign({}, D, { size: 200 }));
check("minimum binds on a small surface: 40 -> 250", near(200 * 0.2, 40) && near(r.quote, 250));
r = ratePlan(Object.assign({}, D, { size: 0 }));
check("zero size: quote 0, no minimum applied", r.quote === 0);
r = ratePlan({});
check("empty input is zeros, no NaN", Object.values(r).every((x) => x === 0 || x === false || x === null), JSON.stringify(r));
r = ratePlan(Object.assign({}, D, { targetPct: 100 }));
check("target 100% clamps to 99%", Math.abs(r.minPrice - 168.2 / 0.01) < 1e-9);
check("note does not present the $480 as a market rate", /not a 2027 market rate/.test(g) && /placeholders/.test(g));

// Required links
for (const u of ["/guides/pressure-washing-price-per-square-foot/", "/guides/how-to-price-house-washing/", "/guides/how-to-price-roof-soft-washing/", "/pressure-washing-price-calculator/"])
  check(`guide links to ${u}`, g.includes(`href="${u}"`));

// Hub cards
for (const [hub, needle] of [
  ["guides/index.html", '<a href="/guides/how-much-to-charge-for-pressure-washing/">How to price pressure washing (power washing)</a>'],
  ["home-services/index.html", '<a href="/guides/how-much-to-charge-for-pressure-washing/">How to price pressure washing (power washing)</a>'],
  ["index.html", "<h3>How to price pressure washing (power washing)</h3>"],
]) {
  const h = read(hub);
  check(`card title on ${hub}`, h.includes(needle));
  check(`old 2026 card title gone from ${hub}`, !/How much to charge for pressure washing \(2026/.test(h));
}
const hs = read("home-services/index.html");
const il = [...hs.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "CollectionPage").mainEntity.itemListElement;
const item = il.find((i) => i.url.endsWith("/guides/how-much-to-charge-for-pressure-washing/"));
check("ItemList name updated", item && item.name === "How to price pressure washing (power washing)");
check("ItemList positions still sequential", il.every((i, k) => i.position === k + 1));

const calc = read("pressure-washing-price-calculator/index.html");
check("calculator adds a sentence and link to the guide", /how to price pressure washing or power washing/.test(calc) && calc.includes('href="/guides/how-much-to-charge-for-pressure-washing/"'));
check("calculator link text no longer says 2026 pricing guide", !/Read the 2026 pressure washing pricing guide/.test(calc));

console.log(`\n${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
