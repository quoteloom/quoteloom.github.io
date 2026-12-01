const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

const pages = {
  "house-cleaning-price-calculator": {
    ids: ["service","method","freq","sqft","beds","baths","oven","fridge","windows","laundry","miles","discountPct","wage","crew","driveMin","cpm","targetPct","o-quoted","o-onsite","o-labor","o-supplies","o-travel","o-cost","o-profit","o-margin","o-min","o-status"],
    values: ['value="Standard clean"', 'value="Deep clean"', 'value="Move-in / move-out"', 'value="Sq ft"', 'value="Rooms"', 'value="Hourly"', 'value="One-time"', 'value="Weekly"', 'value="Biweekly"', 'value="Monthly"'],
    buy: ['data-buy="house-cleaning"', 'data-buy="home-services-bundle"']
  },
  "pressure-washing-price-calculator": {
    ids: ["house","driveway","deck","roof","gutters","discountPct","miles","cpm","setupHours","laborRate","crew","targetPct","o-quoted","o-hours","o-labor","o-chem","o-travel","o-cost","o-profit","o-margin","o-min","o-status"],
    values: [],
    buy: ['data-buy="pressure-washing"', 'data-buy="home-services-bundle"'],
    phrases: ["lavado a presión", "hidrolavado por m²"]
  },
  "airbnb-profit-calculator": {
    ids: ["rate","occ","stay","cleanFee","platform","lodgingTax","cleanCost","supplies","mgmt","housing","util","other","annualFixed","invested","o-nights","o-gross","o-net","o-var","o-fixed","o-cf","o-cfm","o-coc","o-beo"],
    values: [],
    buy: ['data-buy="airbnb-profit"', 'data-buy="property-investor-bundle"', 'data-buy="rental-host-os"']
  },
  "rental-turnover-checklist": {
    ids: ["checklist"],
    values: [],
    buy: ['data-buy="rental-host-os"'],
    phrases: ["limpieza de salida", "/assets/rental-turnover-checklist-es.pdf"]
  }
};

const hreflangCodes = ["en", "es-MX", "es", "x-default"];
let n = 0, fail = 0;
function check(name, ok, detail) {
  n++;
  if (!ok) { fail++; console.log("FAIL", name, detail || ""); }
  else console.log("PASS", name);
}

for (const [slug, spec] of Object.entries(pages)) {
  const esPath = path.join(root, "es", slug, "index.html");
  const enPath = path.join(root, slug, "index.html");
  const es = fs.readFileSync(esPath, "utf8");
  const en = fs.readFileSync(enPath, "utf8");
  check(`${slug} es file`, fs.existsSync(esPath));
  check(`${slug} lang es-MX`, /<html lang="es-MX"[^>]*>/.test(es));
  check(`${slug} no aseo`, !/(^|[^a-záéíóúñü])aseo([^a-záéíóúñü]|$)/i.test(es));
  check(`${slug} no es-419`, !es.includes("es-419") && !en.includes("es-419"));
  for (const id of spec.ids) {
    check(`${slug} es #${id}`, new RegExp(`\\sid="${id}"`).test(es));
    if (id !== "checklist") check(`${slug} en #${id}`, new RegExp(`\\sid="${id}"`).test(en));
  }
  for (const v of spec.values) check(`${slug} ${v}`, es.includes(v));
  for (const b of spec.buy) {
    check(`${slug} ${b}`, es.includes(b) && es.includes("<a class=\"cta\""));
  }
  for (const ph of (spec.phrases || [])) check(`${slug} phrase ${ph}`, es.includes(ph));
  for (const code of hreflangCodes) {
    const esUrl = `https://quoteloom.github.io/es/${slug}/`;
    const enUrl = `https://quoteloom.github.io/${slug}/`;
    const target = (code === "en" || code === "x-default") ? enUrl : esUrl;
    const tag = `hreflang="${code}" href="${target}"`;
    check(`${slug} es hreflang ${code}`, es.includes(tag));
    check(`${slug} en hreflang ${code}`, en.includes(tag));
  }
  check(`${slug} es switcher`, es.includes("class=\"lang-switch\"") && es.includes(">English</a>") && es.includes('aria-current="page">Español</a>'));
  check(`${slug} en switcher`, en.includes("class=\"lang-switch\"") && en.includes('aria-current="page">English</a>') && en.includes(">Español</a>"));
}

