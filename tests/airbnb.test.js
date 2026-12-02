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

console.log(`${n - fail}/${n} PASS`); process.exit(fail ? 1 : 0);
