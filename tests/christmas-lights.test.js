const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
let n = 0, fail = 0;
function check(name, cond, extra) { n++; if (cond) console.log(`ok  ${name}`); else { fail++; console.log(`FAIL  ${name}${extra != null ? " - " + extra : ""}`); } }
const read = (r) => fs.readFileSync(path.join(ROOT, r), "utf8");
const { lawnCare, christmasLights } = require("../assets/lawn-care.js");
const near = (a, b) => Math.abs(a - b) < 1e-9;

// 1. Existing lawn behavior is unchanged (snapshot taken before the module was added).
const lawnSnap = {"sqft":10890,"trips":28,"contract":2979.5040000000004,"monthly":372.43800000000005,"hours":39.33316666666666,"labor":1573.3266666666666,"equip":353.9985,"travel":168,"materials":95.83200000000001,"disposal":50,"cost":2241.1571666666664,"profit":738.346833333334,"margin":0.24780863973779993,"minContract":3201.653095238095,"minMonthly":400.20663690476187,"meetsTarget":false};
const lawnNow = lawnCare({ size: 0.25, unit: "Acres", visits: [28, 14, 28, 2, 4, 1], discountPct: 5, months: 8, wage: 20, crew: 2, equipHr: 9, setupMin: 10, miles: 8, cpm: 0.75, targetPct: 30, overheadPerVisit: 0 });
check("lawn snapshot unchanged (JSON identical)", JSON.stringify(lawnNow) === JSON.stringify(lawnSnap));
const html = read("lawn-care-price-calculator/index.html");
for (const id of ["size", "unit", "mow", "edge", "trim", "leaf", "fert", "aerate", "discountPct", "months", "wage", "crew", "equipHr", "setupMin", "miles", "cpm", "targetPct", "o-contract", "o-monthly", "o-min", "o-status"])
  check(`lawn page still has id ${id}`, new RegExp(`id="${id}"`).test(html));
check("lawn calc default values unchanged", /id="size" type="number" inputmode="decimal" value="0.25"/.test(html) && /id="mow"[^>]*value="28"/.test(html) && /id="targetPct"[^>]*value="30"/.test(html));

// 2. Module math with the page's placeholder defaults, parsed from the HTML.
function pageVal(id) { const m = html.match(new RegExp(`<input id="${id}"[^>]*value="([^"]*)"`)); return m ? m[1] : null; }
function pageSel(id) { const m = html.match(new RegExp(`<select id="${id}">(.*?)</select>`)); return m ? (m[1].match(/<option selected>([^<]*)</) || [])[1] : null; }
const D = {
  roofFt: +pageVal("xm-ft"), mode: pageSel("xm-mode"), rateLabor: +pageVal("xm-rate-labor"), rateLights: +pageVal("xm-rate-lights"),
  trees: +pageVal("xm-trees"), treePrice: +pageVal("xm-tree-price"), bushes: +pageVal("xm-bushes"), bushPrice: +pageVal("xm-bush-price"),
  minimum: +pageVal("xm-min"), takedown: pageSel("xm-takedown"), takedownPrice: +pageVal("xm-takedown-price"),
  storage: pageSel("xm-storage"), storagePrice: +pageVal("xm-storage-price"), installHours: +pageVal("xm-hours"), takedownHours: +pageVal("xm-td-hours"),
  crew: +pageVal("xm-crew"), wage: +pageVal("xm-wage"), lightsCostFt: +pageVal("xm-lights-cost"), targetPct: +pageVal("xm-target")
};
check("page defaults parsed", D.roofFt === 150 && D.mode === "Labor only" && D.rateLabor === 3 && D.rateLights === 6 && D.minimum === 400 && D.takedown === "Yes" && D.storage === "No", JSON.stringify(D));
let r = christmasLights(D);
check("default: install 710", near(r.install, 710) && near(r.base, 450) && near(r.addons, 260));
check("default: total 860 (take-down on, storage off)", near(r.total, 860) && near(r.takedown, 150) && r.storage === 0);
check("default: cost 360, profit 500", near(r.cost, 360) && near(r.profit, 500) && r.lightsCost === 0);
check("default: margin and min price", near(r.margin, 500 / 860) && near(r.minPrice, 360 / 0.7) && r.meetsTarget === true);
r = christmasLights(Object.assign({}, D, { mode: "Lights included" }));
check("lights included: total 1310, cost 585, profit 725", near(r.total, 1310) && near(r.cost, 585) && near(r.profit, 725) && near(r.margin, 725 / 1310));
r = christmasLights(Object.assign({}, D, { roofFt: 50, trees: 0, bushes: 0 }));
check("minimum binds: 150 -> 400, total 550", near(r.installBeforeMin, 150) && near(r.install, 400) && near(r.total, 550));
r = christmasLights(Object.assign({}, D, { takedown: "No", storage: "Yes" }));
check("take-down off, storage on", near(r.takedown, 0) && near(r.storage, 75) && near(r.total, 785) && near(r.hours, 6));
r = christmasLights(Object.assign({}, D, { storage: "Yes" }));
check("take-down and storage both on", near(r.total, 935));
r = christmasLights(Object.assign({}, D, { roofFt: 0, trees: 0, bushes: 0 }));
check("zero roofline and no add-ons: install 0, no minimum", r.install === 0 && near(r.total, 150));
r = christmasLights(Object.assign({}, D, { roofFt: 0, trees: 3, bushes: 0 }));
check("add-ons only: minimum applies to 300 -> 400", near(r.installBeforeMin, 300) && near(r.install, 400));
r = christmasLights(Object.assign({}, D, { targetPct: 100 }));
check("target clamped to 99%", near(r.minPrice, 360 / 0.01));
r = christmasLights({});
check("empty input is all zero, no NaN", Object.values(r).every((x) => typeof x === "boolean" || x === 0), JSON.stringify(r));
r = christmasLights(Object.assign({}, D, { mode: "anything else" }));
check("unknown mode behaves as labor only", near(r.rate, 3));
check("christmasLights exported to window API source", /christmasLights: christmasLights/.test(read("assets/lawn-care.js")));

