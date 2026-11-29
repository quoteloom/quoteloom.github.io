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
check("en calc title", /<title>Free Airbnb Profit Calculator: Cash Flow and Occupancy \| Quoteloom<\/title>/.test(enCalc));
check("en calc h1", /<h1>Free Airbnb profit calculator for short-term rentals<\/h1>/.test(enCalc));
check("en calc not-affiliated line", enCalc.includes("Quoteloom is not affiliated with, endorsed by, or sponsored by Airbnb."));
check("en calc platform default stays 15", /id="platform"[^>]*value="15"/.test(enCalc));
check("en checklist title", /<title>Free Airbnb Cleaning Checklist for Turnovers \(Printable PDF\) \| Quoteloom<\/title>/.test(enList));
check("en checklist h1", /<h1>Airbnb and vacation rental turnover cleaning checklist<\/h1>/.test(enList));
check("en checklist not-affiliated line", enList.includes("Quoteloom is not affiliated with, endorsed by, or sponsored by Airbnb."));
check("en checklist has printable PDF", enList.includes("/assets/rental-turnover-checklist.pdf") && /printable/i.test(enList));

console.log(`${n - fail}/${n} PASS`); process.exit(fail ? 1 : 0);
