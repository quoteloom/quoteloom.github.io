const fs = require("fs");
const path = require("path");
const L = require("../assets/lawn-bls-wage-floor.js");

const root = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const researchPaths = [
  path.join(root, "research/bls-oews-373011.md"),
  path.join(root, "../research/bls-oews-373011.md"),
];
const researchFile = researchPaths.find((p) => fs.existsSync(p));

let n = 0, fail = 0;
function check(name, cond) {
  n += 1;
  if (!cond) {
    fail += 1;
    console.log("FAIL", name);
  }
}

check("research file exists", !!researchFile);
const research = researchFile ? fs.readFileSync(researchFile, "utf8") : "";
const page = read("guides/lawn-care-bls-wages-and-pricing/index.html");
const csv = read("assets/data/bls-oews-373011-may2025.csv");

const figures = [
  { label: "37-3011 employment", values: ["952640", "952,640"], series: "OEUN000000000000037301101" },
  { label: "37-3011 mean hourly", values: ["20.33"], series: "OEUN000000000000037301103" },
  { label: "37-3011 mean annual", values: ["42290", "42,290"], series: "OEUN000000000000037301104" },
  { label: "37-3011 median hourly", values: ["18.82"], series: "OEUN000000000000037301108" },
  { label: "37-1012 employment", values: ["130760", "130,760"], series: "OEUN000000000000037101201" },
  { label: "37-1012 mean hourly", values: ["29.31"], series: "OEUN000000000000037101203" },
  { label: "37-1012 mean annual", values: ["60960", "60,960"], series: "OEUN000000000000037101204" },
  { label: "37-1012 median hourly", values: ["28.09"], series: "OEUN000000000000037101208" },
  { label: "all-occ employment", values: ["155495730", "155,495,730"] },
  { label: "all-occ mean hourly", values: ["33.54"] },
  { label: "all-occ mean annual", values: ["69770", "69,770"] },
  { label: "all-occ median hourly", values: ["24.51"] },
  { label: "37-2012 employment", values: ["860670", "860,670"], series: "OEUN000000000000037201201" },
  { label: "37-2012 mean hourly", values: ["17.83"], series: "OEUN000000000000037201203" },
  { label: "37-2012 mean annual", values: ["37080", "37,080"], series: "OEUN000000000000037201204" },
  { label: "37-2012 median hourly", values: ["17.07"], series: "OEUN000000000000037201208" },
  { label: "37-2011 employment", values: ["2209760", "2,209,760"], series: "OEUN000000000000037201101" },
  { label: "37-2011 mean hourly", values: ["18.64"], series: "OEUN000000000000037201103" },
  { label: "37-2011 mean annual", values: ["38760", "38,760"], series: "OEUN000000000000037201104" },
  { label: "37-2011 median hourly", values: ["17.71"], series: "OEUN000000000000037201108" },
  { label: "37-1011 employment", values: ["178760", "178,760"], series: "OEUN000000000000037101101" },
  { label: "37-1011 mean hourly", values: ["25.64"], series: "OEUN000000000000037101103" },
  { label: "37-1011 mean annual", values: ["53320", "53,320"], series: "OEUN000000000000037101104" },
  { label: "37-1011 median hourly", values: ["23.61"], series: "OEUN000000000000037101108" },
];

for (const f of figures) {
  const onPage = f.values.some((v) => page.includes(v));
  const inResearch = f.values.some((v) => research.includes(v));
  check(`${f.label} is on the page`, onPage);
  check(`${f.label} matches the research file`, onPage && inResearch);
  if (f.series) {
    check(`${f.label} series id on the page`, page.includes(f.series));
    check(`${f.label} series id in the research file`, research.includes(f.series));
    const inCsv = !f.series.startsWith("OEUN000000000000037201") && !f.series.startsWith("OEUN0000000000000371011");
    if (inCsv) check(`${f.label} in official CSV`, csv.includes(f.series) && f.values.some((v) => csv.includes(v.replace(/,/g, ""))));
  }
}

// Every series ID on the page must appear in the research file, and its compact value must too.
const seriesOnPage = [...page.matchAll(/OEUN0000000000000(\d{6})(\d{2})/g)].map((m) => m[0]);
check("page cites at least the eight primary series", new Set(seriesOnPage).size >= 8);
for (const sid of new Set(seriesOnPage)) {
  check(`research file contains ${sid}`, research.includes(sid));
  const rawPath = path.join(root, "research/bls-oews-raw", sid + ".json");
  const altRaw = path.join(root, "../research/bls-oews-raw", sid + ".json");
  const rawFile = fs.existsSync(rawPath) ? rawPath : (fs.existsSync(altRaw) ? altRaw : null);
  check(`raw API JSON kept for ${sid}`, !!rawFile);
  if (rawFile) {
    const raw = JSON.parse(fs.readFileSync(rawFile, "utf8"));
    const val = raw.Results.series[0].data[0].value;
    const year = raw.Results.series[0].data[0].year;
    check(`${sid} page includes API value ${val}`, page.includes(val) || page.includes(Number(val).toLocaleString("en-US")));
    check(`${sid} is May 2025 vintage (year 2025, A01)`, year === "2025" && raw.Results.series[0].data[0].period === "A01");
  }
}

