/* Quote and scope gap checker: rules, arithmetic, no network calls, and wiring. */
const fs = require("fs");
const path = require("path");
const QC = require("../assets/quote-checker.js");

const root = path.join(__dirname, "..");
const PREFIX = "https://quoteloom.github.io";

let n = 0, fail = 0;
function check(name, ok, detail) {
  n++;
  if (!ok) { fail++; console.log("FAIL", name, detail || ""); }
  else console.log("PASS", name);
}
function eq(name, got, exp, tol) {
  const ok = typeof exp === "number" && typeof got === "number" && tol != null
    ? Math.abs(got - exp) <= tol
    : Object.is(got, exp) || got === exp;
  check(name, ok, `got ${JSON.stringify(got)} expected ${JSON.stringify(exp)}`);
}

// --- rounding and input parsing ---
eq("round2 1.005", QC.round2(1.005), 1.01);
eq("round2 10", QC.round2(10), 10);
eq("round2 string", QC.round2("12.345"), 12.35);
eq("num blank is null", QC.num(""), null);
eq("num null is null", QC.num(null), null);
eq("num bad is null", QC.num("abc"), null);
eq("num 0", QC.num("0"), 0);

// --- effective hourly rate: (price - materials) / (labor + drive) ---
eq("hourly basic", QC.effectiveHourly({ quotedPrice: 280, materialsCost: 40, laborHours: 3, driveHours: 1 }), 60);
eq("hourly no materials", QC.effectiveHourly({ quotedPrice: 200, laborHours: 4, driveHours: 1 }), 40);
eq("hourly materials blank treated as 0", QC.effectiveHourly({ quotedPrice: 200, materialsCost: "", laborHours: 4, driveHours: 1 }), 40);
eq("hourly drive only", QC.effectiveHourly({ quotedPrice: 90, laborHours: 0, driveHours: 1.5 }), 60);
eq("hourly cents", QC.effectiveHourly({ quotedPrice: 100, materialsCost: 1, laborHours: 3, driveHours: 0 }), 33);
eq("hourly missing price", QC.effectiveHourly({ laborHours: 3, driveHours: 1 }), null);
eq("hourly zero hours", QC.effectiveHourly({ quotedPrice: 100, laborHours: 0, driveHours: 0 }), null);
eq("hourly missing hours", QC.effectiveHourly({ quotedPrice: 100 }), null);
eq("hourly negative price ignored", QC.effectiveHourly({ quotedPrice: -10, laborHours: 2, driveHours: 0 }), null);
eq("hourly negative materials treated as 0", QC.effectiveHourly({ quotedPrice: 100, materialsCost: -20, laborHours: 2, driveHours: 0 }), 50);
eq("hourly string inputs", QC.effectiveHourly({ quotedPrice: "280", materialsCost: "40", laborHours: "3", driveHours: "1" }), 60);
eq("hourly trip fee not subtracted", QC.effectiveHourly({ quotedPrice: 280, materialsCost: 40, laborHours: 3, driveHours: 1, tripFee: 50 }), 60);

// --- floor, minimum, leftover ---
eq("floor above", QC.floorDelta({ quotedPrice: 320, walkAwayFloor: 300 }), 20);
eq("floor equal", QC.floorDelta({ quotedPrice: 300, walkAwayFloor: 300 }), 0);
eq("floor below", QC.floorDelta({ quotedPrice: 280, walkAwayFloor: 300 }), -20);
eq("floor missing", QC.floorDelta({ quotedPrice: 280 }), null);
eq("floor missing price", QC.floorDelta({ walkAwayFloor: 300 }), null);
eq("min below", QC.minimumDelta({ quotedPrice: 120, minimumCharge: 150 }), -30);
eq("min above", QC.minimumDelta({ quotedPrice: 200, minimumCharge: 150 }), 50);
eq("leftover positive", QC.leftoverAfterCosts({ quotedPrice: 280, jobCosts: 220 }), 60);
eq("leftover negative", QC.leftoverAfterCosts({ quotedPrice: 200, jobCosts: 220 }), -20);
eq("leftover missing costs", QC.leftoverAfterCosts({ quotedPrice: 200 }), null);

// --- gap rules ---
const empty = QC.assess(QC.emptyInput());
check("empty has price gap", empty.gaps.some((g) => g.id === "price"));
QC.QUOTE_FLAGS.forEach((flag) => {
  check(`empty has ${flag.id} gap`, empty.gaps.some((g) => g.id === flag.id));
});
check("empty has floor gap", empty.gaps.some((g) => g.id === "walkAwayFloor"));
check("empty has no arithmetic risks", empty.findings.length === 0);
check("empty math hourly null", empty.math.effectiveHourly == null);
check("empty math not below floor", empty.math.belowFloor === false);

