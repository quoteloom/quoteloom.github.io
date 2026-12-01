/* Assert Product JSON-LD: absolute existing image, Offer shippingDetails,
   return policy only where a live Gumroad policy was found, and no reviews. */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const PREFIX = "https://quoteloom.github.io/";
const POLICY_URLS = new Set([
  "https://quoteloom.gumroad.com/l/pressure-washing-calculator",
  "https://quoteloom.gumroad.com/l/mobile-detailing-calculator",
  "https://quoteloom.gumroad.com/l/window-gutter-cleaning-calculator",
  "https://quoteloom.gumroad.com/l/house-cleaning-calculator",
  "https://quoteloom.gumroad.com/l/lawn-care-calculator",
  "https://quoteloom.gumroad.com/l/calculadora-limpieza-casas-mxn",
]);
const SKIP = new Set(["google8ec85f707f9dffab.html"]);

let n = 0, fail = 0;
function check(name, ok, detail) {
  n++;
  if (!ok) { fail++; console.log("FAIL", name, detail || ""); }
}

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".git") continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else if (ent.name.endsWith(".html") && !SKIP.has(ent.name)) acc.push(p);
  }
  return acc;
}

function productsIn(obj, acc = []) {
  if (Array.isArray(obj)) { obj.forEach((x) => productsIn(x, acc)); return acc; }
  if (!obj || typeof obj !== "object") return acc;
  const typ = obj["@type"];
  const types = Array.isArray(typ) ? typ : [typ];
  if (types.includes("Product")) acc.push(obj);
  if (obj["@graph"]) productsIn(obj["@graph"], acc);
  return acc;
}

function siteFile(url) {
  if (typeof url !== "string" || !url.startsWith(PREFIX)) return null;
  let rel = url.slice(PREFIX.length);
  if (rel.endsWith("/")) rel += "index.html";
  return path.join(root, rel);
}

function offersOf(prod) {
  const o = prod.offers;
  if (!o) return [];
  return Array.isArray(o) ? o : [o];
}

