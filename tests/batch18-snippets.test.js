const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

let n = 0, fail = 0;
function check(name, cond) {
  n += 1;
  if (!cond) {
    fail += 1;
    console.log("FAIL", name);
  }
}

const pw = read("pressure-washing-price-calculator/index.html");
check("PW title unchanged", pw.includes("<title>Free Pressure Washing (Power Washing) Pricing and Cost Estimate Calculator | Quoteloom</title>"));
check("PW H1 unchanged", pw.includes("<h1>Free pressure washing and power washing pricing and cost estimate calculator</h1>"));
const pwMeta = "Free pressure washing (power washing) estimate and cost calculator. Enter surface sizes and your rates for a quote. No signup.";
check("PW meta is the shortened 126-character snippet", pw.includes(`<meta name="description" content="${pwMeta}">`) && pwMeta.length === 126);
check("PW og:description matches meta", pw.includes(`<meta property="og:description" content="${pwMeta}">`));
check("PW related guides include 2027 pricing guide", /Related guides:[\s\S]*href="\/guides\/how-much-to-charge-for-pressure-washing\/"/.test(pw));
check("PW contractor-rates FAQ visible", /<h3>What are typical pressure washing contractor rates\?<\/h3>/.test(pw) && /does not publish typical contractor rates or a market-rate table/.test(pw) && pw.includes('href="/guides/how-much-to-charge-for-pressure-washing/"'));
check("PW contractor-rates FAQ invents no rates", !/<h3>What are typical pressure washing contractor rates\?<\/h3>[\s\S]*?<p>[^<]*\$\d/.test(pw));
const pwFaq = [...pw.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "FAQPage");
check("PW contractor-rates FAQ in FAQPage", pwFaq && pwFaq.mainEntity.some((q) => q.name === "What are typical pressure washing contractor rates?" && /does not publish typical contractor rates or a market-rate table/.test(q.acceptedAnswer.text) && !/\$\d/.test(q.acceptedAnswer.text)));

const rh = read("rental-host-os/index.html");
check("RH title unchanged", rh.includes("<title>Airbnb and Short-Term Rental Host OS (Notion template) | Quoteloom</title>"));
check("RH H1 unchanged", rh.includes("<h1>Airbnb and short-term rental Host OS for Notion</h1>"));
const rhMeta = "Notion template for Airbnb and short-term rental hosts: properties, bookings, turnovers, expenses and monthly owner statements. Not advice.";
check("RH meta is the shortened 139-character snippet", rh.includes(`<meta name="description" content="${rhMeta}">`) && rhMeta.length === 139);
check("RH og:description matches meta", rh.includes(`<meta property="og:description" content="${rhMeta}">`));
check("RH intro leads with Airbnb and short-term rental hosts", /<h1>[^]*?<p>Airbnb and short-term rental hosts/.test(rh));
check("RH Product description mirrors the short meta", rh.includes(`"description": "${rhMeta}"`) || rh.includes(`"description":"${rhMeta}"`));

const qm = read("quote-maker/index.html");
check("Quote Maker title unchanged", qm.includes("<title>Free Quote Maker: PDF Quotes from Your Job Estimate | Quoteloom</title>"));

console.log(`${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