const allOn = {
  quotedPrice: 400,
  hasMinimum: true, minimumCharge: 150,
  hasTravel: true, driveHours: 0.5,
  hasTax: true, hasMaterials: true, materialsCost: 20,
  hasLaborHours: true, laborHours: 4,
  hasScope: true, hasExclusions: true,
  hasPaymentTerms: true, hasExpiry: true, hasChangeOrder: true,
  walkAwayFloor: 350, jobCosts: 200, targetHourly: 50
};
const ok = QC.assess(allOn);
check("complete quote has no gaps", ok.gaps.length === 0, JSON.stringify(ok.gaps));
check("complete quote has no risks", ok.findings.length === 0, JSON.stringify(ok.findings));
eq("complete hourly", ok.math.effectiveHourly, 84.44, 0.011); // (400-20)/4.5 = 84.444... -> 84.44
eq("complete floor delta", ok.math.floorDelta, 50);
check("complete not below floor", ok.math.belowFloor === false);

const ex = QC.assess(QC.exampleInput());
check("example is labeled sample math", QC.exampleInput().quotedPrice === 280);
eq("example hourly", ex.math.effectiveHourly, 60); // (280-40)/(3+1)
eq("example floor delta", ex.math.floorDelta, -20);
check("example below floor", ex.math.belowFloor === true);
check("example not below minimum", ex.math.belowMinimum === false);
eq("example leftover", ex.math.leftoverAfterCosts, 60);
check("example below target hourly", ex.math.belowTargetHourly === true); // 60 < 70
check("example has travel gap", ex.gaps.some((g) => g.id === "hasTravel"));
check("example has tax gap", ex.gaps.some((g) => g.id === "hasTax"));
check("example has exclusions gap", ex.gaps.some((g) => g.id === "hasExclusions"));
check("example has expiry gap", ex.gaps.some((g) => g.id === "hasExpiry"));
check("example has change-order gap", ex.gaps.some((g) => g.id === "hasChangeOrder"));
check("example has no price gap", !ex.gaps.some((g) => g.id === "price"));
check("example has belowFloor finding", ex.findings.some((g) => g.id === "belowFloor"));
check("example has belowTargetHourly finding", ex.findings.some((g) => g.id === "belowTargetHourly"));
check("gap explanations are non-empty", ex.gaps.every((g) => g.explanation && g.explanation.length > 20));
check("no invented benchmark wording", [...ex.gaps, ...ex.findings].every((g) => !/industry average|typical rate|market rate of/i.test(g.explanation)));

const belowMin = QC.assess({ quotedPrice: 100, hasMinimum: true, minimumCharge: 150, walkAwayFloor: 80,
  hasTravel: true, hasTax: true, hasMaterials: true, hasLaborHours: true, hasScope: true,
  hasExclusions: true, hasPaymentTerms: true, hasExpiry: true, hasChangeOrder: true });
check("below minimum finding", belowMin.findings.some((g) => g.id === "belowMinimum") && belowMin.math.belowMinimum);

const belowCosts = QC.assess({ quotedPrice: 100, jobCosts: 180, walkAwayFloor: 50,
  hasMinimum: true, hasTravel: true, hasTax: true, hasMaterials: true, hasLaborHours: true,
  hasScope: true, hasExclusions: true, hasPaymentTerms: true, hasExpiry: true, hasChangeOrder: true });
check("below costs finding", belowCosts.findings.some((g) => g.id === "belowCosts") && belowCosts.math.belowCosts);

// ticking a flag removes that gap only
const oneTick = QC.assess({ quotedPrice: 200, hasScope: true, walkAwayFloor: 200 });
check("ticked scope is not a gap", !oneTick.gaps.some((g) => g.id === "hasScope"));
check("unticked exclusions still a gap", oneTick.gaps.some((g) => g.id === "hasExclusions"));