const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
for (const slug of Object.keys(pages)) {
  check(`sitemap es ${slug}`, sitemap.includes(`https://quoteloom.github.io/es/${slug}/`));
  check(`sitemap xhtml es-MX ${slug}`, sitemap.includes(`hreflang="es-MX" href="https://quoteloom.github.io/es/${slug}/"`));
}
check("sitemap no es-419", !sitemap.includes("es-419"));

const pdf = path.join(root, "assets", "rental-turnover-checklist-es.pdf");
check("es checklist pdf exists", fs.existsSync(pdf) && fs.statSync(pdf).size > 1000);

function withDoc(lang, currency, fn) {
  const prev = global.document;
  global.document = {
    documentElement: {
      getAttribute(k) {
        if (k === "lang") return lang;
        if (k === "data-currency") return currency;
        return "";
      }
    }
  };
  try { return fn(); } finally {
    if (prev === undefined) delete global.document;
    else global.document = prev;
  }
}

for (const mod of ["house-cleaning.js", "pressure-washing.js", "airbnb.js"]) {
  const api = require(path.join(root, "assets", mod));
  check(`${mod} exports formatters`, typeof api.isEs === "function" && typeof api.fmtNum === "function" && typeof api.money === "function");
  check(`${mod} en money no sep`, withDoc("en", null, () => api.money(1234.5) === "$1234.50"), withDoc("en", null, () => api.money(1234.5)));
  check(`${mod} es money sep`, withDoc("es-MX", null, () => api.money(1234.5) === "US$1,234.50"), withDoc("es-MX", null, () => api.money(1234.5)));
  check(`${mod} es negative`, withDoc("es-MX", null, () => api.money(-10) === "-US$10.00"));
  check(`${mod} es currency attr`, withDoc("es-MX", "MXN$", () => api.money(12) === "MXN$12.00"));
  check(`${mod} en fmtNum`, withDoc("en", null, () => api.fmtNum(12.5, 1) === "12.5"));
  check(`${mod} isEs en`, withDoc("en", null, () => api.isEs() === false));
  check(`${mod} isEs es`, withDoc("es-MX", null, () => api.isEs() === true));
}


const esIndex = fs.readFileSync(path.join(root, "es", "index.html"), "utf8");
const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
check("es index lang", /<html lang="es-MX">/.test(esIndex));
check("es index no aseo", !/(^|[^a-záéíóúñü])aseo([^a-záéíóúñü]|$)/i.test(esIndex));
check("es index no es-419", !esIndex.includes("es-419") && !home.includes("es-419"));
check("es index lists four pages", ["/es/house-cleaning-price-calculator/", "/es/airbnb-profit-calculator/", "/es/rental-turnover-checklist/", "/es/pressure-washing-price-calculator/"].every((u) => esIndex.includes(`href="${u}"`)));
check("es index switcher", esIndex.includes("class=\"lang-switch\"") && esIndex.includes(">English</a>") && esIndex.includes('aria-current="page">Español</a>'));
check("home switcher", home.includes("class=\"lang-switch\"") && home.includes('aria-current="page">English</a>') && home.includes('href="/es/"') && home.includes(">Español</a>"));
check("home domain_verify", home.includes('name="p:domain_verify"'));
check("home catalog title", home.includes("<title>Quoteloom: Free Pricing Calculators and Quote Templates for Service Businesses, Rental Hosts and Truckers</title>"));
check("home catalog h1", /<h1>Quoteloom: free pricing calculators and quote templates for service businesses, rental hosts and truckers<\/h1>/.test(home));
check("home h1 is not the pressure washing kit", !/<h1>Pressure Washing Business Starter Kit<\/h1>/.test(home));
check("home WebSite JSON-LD", home.includes('"@type":"WebSite"'));
check("home ItemList JSON-LD", home.includes('"@type":"ItemList"'));
const indexTags = [
  'hreflang="en" href="https://quoteloom.github.io/"',
  'hreflang="es-MX" href="https://quoteloom.github.io/es/"',
  'hreflang="es" href="https://quoteloom.github.io/es/"',
  'hreflang="x-default" href="https://quoteloom.github.io/"'
];
for (const tag of indexTags) {
  check(`es index ${tag}`, esIndex.includes(tag));
  check(`home ${tag}`, home.includes(tag));
}
check("sitemap /es/", sitemap.includes("https://quoteloom.github.io/es/</loc>") || sitemap.includes("https://quoteloom.github.io/es/\"") || sitemap.includes("<loc>https://quoteloom.github.io/es/</loc>"));
check("sitemap xhtml /es/", sitemap.includes('hreflang="es-MX" href="https://quoteloom.github.io/es/"'));
check("home footer Español", /<footer>[\s\S]*href="\/es\/"[\s\S]*<\/footer>/.test(home));