// 3. Placeholder labeling; no market-rate claim; paid workbook now includes the Christmas tab.
const sec = html.slice(html.indexOf('<section id="christmas-lights">'), html.indexOf("</section>", html.indexOf('<section id="christmas-lights">')));
check("module section present", sec.length > 500);
for (const id of ["xm-rate-labor", "xm-rate-lights", "xm-tree-price", "xm-bush-price", "xm-min", "xm-takedown-price", "xm-storage-price"])
  check(`label for ${id} says PLACEHOLDER`, new RegExp(`<label>[^<]*PLACEHOLDER[^<]*<input id="${id}"`).test(sec));
check("section says not a market rate", /PLACEHOLDER, not a market rate/.test(sec));
check("paid blurb says US$12 workbook includes Christmas Lights tab (7 tabs)", /US\$12 workbook has 7 tabs, including a Christmas Lights tab/i.test(html));
check("visible FAQ confirms the paid Christmas Lights tab", /Does the US\$12 workbook include a Christmas Lights tab\?/.test(html) && /paid Lawn Care Pricing/.test(html) && /has 7 tabs, including a Christmas Lights tab/.test(html));
const lawnLds = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
const lawnProd = lawnLds.find((d) => d["@type"] === "Product" && /Lawn Care/.test(d.name || ""));
check("lawn Product JSON-LD still USD 12.00", lawnProd && lawnProd.offers && lawnProd.offers.price === "12.00" && lawnProd.offers.priceCurrency === "USD");
check("lawn Product JSON-LD description mentions Christmas Lights tab and 7 tabs", lawnProd && /Christmas Lights tab/.test(lawnProd.description) && /7 tabs/.test(lawnProd.description));
const lawnFaq = lawnLds.find((d) => d["@type"] === "FAQPage");
check("FAQ JSON-LD includes the Christmas Lights tab question", lawnFaq && lawnFaq.mainEntity.some((q) => /Christmas Lights tab/.test(q.name) && /7 tabs/.test(q.acceptedAnswer.text)));
check("buy button stays a static a.cta with data-buy", /<a class="cta" href="https:\/\/quoteloom.gumroad.com\/l\/lawn-care-calculator" data-buy="lawn-care"/.test(html));
check("module links to the guide", sec.includes('href="/guides/how-to-price-christmas-light-installation/"'));