// --- no network calls in the script ---
const src = fs.readFileSync(path.join(root, "assets", "quote-checker.js"), "utf8");
const networkRe = /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|navigator\.sendBeacon|axios|\$\.ajax|\$\.get|\$\.post|new Image\s*\()\b/;
check("script has no network call APIs", !networkRe.test(src), src.match(networkRe) && src.match(networkRe)[0]);
check("script does not load remote URLs", !/https?:\/\/(?!quoteloom\.github\.io)/.test(src));
check("script does not mention analytics beacons", !/google-analytics|gtag\(|gtm\.js|plausible|pixel/i.test(src));
check("page script is only quote-checker.js", (() => {
  const html = fs.readFileSync(path.join(root, "quote-checker", "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script\b([^>]*)>/g)].map((m) => m[1]);
  const srcs = scripts.map((a) => (a.match(/src="([^"]+)"/) || [])[1]).filter(Boolean);
  return srcs.length === 1 && srcs[0] === "/assets/quote-checker.js";
})());

// --- wiring ---
const html = fs.readFileSync(path.join(root, "quote-checker", "index.html"), "utf8");
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
const hub = fs.readFileSync(path.join(root, "home-services", "index.html"), "utf8");
const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
const llms = fs.existsSync(path.join(root, "llms.txt")) ? fs.readFileSync(path.join(root, "llms.txt"), "utf8") : "";

check("page exists with title and h1", /<title>Free Quote and Scope Gap Checker \| Quoteloom<\/title>/.test(html) && /<h1>Free quote and scope gap checker<\/h1>/.test(html));
check("canonical", html.includes('<link rel="canonical" href="https://quoteloom.github.io/quote-checker/">'));
check("atom alternate in head", html.includes('rel="alternate" type="application/atom+xml"') && html.includes("https://quoteloom.github.io/feed.xml"));
check("footer feed and llms", /<footer>[\s\S]*href="\/feed.xml"[\s\S]*href="\/llms.txt"[\s\S]*<\/footer>/.test(html));
check("nav hubs", html.includes('href="/home-services/"') && html.includes('href="/property/"') && html.includes('href="/trucking/"') && html.includes('href="/guides/"'));
check("og image exists", fs.existsSync(path.join(root, "assets", "preview-quote.png")));
check("og image referenced", html.includes("https://quoteloom.github.io/assets/preview-quote.png"));
check("checklist aid disclaimer", /checklist aid/i.test(html) && /not legal/i.test(html) && /tax/i.test(html));
check("localStorage disclosed", /local storage/i.test(html));
check("in sitemap", sitemap.includes("https://quoteloom.github.io/quote-checker/"));
check("home-services hub links to it", hub.includes('href="/quote-checker/"'));
check("homepage links to it", home.includes('href="/quote-checker/"'));

const jsonBlocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
check("has JSON-LD", jsonBlocks.length >= 1);
let appOk = false;
for (const b of jsonBlocks) {
  const data = JSON.parse(b[1]);
  const types = [].concat(data["@type"] || []);
  if (types.includes("WebApplication") || types.includes("SoftwareApplication")) {
    appOk = true;
    check("JSON-LD offers price 0", data.offers && String(data.offers.price) === "0");
    check("JSON-LD no review", data.review == null && data.aggregateRating == null);
    const raw = JSON.stringify(data);
    check("JSON-LD no rating types", !raw.includes("aggregateRating") && !raw.includes('"Review"'));
  }
  check("JSON-LD not a Product", ![].concat(data["@type"] || []).includes("Product"));
}
check("WebApplication or SoftwareApplication JSON-LD", appOk);

const requiredHrefs = [
  "/quote-maker/",
  "/home-services/",
  "/house-cleaning-price-calculator/",
  "/pressure-washing-price-calculator/",
  "/pressure-washing-business-starter-kit/",
  "/home-services-business-os/",
  "/guides/how-to-write-a-cleaning-quote/",
  "/guides/minimum-charge-walk-away-price/",
  "/guides/how-to-compare-quoted-vs-actual-job-cost/"
];
for (const href of requiredHrefs) {
  check(`page links to ${href}`, html.includes(`href="${href}"`));
  const fp = path.join(root, href.replace(/^\//, ""), href.endsWith("/") ? "index.html" : "");
  check(`target exists ${href}`, fs.existsSync(fp), fp);
}
check("page has no Gumroad checkout CTA", !/gumroad\.com\/l\//i.test(html) && !/data-buy=/.test(html));

if (llms) {
  check("llms.txt links the markdown version", llms.includes("/quote-checker/index.html.md"));
}

const { execSync } = require("child_process");
function isTracked(rel) {
  try {
    execSync("git ls-files --error-unmatch " + JSON.stringify(rel), { cwd: root, stdio: "pipe" });
    return true;
  } catch (e) { return false; }
}
if (isTracked("quote-checker/index.html")) {
  const feed = fs.readFileSync(path.join(root, "feed.xml"), "utf8");
  check("feed includes quote-checker", feed.includes(PREFIX + "/quote-checker/"));
  const idx = feed.indexOf("<id>" + PREFIX + "/quote-checker/</id>");
  check("feed has quote-checker id", idx >= 0);
  if (idx >= 0) {
    const slice = feed.slice(idx, idx + 900);
    const published = (slice.match(/<published>([^<]+)<\/published>/) || [])[1];
    const updated = (slice.match(/<updated>([^<]+)<\/updated>/) || [])[1];
    const dates = execSync("git log --format=%aI -- quote-checker/index.html", { cwd: root, encoding: "utf8" }).trim().split("\n").filter(Boolean);
    check("feed published is first git date", published === dates[dates.length - 1], published + " vs " + dates[dates.length - 1]);
    check("feed updated is last git date", updated === dates[0], updated + " vs " + dates[0]);
  }
}

console.log(`\n${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