function pageTitle(html) {
  const m = html.match(/<title>(.*?)<\/title>/);
  return m ? m[1] : "";
}
function pageH1(html) {
  const m = html.match(/<h1>(.*?)<\/h1>/);
  return m ? m[1] : "";
}
function ogTitle(html) {
  const m = html.match(/property="og:title" content="([^"]*)"/);
  return m ? m[1] : "";
}

const houseEs = fs.readFileSync(path.join(root, "es", "house-cleaning-price-calculator", "index.html"), "utf8");
const pwEs = fs.readFileSync(path.join(root, "es", "pressure-washing-price-calculator", "index.html"), "utf8");
const airbnbEs = fs.readFileSync(path.join(root, "es", "airbnb-profit-calculator", "index.html"), "utf8");
const turnoverEs = fs.readFileSync(path.join(root, "es", "rental-turnover-checklist", "index.html"), "utf8");

check("house cleaning es title terms", /cotizador/i.test(pageTitle(houseEs)) && /cuánto cobrar/i.test(pageTitle(houseEs)));
check("house cleaning es h1 terms", /cotizador/i.test(pageH1(houseEs)) && /cuánto cobrar/i.test(pageH1(houseEs)));
check("house cleaning es title", pageTitle(houseEs) === "¿Cuánto cobrar por limpieza de casas? Cotizador gratis | Quoteloom");
check("house cleaning es h1", pageH1(houseEs) === "¿Cuánto cobrar por limpieza de casas? Cotizador gratis");
check("house cleaning es og:title matches title", ogTitle(houseEs) === pageTitle(houseEs).replace(" | Quoteloom", ""));
check("house cleaning es title length", pageTitle(houseEs).length <= 70);

check("pressure washing es title terms", /cotizador/i.test(pageTitle(pwEs)) && /cuánto cobrar/i.test(pageTitle(pwEs)));
check("pressure washing es h1 terms", /cotizador/i.test(pageH1(pwEs)) && /cuánto cobrar/i.test(pageH1(pwEs)));
check("pressure washing es title", pageTitle(pwEs) === "¿Cuánto cobrar por lavado a presión? Cotizador gratis | Quoteloom");
check("pressure washing es h1", pageH1(pwEs) === "¿Cuánto cobrar por lavado a presión o hidrolavado? Cotizador gratis");
check("pressure washing es og:title matches title", ogTitle(pwEs) === pageTitle(pwEs).replace(" | Quoteloom", ""));
check("pressure washing es title length", pageTitle(pwEs).length <= 70);
check("pressure washing es h1 keeps hidrolavado", /hidrolavado/i.test(pageH1(pwEs)));