check("title and h1", page.includes("<title>BLS OEWS Wages and Lawn-Care Pricing: Hourly, Flat, and Per Area | Quoteloom</title>") && page.includes("<h1>BLS OEWS wages and lawn-care pricing: hourly, flat, and per area</h1>"));
check("cites May 2025 and 15 May 2026 release", /May 2025/.test(page) && /15 May 2026|May 15, 2026/.test(page) && page.includes("USDL-26-0725"));
check("links official BLS news release, table 1, technical note, program, API", page.includes("https://www.bls.gov/news.release/ocwage.nr0.htm") && page.includes("https://www.bls.gov/news.release/ocwage.t01.htm") && page.includes("https://www.bls.gov/news.release/ocwage.tn.htm") && page.includes("https://www.bls.gov/oes/") && page.includes("https://api.bls.gov/publicAPI/v1/timeseries/data/OEUN000000000000037301103"));
check("states a mean wage is not a recommended customer price", /not a recommended customer price|not a customer rate/.test(page));
check("states OEWS excludes supplementary benefits and self-employed", /employer cost for supplementary benefits/.test(page) && /self-employed/.test(page) && /private households/.test(page));
check("no city doorway URLs", !/\/guides\/[^"']+-(tx|ca|ny|fl|il)\//.test(page) && !/best lawn care price in/i.test(page));
check("does not copy Angi or HomeAdvisor rate tables", !/Angi/i.test(page) && !/HomeAdvisor/i.test(page) && !/\$0\.01 to \$0\.06/.test(page));
check("links lawn calculator and lawn pricing guide", page.includes("/lawn-care-price-calculator/") && page.includes("/guides/how-to-price-lawn-care-jobs/"));
check("example wage is labeled and is not the OEWS mean", /\$20 wage is the labeled example/.test(page) && /not the OEWS mean of \$20\.33/.test(page));
check("CSV and research links", page.includes("/assets/data/bls-oews-373011-may2025.csv") && page.includes("/research/bls-oews-373011.md"));

const lds = [...page.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
const article = lds.find((d) => d["@type"] === "Article");
const crumbs = lds.find((d) => d["@type"] === "BreadcrumbList");
const dataset = lds.find((d) => d["@type"] === "Dataset");
const faq = lds.find((d) => d["@type"] === "FAQPage");
check("Article JSON-LD", article && article.datePublished === "2026-12-02" && article.mainEntityOfPage["@id"].endsWith("/guides/lawn-care-bls-wages-and-pricing/"));
check("Breadcrumb JSON-LD", crumbs && crumbs.itemListElement.length === 3 && crumbs.itemListElement[2].item.endsWith("/guides/lawn-care-bls-wages-and-pricing/"));
check("Dataset JSON-LD points at the CSV and credits BLS", dataset && dataset.distribution[0].contentUrl.endsWith("/assets/data/bls-oews-373011-may2025.csv") && /Bureau of Labor Statistics/.test(dataset.creator.name));
check("short FAQPage and visible FAQ", faq && faq.mainEntity.length === 3 && /Is a BLS mean wage a recommended lawn-care price\?/.test(page) && /Why lawn care instead of house cleaning\?/.test(page));

const hours = L.hoursFromArea({ sqft: 10890, sqftPerHour: 20000, setupHours: 0.17 });
check("example hours 0.71", hours === 0.71);
const floor = L.laborFloor({ wage: 20, burdenPct: 30, hours, crew: 2, flatPrice: 65 });
check("example loaded $26.00 and labor $36.92", floor.ok && floor.loadedHourly === 26 && floor.laborCost === 36.92 && floor.coversFlat === true);
check("page states the $36.92 example", page.includes("$36.92"));
check("floor formula does not take a BLS wage argument", L.laborFloor({ wage: 18.82, burdenPct: 0, hours: 1, crew: 1 }).laborCost === 18.82);

for (const [hub, needle] of [
  ["guides/index.html", '<a href="/guides/lawn-care-bls-wages-and-pricing/">BLS OEWS wages and lawn-care pricing</a>'],
  ["home-services/index.html", '<a href="/guides/lawn-care-bls-wages-and-pricing/">BLS OEWS wages and lawn-care pricing</a>'],
  ["index.html", "<h3>BLS OEWS wages and lawn-care pricing</h3>"],
]) check(`card on ${hub}`, read(hub).includes(needle));

const il = [...read("home-services/index.html").matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "CollectionPage").mainEntity.itemListElement;
check("home-services ItemList includes guide and positions are sequential", il.some((i) => i.url.endsWith("/guides/lawn-care-bls-wages-and-pricing/")) && il.every((i, k) => i.position === k + 1));
check("lawn-care guide links here", read("guides/how-to-price-lawn-care-jobs/index.html").includes("/guides/lawn-care-bls-wages-and-pricing/"));
check("lawn-care calculator links here", read("lawn-care-price-calculator/index.html").includes("/guides/lawn-care-bls-wages-and-pricing/"));
check("sitemap entry", read("sitemap.xml").includes("<loc>https://quoteloom.github.io/guides/lawn-care-bls-wages-and-pricing/</loc>"));

console.log(`${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