// 4. Guide.
const G = "guides/how-to-price-christmas-light-installation/index.html";
const g = read(G);
check("guide title", g.includes("<title>How to Price Christmas Light Installation: Roofline Feet, Lights Included, Take-Down and Storage | Quoteloom</title>"));
check("guide h1", /<h1>How to price Christmas light installation \(roofline feet, lights included, take-down and storage\)<\/h1>/.test(g));
check("guide canonical", g.includes('<link rel="canonical" href="https://quoteloom.github.io/guides/how-to-price-christmas-light-installation/">'));
const lds = [...g.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
check("guide has Article, Breadcrumb and FAQPage JSON-LD", lds.length === 3 && lds[0]["@type"] === "Article" && lds[1]["@type"] === "BreadcrumbList" && lds[2]["@type"] === "FAQPage");
check("FAQ JSON-LD has 6 questions matching visible h3", lds[2].mainEntity.length === 6 && lds[2].mainEntity.every((q) => g.includes(`<h3>${q.name.replace(/&/g, "&amp;")}</h3>`)));
check("guide cites Zarla with URL", g.includes("https://www.zarla.com/guides/christmas-light-installation-pricing") && /updated November 2026/i.test(g));
check("guide quotes Zarla accurately", g.includes("typical, not a rule; your costs and your market come first") && g.includes("$2 to $5 a foot of roofline to hang lights the customer owns, and $5 to $10 a foot when the lights are included or rented"));
check("guide says other publishers were not opened", /ThePricer, Fixr and Strandr pages were not opened|were not opened for this guide/.test(g));
check("guide worked example numbers", ["$710.00", "$860.00", "$514.29", "$1,310.00", "$585.00", "$725.00", "$550.00"].every((s) => g.includes(s)));
check("guide labels placeholders, not market rates", /not market rates/.test(g) && /placeholder/i.test(g));
check("guide links to lawn calculator module", g.includes('href="/lawn-care-price-calculator/#christmas-lights"'));
check("guide links to lawn guides", g.includes("/guides/how-to-price-lawn-care-jobs/") && g.includes("/guides/how-to-price-lawn-fertilization/"));
check("guide mentions US$12 workbook Christmas Lights tab (7 tabs)", /US\$12 lawn-care workbook includes a Christmas Lights tab \(7 tabs/.test(g));
check("guide buy button is a static a.cta with data-buy=lawn-care", /<a class="cta" href="https:\/\/quoteloom.gumroad.com\/l\/lawn-care-calculator" data-buy="lawn-care"/.test(g));
const home = read("index.html");
const homeProd = [...home.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "Product" && /Lawn Care/.test(d.name || ""));
check("homepage lawn Product JSON-LD still USD 12.00 and mentions the tab", homeProd && homeProd.offers.price === "12.00" && homeProd.offers.priceCurrency === "USD" && /Christmas Lights tab/.test(homeProd.description) && /7 tabs/.test(homeProd.description));
check("homepage visible blurb mentions 7 tabs and Christmas Lights", /US\$12 workbook has 7 tabs, including a Fertilization/.test(home) && /Christmas Lights tab/.test(home));
check("lawn guides link back", read("guides/how-to-price-lawn-care-jobs/index.html").includes("/guides/how-to-price-christmas-light-installation/") && read("guides/how-to-price-lawn-fertilization/index.html").includes("/guides/how-to-price-christmas-light-installation/"));
for (const hub of ["guides/index.html", "home-services/index.html", "index.html"])
  check(`card on ${hub}`, read(hub).includes('href="/guides/how-to-price-christmas-light-installation/"'));
const hs = read("home-services/index.html");
const il = [...hs.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "CollectionPage").mainEntity.itemListElement;
check("home-services ItemList includes guide and positions are sequential", il.some((i) => i.url.endsWith("/guides/how-to-price-christmas-light-installation/")) && il.every((i, k) => i.position === k + 1));
check("sitemap entry", read("sitemap.xml").includes("<loc>https://quoteloom.github.io/guides/how-to-price-christmas-light-installation/</loc>"));
check("guide in llm md output", fs.existsSync(path.join(ROOT, "guides/how-to-price-christmas-light-installation/index.md")) || /christmas-light-installation/.test(read("llms.txt")));

console.log(`\n${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
