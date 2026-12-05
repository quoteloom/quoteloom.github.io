const { execFileSync } = require("child_process"); const path = require("path"); const fs = require("fs");
const { airbnb } = require("../assets/airbnb.js"); const out = path.join(require("os").tmpdir(), "ql_airbnb.json");
execFileSync("python3", [path.join(__dirname, "airbnb_cases.py"), out]);
let n = 0, fail = 0;
function close(g, e) {
  if (e === null || e === undefined) return g === null || g === undefined;
  if (typeof e === "string") return g === e;
  return typeof g === "number" && Math.abs(g - e) <= 1e-6 + 1e-9 * Math.abs(e);
}
for (const c of JSON.parse(fs.readFileSync(out, "utf8"))) {
  const r = airbnb(c.in);
  for (const k of Object.keys(c.exp)) {
    n++;
    if (!close(r[k], c.exp[k])) { fail++; console.log("FAIL", k, r[k], c.exp[k]); }
  }
}
// Page titles and the not-affiliated line (EN calculator + checklist).
const root = path.join(__dirname, "..");
function read(rel) { return fs.readFileSync(path.join(root, rel), "utf8"); }
function check(name, cond) {
  n++;
  if (!cond) { fail++; console.log("FAIL", name); }
}
const enCalc = read("airbnb-profit-calculator/index.html");
const enList = read("rental-turnover-checklist/index.html");
check("en calc title", /<title>Free Airbnb Income and Profit Calculator \| Quoteloom<\/title>/.test(enCalc));
check("en calc h1", /<h1>Free Airbnb income and profit calculator for short-term rentals<\/h1>/.test(enCalc));
check("en calc og:title", enCalc.includes('content="Free Airbnb Income and Profit Calculator"'));
check("en calc meta and og:description", enCalc.includes('content="Free Airbnb income and profit calculator. Enter nightly rate, occupancy and fees to see cash flow and break-even occupancy. No signup."') && (enCalc.match(/content="Free Airbnb income and profit calculator\. Enter nightly rate, occupancy and fees to see cash flow and break-even occupancy\. No signup."/g) || []).length >= 2);
check("en calc intro starts with income starting point", /Nightly rate &times; occupancy is the income starting point/.test(enCalc) && /subtracts fees and costs to estimate cash flow/.test(enCalc));
check("en calc income FAQ visible", /<h3>How do I calculate Airbnb income or revenue\?<\/h3>/.test(enCalc) && /The result is estimated cash flow, not a tax figure/.test(enCalc));
const incomeFaq = enCalc.match(/<h3>How do I calculate Airbnb income or revenue\?<\/h3>\s*<p>([^<]*)<\/p>/);
check("en calc income FAQ has no invented numbers", incomeFaq && !/\$\d/.test(incomeFaq[1]) && !/\b\d{2,}%/.test(incomeFaq[1]));
const abFaq = [...enCalc.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "FAQPage");
check("en calc income FAQ in FAQPage", abFaq && abFaq.mainEntity.some((q) => q.name === "How do I calculate Airbnb income or revenue?" && /estimated cash flow, not a tax figure/.test(q.acceptedAnswer.text) && !/\$\d/.test(q.acceptedAnswer.text)));
check("en calc does not add a revenue output line", !/id="[^"]*revenue/i.test(enCalc));
check("en calc not-affiliated line", enCalc.includes("Quoteloom is not affiliated with, endorsed by, or sponsored by Airbnb."));
check("en calc platform default stays 15", /id="platform"[^>]*value="15"/.test(enCalc));
check("en checklist title", /<title>Free Airbnb Cleaning Checklist for Turnovers \(Printable PDF\) \| Quoteloom<\/title>/.test(enList));
check("en checklist h1", /<h1>Airbnb and vacation rental turnover cleaning checklist<\/h1>/.test(enList));
check("en checklist not-affiliated line", enList.includes("Quoteloom is not affiliated with, endorsed by, or sponsored by Airbnb."));
check("en checklist has printable PDF", enList.includes("/assets/rental-turnover-checklist.pdf") && /printable/i.test(enList));