// These pages are not service-job quote tools, so 'cotizador' / 'cuánto cobrar' stay out of title and H1.
check("airbnb es title", pageTitle(airbnbEs) === "Calculadora Airbnb gratis: ingresos, ganancia y rentabilidad | Quoteloom");
check("airbnb es h1", pageH1(airbnbEs) === "Calculadora Airbnb: ingresos, ganancia y rentabilidad de rentas de corta estancia (gratis)");
check("airbnb es og:title matches title", ogTitle(airbnbEs) === pageTitle(airbnbEs).replace(" | Quoteloom", ""));
check("airbnb es title not cotizador", !/cotizador/i.test(pageTitle(airbnbEs)) && !/cuánto cobrar/i.test(pageTitle(airbnbEs)));
check("airbnb es not-affiliated line", airbnbEs.includes("Quoteloom no está afiliado, respaldado ni patrocinado por Airbnb."));
check("airbnb es Mexico host fee default 16", /id="platform"[^>]*value="16"/.test(airbnbEs));
check("airbnb es cites official fee article", airbnbEs.includes("https://www.airbnb.mx/help/article/1857") && airbnbEs.includes("16%") && airbnbEs.includes("4%"));
check("turnover es title", pageTitle(turnoverEs) === "Checklist de limpieza para Airbnb en español (PDF imprimible gratis) | Quoteloom");
check("turnover es h1", pageH1(turnoverEs) === "Checklist de limpieza de salida para Airbnb y rentas vacacionales");
check("turnover es og:title matches title", ogTitle(turnoverEs) === pageTitle(turnoverEs).replace(" | Quoteloom", ""));
check("turnover es title not cotizador", !/cotizador/i.test(pageTitle(turnoverEs)) && !/cuánto cobrar/i.test(pageTitle(turnoverEs)));
check("turnover es not-affiliated line", turnoverEs.includes("Quoteloom no está afiliado, respaldado ni patrocinado por Airbnb."));
check("es index lists Calculadora Airbnb gratis", esIndex.includes("Calculadora Airbnb gratis"));
check("es index lists Checklist de limpieza para Airbnb", esIndex.includes("Checklist de limpieza para Airbnb en español"));
check("es index title unchanged", pageTitle(esIndex) === "Herramientas en español | Quoteloom");
check("es index h1 unchanged", pageH1(esIndex) === "Herramientas en español");
check("es index title not cotizador", !/cotizador/i.test(pageTitle(esIndex)) && !/cuánto cobrar/i.test(pageTitle(esIndex)));

const houseEn = fs.readFileSync(path.join(root, "house-cleaning-price-calculator", "index.html"), "utf8");
const { execFileSync } = require("child_process");
const houseEnDiff = execFileSync("git", ["-C", root, "diff", "--", "house-cleaning-price-calculator/index.html"], { encoding: "utf8" });
check("house en HTML unchanged", houseEnDiff === "", houseEnDiff.slice(0, 200));

check("house es data-currency MXN$", /<html lang="es-MX"[^>]*data-currency="MXN\$"/.test(houseEs));
check("house es m2 label", houseEs.includes("Tamaño de la casa (m²)") && houseEs.includes(">Por m²<"));
check("house es km label", houseEs.includes("Kilómetros de ida y vuelta (km)") && houseEs.includes("Costo por km (MXN$)"));
check("house es MXN wage label", houseEs.includes("Costo laboral por hora-persona (MXN$)"));
check("house es no ft² or miles labels", !houseEs.includes("(ft²)") && !houseEs.includes("Millas de") && !houseEs.includes("Costo por milla"));
check("house es IVA toggle present", /id="iva"/.test(houseEs) && houseEs.includes("Aplicar IVA 16%") && /id="o-iva"/.test(houseEs) && /id="o-total"/.test(houseEs));
check("house es IVA default off", /<input type="checkbox" id="iva">/.test(houseEs) && !/<input type="checkbox" id="iva"[^>]*checked/.test(houseEs));
check("house es IVA not tax advice", /IVA de 16%[\s\S]{0,200}no asesoría fiscal/.test(houseEs));
check("house es example defaults from MXN workbook", /id="sqft"[^>]*value="90"/.test(houseEs) && /id="miles"[^>]*value="20"/.test(houseEs) && /id="wage"[^>]*value="80"/.test(houseEs) && /id="cpm"[^>]*value="6"/.test(houseEs) && /id="fridge"[^>]*value="1"/.test(houseEs));
check("house es data-scale hooks", /id="sqft"[^>]*data-scale="1"/.test(houseEs) && /id="miles"[^>]*data-scale="1"/.test(houseEs) && /id="cpm"[^>]*data-scale="1"/.test(houseEs));
check("house es hc-catalog present", houseEs.includes('id="hc-catalog"') && houseEs.includes('"ppsf":25') && houseEs.includes('"base":800'));