const pages = walk(root);
let productCount = 0, offerCount = 0, policyCount = 0;
for (const file of pages) {
  const html = fs.readFileSync(file, "utf8");
  const rel = path.relative(root, file);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  for (let i = 0; i < blocks.length; i++) {
    let data;
    try { data = JSON.parse(blocks[i][1]); }
    catch (e) { check(`${rel} block ${i + 1} json`, false, e.message); continue; }
    const prods = productsIn(data);
    for (const prod of prods) {
      productCount++;
      const label = `${rel} ${prod.name || "(unnamed)"}`;
      check(`${label} has no review`, prod.review == null);
      check(`${label} has no aggregateRating`, prod.aggregateRating == null);
      const img = prod.image;
      const imgs = img == null ? [] : Array.isArray(img) ? img : [img];
      check(`${label} has image`, imgs.length > 0, JSON.stringify(img));
      for (const u of imgs) {
        check(`${label} image is absolute site URL`, typeof u === "string" && /^https:\/\/quoteloom\.github\.io\//.test(u), u);
        const fp = siteFile(u);
        check(`${label} image file exists`, fp && fs.existsSync(fp) && fs.statSync(fp).isFile(), u);
      }
      const offers = offersOf(prod);
      check(`${label} has an Offer`, offers.length > 0);
      for (const offer of offers) {
        offerCount++;
        const ol = `${label} offer`;
        check(`${ol} has no review`, offer.review == null && offer.aggregateRating == null);
        const ship = offer.shippingDetails;
        check(`${ol} has shippingDetails`, ship && ship["@type"] === "OfferShippingDetails");
        if (!ship) continue;
        const rate = ship.shippingRate || {};
        check(`${ol} shippingRate is 0 in offer currency`,
          Number(rate.value) === 0 && rate.currency === offer.priceCurrency,
          JSON.stringify(rate) + " vs " + offer.priceCurrency);
        const dest = Array.isArray(ship.shippingDestination) ? ship.shippingDestination[0] : ship.shippingDestination;
        check(`${ol} shippingDestination has addressCountry`, dest && typeof dest.addressCountry === "string" && dest.addressCountry.length === 2, JSON.stringify(dest));
        const dt = ship.deliveryTime || {};
        const ht = dt.handlingTime || {}, tt = dt.transitTime || {};
        check(`${ol} deliveryTime is 0 days`,
          Number(ht.minValue) === 0 && Number(ht.maxValue) === 0 && (ht.unitCode === "DAY" || ht.unitCode === "d") &&
          Number(tt.minValue) === 0 && Number(tt.maxValue) === 0 && (tt.unitCode === "DAY" || tt.unitCode === "d"),
          JSON.stringify(dt));
        const url = (offer.url || "").trim();
        const pol = offer.hasMerchantReturnPolicy;
        if (POLICY_URLS.has(url)) {
          policyCount++;
          check(`${ol} has return policy`, pol && pol["@type"] === "MerchantReturnPolicy");
          if (pol) {
            check(`${ol} merchantReturnDays is 30`, pol.merchantReturnDays === 30, pol.merchantReturnDays);
            check(`${ol} finite return window`, pol.returnPolicyCategory === "https://schema.org/MerchantReturnFiniteReturnWindow");
            check(`${ol} full refund and free return`, pol.refundType === "https://schema.org/FullRefund" && pol.returnFees === "https://schema.org/FreeReturn");
            check(`${ol} applicableCountry present`, typeof pol.applicableCountry === "string" && pol.applicableCountry.length === 2, pol.applicableCountry);
            check(`${ol} has returnMethod`, pol.returnMethod === "https://schema.org/KeepProduct", pol.returnMethod);
          }
        } else {
          check(`${ol} does not invent a return policy`, pol == null, JSON.stringify(pol));
        }
      }
    }
  }
}


// Every MerchantReturnPolicy in site HTML must declare a returnMethod (GSC merchant listings).
const { execFileSync } = require("child_process");
function walkHtml(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".git") continue;
    const fp = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(fp, acc);
    else if (ent.name.endsWith(".html")) acc.push(fp);
  }
  return acc;
}
let policiesSeen = 0;
for (const file of walkHtml(root)) {
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes("hasMerchantReturnPolicy") && !html.includes("MerchantReturnPolicy")) continue;
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  const rel = path.relative(root, file);
  for (let i = 0; i < blocks.length; i++) {
    let data;
    try { data = JSON.parse(blocks[i][1]); }
    catch (e) { check(`${rel} JSON-LD ${i} parses`, false, e.message); continue; }
    check(`${rel} JSON-LD ${i} parses`, true);
    const stack = [data];
    while (stack.length) {
      const o = stack.pop();
      if (!o || typeof o !== "object") continue;
      if (Array.isArray(o)) { stack.push(...o); continue; }
      if (o["@type"] === "MerchantReturnPolicy" || o.returnPolicyCategory) {
        policiesSeen++;
        const method = o.returnMethod;
        check(`${rel} policy has returnMethod`, typeof method === "string" && method.length > 0, method);
        check(`${rel} returnMethod is KeepProduct`, method === "https://schema.org/KeepProduct", method);
      }
      for (const v of Object.values(o)) {
        if (v && typeof v === "object") stack.push(v);
      }
    }
  }
}
check("found MerchantReturnPolicy blocks", policiesSeen >= 14, policiesSeen);

check("found Product JSON-LD", productCount >= 30, productCount);
check("found Offers with shipping", offerCount >= 30, offerCount);
check("return policy on the 5 live Gumroad policies (each page that offers them)", policyCount >= 5, policyCount);

console.log(`${n - fail}/${n} PASS (${productCount} products, ${offerCount} offers, ${policyCount} return policies)`);
process.exit(fail ? 1 : 0);