// Batch 29 (QB-43): worked example, host fee, wording, schema. Default platform stays 15.
// Kit CTA: paid listing is now the Short-Term Rental Profit & Launch Kit at the same US$15 URL.
function usd(x) {
  const n = Math.abs(x).toFixed(2);
  const [a, b] = n.split(".");
  return (x < 0 ? "-" : "") + "$" + a.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + b;
}
const example = enCalc.match(/<h2>Worked example: what \$165 a night at 62% occupancy earns<\/h2>([\s\S]*?)<h2>/);
check("worked example section present", !!(example && example[1].length > 200));
const ex = example ? example[1] : "";
const def = { rate: 165, occ: 62, stay: 3.5, cleanFee: 125, platform: 15, lodgingTax: 6, cleanCost: 85, supplies: 12, mgmt: 0, housing: 1362, util: 180, other: 149, annualFixed: 4400, invested: 92000 };
const got = airbnb(def);
const suppliesCost = got.stays * (def.cleanCost + def.supplies);
check("worked example nights 226.3 matches formula", Math.abs(got.nights - 226.3) < 1e-9 && ex.includes("226.3"));
check("worked example stays displayed from formula", ex.includes(got.stays.toFixed(3)));
check("worked example lodging " + usd(got.lodging), ex.includes(usd(got.lodging)));
check("worked example cleaning-fee " + usd(got.cleanRev), ex.includes(usd(got.cleanRev)));
check("worked example gross " + usd(got.gross), ex.includes(usd(got.gross)));
check("worked example platform " + usd(got.plat), ex.includes(usd(got.plat)));
check("worked example lodging tax " + usd(got.ltax), ex.includes(usd(got.ltax)));
check("worked example net " + usd(got.net), ex.includes(usd(got.net)));
check("worked example cleaning and supplies " + usd(suppliesCost), ex.includes(usd(suppliesCost)));
check("worked example fixed " + usd(got.fixed), ex.includes(usd(got.fixed)));
check("worked example cash flow " + usd(got.cf), ex.includes(usd(got.cf)));
check("worked example monthly cash flow " + usd(got.cfm), ex.includes(usd(got.cfm)));
check("worked example cash-on-cash " + (got.coc * 100).toFixed(2) + "%", ex.includes((got.coc * 100).toFixed(2) + "%"));
check("worked example break-even " + (got.beo * 100).toFixed(2) + "%", ex.includes((got.beo * 100).toFixed(2) + "%"));
check("worked example uses the 15% page default, not 15.5", /15% of gross/.test(ex) && !/15\.5% of gross/.test(ex));