const faqLdMatch = houseEs.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"FAQPage".*?})<\/script>/);
check("house es FAQ JSON-LD present", !!faqLdMatch);
const faqLd = faqLdMatch ? faqLdMatch[1] : "";
check("house es FAQ JSON-LD no en inglés", !/en inglés/i.test(faqLd) && !/en ingles/i.test(faqLd), faqLd.slice(0, 120));
check("house es FAQ JSON-LD names MXN product", faqLd.includes("https://quoteloom.gumroad.com/l/calculadora-limpieza-casas-mxn") && /producto aparte/i.test(faqLd));
check("house es visible FAQ links MXN product", /Preguntas frecuentes[\s\S]*href="https:\/\/quoteloom.gumroad.com\/l\/calculadora-limpieza-casas-mxn"/.test(houseEs));
check("house es CTA still MXN product", /<a class="cta" href="https:\/\/quoteloom.gumroad.com\/l\/calculadora-limpieza-casas-mxn" data-buy="house-cleaning"/.test(houseEs));

check("house en still USD ft2 miles", houseEn.includes("Home size (sq ft)") && houseEn.includes("Round-trip miles") && houseEn.includes("Cost per mile ($)") && /value="1800"/.test(houseEn));
check("house en no MXN or IVA toggle", !/data-currency="MXN/.test(houseEn) && !/id="iva"/.test(houseEn) && !houseEn.includes("id=\"hc-catalog\"") && !houseEn.includes("(m²)"));

const hc = require(path.join(root, "assets", "house-cleaning.js"));
check("IVA 1000 on is 160", hc.ivaAmount(1000, true) === 160);
check("IVA 1000 + 160 is 1160", 1000 + hc.ivaAmount(1000, true) === 1160);
check("IVA 1000 off is 0", hc.ivaAmount(1000, false) === 0);

const mxnCatalog = JSON.parse(houseEs.match(/<script type="application\/json" id="hc-catalog">(\{.*?})<\/script>/)[1]);
const mxnQuote = hc.houseClean({
  service: "Standard clean", method: "Rooms", freq: "Biweekly",
  sqft: 90, beds: 3, baths: 2, addons: [0, 1, 0, 0],
  miles: 20, discountPct: 0, wage: 80, crew: 2, driveMin: 20, cpm: 6, targetPct: 30,
  catalog: mxnCatalog
});
check("MXN workbook example quoted 1735", mxnQuote.quoted === 1735, mxnQuote.quoted);
check("MXN example with IVA 2012.60", mxnQuote.quoted + hc.ivaAmount(mxnQuote.quoted, true) === 2012.6);

const enDefault = hc.houseClean({
  service: "Standard clean", method: "Rooms", freq: "Biweekly",
  sqft: 1800, beds: 3, baths: 2, addons: [0, 1, 0, 0],
  miles: 14, discountPct: 0, wage: 18, crew: 2, driveMin: 20, cpm: 0.65, targetPct: 30
});
check("EN default quoted unchanged without catalog", enDefault.quoted === 174.5, enDefault.quoted);

console.log(`\n${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