check("H2 how this Airbnb income calculator works", /<h2>How this Airbnb income calculator works<\/h2>/.test(enCalc));
check("H2 Airbnb revenue vs income vs profit", /<h2>Airbnb revenue vs income vs profit<\/h2>/.test(enCalc));
check("H2 Airbnb host fee", /<h2>Airbnb host fee<\/h2>/.test(enCalc));
check("H2 methodology and limitations", /<h2>Methodology and limitations<\/h2>/.test(enCalc));
check("methodology reuses the 365-day sentence", /This page uses one average rate and occupancy over 365 days/.test(enCalc));
check("visible last-reviewed date is December 2026", /Last reviewed:\s*December 2026/.test(enCalc));
check("no named individual author", !/I'm (a |an )|written by [A-Z]/i.test(enCalc));

function visibleMain(page) {
  const main = page.match(/<main>([\s\S]*)<\/main>/);
  let text = main ? main[1] : page;
  text = text.replace(/<script[\s\S]*?<\/script>/g, " ");
  text = text.replace(/<style[\s\S]*?<\/style>/g, " ");
  text = text.replace(/<[^>]+>/g, " ");
  text = text.replace(/&[a-zA-Z]+;/g, " ");
  return text;
}
const vis = visibleMain(enCalc);
function countPhrase(s, phrase) {
  const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  return (s.match(re) || []).length;
}
check("visible phrase Airbnb income calculator once", countPhrase(vis, "Airbnb income calculator") === 1);
check("visible phrase Airbnb revenue calculator once", countPhrase(vis, "Airbnb revenue calculator") === 1);
check("visible phrase free Airbnb profit calculator once", countPhrase(vis, "free Airbnb profit calculator") === 1);
check("visible phrase Airbnb occupancy and break-even once", countPhrase(vis, "Airbnb occupancy and break-even") === 1);

check("host fee states 15.5% for most hosts", /15\.5%\s+for most hosts/.test(enCalc));
check("host fee cites resource article 288", enCalc.includes("https://www.airbnb.com/resources/hosting-homes/a/how-much-does-airbnb-charge-hosts-288"));
check("host fee cites help article 1857", enCalc.includes("https://www.airbnb.com/help/article/1857"));
check("host fee cites October 13, 2026", /October 13, 2026/.test(enCalc));
check("host fee checked December 4, 2026", /December 4, 2026/.test(enCalc));
check("host fee tells reader to type 15.5 and keep default 15", /type <b>15\.5<\/b> to match/.test(enCalc) && /id="platform"[^>]*value="15"/.test(enCalc));
check("host fee links to the profit guide", /href="\/guides\/calculate-airbnb-short-term-rental-profit\/"/.test(enCalc));

check("break-even FAQ visible with formula figure", /<h3>What is a good occupancy rate to break even\?<\/h3>/.test(enCalc) && enCalc.includes((got.beo * 100).toFixed(2) + "%"));
const beFaq = [...enCalc.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "FAQPage");
const beQ = beFaq && beFaq.mainEntity.find((q) => q.name === "What is a good occupancy rate to break even?");
check("break-even FAQ in FAQPage with the same figure", !!(beQ && beQ.acceptedAnswer.text.includes((got.beo * 100).toFixed(2) + "%") && /does not publish a typical occupancy/.test(beQ.acceptedAnswer.text)));
check("FAQPage still has income FAQ", beFaq && beFaq.mainEntity.some((q) => q.name === "How do I calculate Airbnb income or revenue?"));
check("title and H1 unchanged", /<title>Free Airbnb Income and Profit Calculator \| Quoteloom<\/title>/.test(enCalc) && /<h1>Free Airbnb income and profit calculator for short-term rentals<\/h1>/.test(enCalc));

const blocks = [...enCalc.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
const types = blocks.map((d) => d["@type"]);
check("JSON-LD includes WebApplication, BreadcrumbList, FAQPage", types.includes("WebApplication") && types.includes("BreadcrumbList") && types.includes("FAQPage"));
const app = blocks.find((d) => d["@type"] === "WebApplication") || {};
check("WebApplication is a free Offer at 0 USD", app.applicationCategory === "BusinessApplication" && app.offers && app.offers["@type"] === "Offer" && String(app.offers.price) === "0" && app.offers.priceCurrency === "USD" && app.isAccessibleForFree === true);
const crumbs = blocks.find((d) => d["@type"] === "BreadcrumbList") || {};
check("BreadcrumbList goes through /property/", Array.isArray(crumbs.itemListElement) && crumbs.itemListElement.some((x) => x.item === "https://quoteloom.github.io/") && crumbs.itemListElement.some((x) => x.item === "https://quoteloom.github.io/property/") && crumbs.itemListElement.some((x) => x.item === "https://quoteloom.github.io/airbnb-profit-calculator/"));
check("no Review or AggregateRating markup", !blocks.some((d) => {
  const typ = [].concat(d["@type"] || []);
  return typ.includes("Review") || typ.includes("AggregateRating") || d.review != null || d.aggregateRating != null;
}));
const buy = [...enCalc.matchAll(/<a\b[^>]*class="cta"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
check("airbnb-profit CTA points to the kit at US$15", buy.some((a) => /data-buy="airbnb-profit"/.test(a) && /href="https:\/\/quoteloom.gumroad.com\/l\/airbnb-profit-calculator"/.test(a) && /data-buy-label="Get the Short-Term Rental Profit &amp; Launch Kit: US\$15"/.test(a) && />Get the Short-Term Rental Profit &amp; Launch Kit: US\$15</.test(a)));
check("kit CTA names what is included and keeps US$15", /Short-Term Rental Profit &amp; Launch Kit/.test(enCalc) && /nightly-rate and cleaning-fee planner/.test(enCalc) && /monthly P&amp;L/.test(enCalc) && /year-end records/.test(enCalc) && /US\$15/.test(enCalc));
check("Property Investor copy does not claim the same files as the kit", /not the kit's rate planner/.test(enCalc) && !/the same files sold separately, US\$30 total/.test(enCalc));
check("other buy CTAs unchanged", buy.some((a) => /data-buy="property-investor-bundle"/.test(a) && /Get the Property Investor Business Kit: US\$24/.test(a)) && buy.some((a) => /data-buy="rental-host-os"/.test(a) && /Get Rental Host OS: US\$29/.test(a)));
const esCalc = read("es/airbnb-profit-calculator/index.html");
const esBuy = [...esCalc.matchAll(/<a\b[^>]*class="cta"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
check("ES airbnb-profit CTA points to the kit at US$15", esBuy.some((a) => /data-buy="airbnb-profit"/.test(a) && /href="https:\/\/quoteloom.gumroad.com\/l\/airbnb-profit-calculator"/.test(a) && /data-buy-label="Obtener el kit de ganancia y arranque para rentas de corta estancia: US\$15"/.test(a) && />Obtener el kit de ganancia y arranque para rentas de corta estancia: US\$15</.test(a)));
check("ES kit CTA is in Spanish and names what is included", /planificador de tarifa por noche y de tarifa de limpieza/.test(esCalc) && /estado de resultados mensual/.test(esCalc) && /lista de verificación de registros de fin de año/.test(esCalc) && /Los archivos están en inglés/.test(esCalc) && /US\$15/.test(esCalc));
check("ES Property Investor copy does not claim the same files as the kit", /no incluye el planificador de tarifas/.test(esCalc) && !/los mismos archivos que se venden por separado, US\$30 en total/.test(esCalc));
const home = read("index.html");
const homeBuy = [...home.matchAll(/<a\b[^>]*class="cta"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
check("homepage #airbnb-profit CTA points to the kit at US$15", /id="airbnb-profit"/.test(home) && homeBuy.some((a) => /data-buy="airbnb-profit"/.test(a) && /href="https:\/\/quoteloom.gumroad.com\/l\/airbnb-profit-calculator"/.test(a) && />Get the Short-Term Rental Profit &amp; Launch Kit: US\$15</.test(a)));
check("homepage drops the US$30 two-calculators claim", /not the kit's rate planner/.test(home) && !/US\$24 instead of US\$30 for the two calculators alone/.test(home));
const rentalCalc = read("rental-calculator/index.html");
check("rental calculator Property Investor copy does not claim the same files as the kit", /not the kit's rate planner/.test(rentalCalc) && !/the same files sold separately, US\$30 total/.test(rentalCalc));
for (const rel of ["guides/calculate-airbnb-short-term-rental-profit/index.html", "guides/rental-arbitrage-can-it-cover-the-rent/index.html"]) {
  const g = read(rel);
  const gBuy = [...g.matchAll(/<a\b[^>]*class="cta"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
  check(rel + " CTA points to the kit at US$15", gBuy.some((a) => /data-buy="airbnb-profit"/.test(a) && />Get the Short-Term Rental Profit &amp; Launch Kit: US\$15</.test(a)));
  check(rel + " Property Investor copy does not treat the launch kit as the same files", /not the kit's rate planner/.test(g) && !/Get the Airbnb profit spreadsheet: US\$15/.test(g));
}


console.log(`${n - fail}/${n} PASS`); process.exit(fail ? 1 : 0);
