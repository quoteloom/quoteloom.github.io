/* Quoteloom free mulch installation price calculator.
   Constants in RATES are published ranges (HomeGuide, Angi); midpoints, the single per-bag band,
   the flat weeding visit and the other items in the page's assumptions list are our modeling choice.
   Coverage math: cubic yards = sq ft x inches / 324 (324 = 27 x 12; Colorado State and Iowa State Extension).
   Every rate is editable in the UI. */
(function () {
  /* low / typ / high. typ is the arithmetic midpoint of the published low and high.
     HG = HomeGuide mulch-prices (page dated Apr 30, 2025); HG-YC = HomeGuide yard-cleanup-cost (Feb 4, 2026);
     AN = Angi mulch delivery and install (updated Oct 6, 2026); LS = LawnStarter mulch-price (Oct 5, 2026). */
  var RATES = {
    organic: [25, 62.5, 100],     // HG organic mulch $25-$100 per cu yd (materials only)
    inorganic: [30, 105, 180],    // HG inorganic mulch $30-$180 per cu yd (materials only)
    specialty: [10, 20, 30],      // AN specialty mulch add-on $10-$30 per cu yd; applied to organic bulk only (our modeling choice)
    bag: [2, 5, 8],               // HG $2-$8 per bag; LS $3.25-$6.50 falls inside; one band for 1, 2 and 3 cu ft bags (our modeling choice)
    delivery: [50, 100, 150],     // HG delivery fee $50-$150, flat per bulk order; LS $70-$140 falls inside
    labor: [20, 35, 50],          // union of HG $25-$50 and AN $20-$50 per cu yd
    removal: [20, 35, 50],        // AN old mulch removal $20-$50 per cu yd of OLD mulch
    edging: [1, 3, 5],            // AN edging $1-$5 per linear ft
    barrier: [0.4, 0.6, 0.8],     // AN weed barrier fabric $0.40-$0.80 per sq ft
    weeding: [50, 87.5, 125]      // HG-YC weed control $50-$125 per treatment, used as a flat visit (our modeling choice)
  };
  var TIERS = ["low", "typ", "high"];
  var SQFT_YD_PER_INCH = 324;     // 27 cu ft x 12 in
  var MAX_AREA = 50000;
  var HOURS_PER_YARD = 1;         // AN: about one hour per cubic yard, DIY pace

  function clampNum(x, lo, hi) {
    if (lo === undefined) lo = 0;
    if (hi === undefined) hi = Infinity;
    var n = Number(x);
    if (!isFinite(n)) return lo;
    if (n < lo) return lo;
    if (n > hi) return hi;
    return n;
  }
  function isEs() {
    if (typeof document === "undefined") return false;
    return (document.documentElement.getAttribute("lang") || "").toLowerCase().indexOf("es") === 0;
  }
  function fmtNum(x, d) {
    var n = Number(x).toFixed(d);
    if (isEs()) {
      var neg = n.charAt(0) === "-", p = (neg ? n.slice(1) : n).split(".");
      p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      n = (neg ? "-" : "") + p.join(".");
    }
    return n;
  }
  function money(x) {
    var cur = isEs() ? (document.documentElement.getAttribute("data-currency") || "US$") : "$";
    return (x < 0 ? "-" : "") + cur + fmtNum(Math.abs(x), 2);
  }
  function zeroTier() { return { low: 0, typ: 0, high: 0 }; }

  function mergeRates(v) {
    var r = {};
    Object.keys(RATES).forEach(function (k) { r[k] = RATES[k].slice(); });
    var src = (v && v.rates) || {};
    Object.keys(RATES).forEach(function (k) {
      var from = src[k];
      if (from && typeof from === "object") {
        r[k][0] = clampNum(from.low != null ? from.low : from[0], 0);
        r[k][1] = clampNum(from.typ != null ? from.typ : from[1], 0);
        r[k][2] = clampNum(from.high != null ? from.high : from[2], 0);
      }
    });
    return r;
  }

  function mulch(v) {
    v = v || {};
    var rates = mergeRates(v);
    var warnings = [];
    var mode = v.areaMode === "rect" ? "rect" : "sqft";
    var area, areaClamped = false;
    if (mode === "rect") {
      var len = clampNum(v.lengthFt == null ? 20 : v.lengthFt, 0, 1000);
      var wid = clampNum(v.widthFt == null ? 5 : v.widthFt, 0, 1000);
      var cnt = Math.floor(clampNum(v.bedCount == null ? 1 : v.bedCount, 1, 50));
      area = len * wid * cnt;
    } else {
      var rawArea = v.bedSqft == null ? 500 : Number(v.bedSqft);
      area = clampNum(rawArea, 0, Infinity);
    }
    if (area > MAX_AREA) { area = MAX_AREA; areaClamped = true; }
    var depth = clampNum(v.depth == null ? 3 : v.depth, 0, 6);
    var fail = function (msg) {
      return {
        dispatched: false, message: msg, warnings: [], area: 0, depth: depth, yards: 0, cubicFt: 0, bags: 0,
        yardsAt2: 0, yardsAt3: 0, yardsAt4: 0, hours: 0, perYard: 0, perSqft: 0,
        material: zeroTier(), delivery: zeroTier(), labor: zeroTier(), removal: zeroTier(), edging: zeroTier(),
        barrier: zeroTier(), weeding: zeroTier(), subtotal: zeroTier(), adjusted: zeroTier(),
        minApplied: { low: false, typ: false, high: false }, total: zeroTier(), local: 100, minCharge: 0
      };
    };
    if (area <= 0 || depth <= 0) return fail("Enter a bed area and a depth.");

    var mtype = v.mtype === "inorganic" ? "inorganic" : "organic";
    var supply = v.supply === "bagged" ? "bagged" : "bulk";
    var bagN = Number(v.bagCuFt);
    var bagCuFt = (bagN === 1 || bagN === 2 || bagN === 3) ? bagN : 2;
    var specialty = !!v.specialty;
    var waste = clampNum(v.waste == null ? 0 : v.waste, 0, 50);
    var delivery = v.delivery == null ? true : !!v.delivery;
    var labor = v.labor == null ? true : !!v.labor;
    var removeOld = !!v.removeOld;
    var oldDepth = clampNum(v.oldDepth == null ? 2 : v.oldDepth, 0, 6);
    var edging = !!v.edging;
    var edgingFt = clampNum(v.edgingFt == null ? 100 : v.edgingFt, 0, 5000);
    var barrier = !!v.barrier;
    var weeding = !!v.weeding;
    var local = clampNum(v.local == null ? 100 : v.local, 50, 200);
    var minCharge = clampNum(v.minCharge == null ? 0 : v.minCharge, 0, 5000);

    var yardsRaw = area * depth / SQFT_YD_PER_INCH;
    var yards = yardsRaw * (1 + waste / 100);
    var cubicFt = yards * 27;
    var bags = supply === "bagged" ? Math.ceil(Number((cubicFt / bagCuFt).toFixed(9))) : 0;
    var oldYards = area * oldDepth / SQFT_YD_PER_INCH;

    var material = {}, deliveryFee = {}, laborLine = {}, removal = {}, edgingLine = {}, barrierLine = {}, weedingLine = {},
      subtotal = {}, adjusted = {}, total = {}, minApplied = {};
    TIERS.forEach(function (t, i) {
      var mat, del;
      if (supply === "bulk") {
        var rate = rates[mtype][i] + ((specialty && mtype === "organic") ? rates.specialty[i] : 0);
        mat = yards * rate;
        del = delivery ? rates.delivery[i] : 0;
      } else {
        mat = bags * rates.bag[i];
        del = 0;
      }
      var lab = labor ? yards * rates.labor[i] : 0;
      var rem = removeOld ? oldYards * rates.removal[i] : 0;
      var edg = edging ? edgingFt * rates.edging[i] : 0;
      var bar = barrier ? area * rates.barrier[i] : 0;
      var wee = weeding ? rates.weeding[i] : 0;
      var sub = mat + del + lab + rem + edg + bar + wee;
      var adj = sub * local / 100;
      material[t] = mat; deliveryFee[t] = del; laborLine[t] = lab; removal[t] = rem; edgingLine[t] = edg;
      barrierLine[t] = bar; weedingLine[t] = wee; subtotal[t] = sub; adjusted[t] = adj;
      total[t] = Math.max(adj, minCharge);
      minApplied[t] = adj < minCharge;
    });

    if (depth > 4) warnings.push("Extension sources advise about 2 to 4 inches for most mulches; deeper layers can harm plants (CSU: more is not better).");
    if (areaClamped) warnings.push("Area capped at 50,000 sq ft.");
    if (supply === "bagged" && mtype === "inorganic") warnings.push("The bag price range applies to any bagged mulch; type is ignored for bagged mulch.");
    if (specialty && (mtype === "inorganic" || supply === "bagged")) warnings.push("The specialty add-on applies only to bulk organic mulch.");
    if ((supply === "bulk" && delivery) || labor || removeOld) warnings.push("Some contractors fold delivery or disposal into labor; do not charge it twice.");

    return {
      dispatched: true, message: "", warnings: warnings,
      areaMode: mode, area: area, depth: depth, mtype: mtype, supply: supply, bagCuFt: bagCuFt,
      waste: waste, local: local, minCharge: minCharge, oldYards: oldYards,
      yards: yards, cubicFt: cubicFt, bags: bags,
      yardsAt2: area * 2 / SQFT_YD_PER_INCH, yardsAt3: area * 3 / SQFT_YD_PER_INCH, yardsAt4: area * 4 / SQFT_YD_PER_INCH,
      hours: yards * HOURS_PER_YARD,
      material: material, delivery: deliveryFee, labor: laborLine, removal: removal, edging: edgingLine,
      barrier: barrierLine, weeding: weedingLine, subtotal: subtotal, adjusted: adjusted,
      minApplied: minApplied, total: total,
      perYard: total.typ / yards, perSqft: total.typ / area,
      rates: rates
    };
  }

  function el(id) { return document.getElementById(id); }
  function val(id) { var e = el(id); return e ? e.value : undefined; }
  function chk(id) { var e = el(id); return !!(e && e.checked); }
  function set(id, text) { var e = el(id); if (e) e.textContent = text; }
  function tri(id, o) { set(id, money(o.low) + " / " + money(o.typ) + " / " + money(o.high)); }
  function show(id, on) { var e = el(id); if (e) e.hidden = !on; }

  var RATE_IDS = {
    organic: "rateOrganic", inorganic: "rateInorganic", specialty: "rateSpecialty", bag: "rateBag",
    delivery: "rateDelivery", labor: "rateLabor", removal: "rateRemoval", edging: "rateEdging",
    barrier: "rateBarrier", weeding: "rateWeeding"
  };
  function readRates() {
    var out = {};
    Object.keys(RATE_IDS).forEach(function (k) {
      var p = RATE_IDS[k];
      if (el(p + "Low")) out[k] = { low: val(p + "Low"), typ: val(p + "Typ"), high: val(p + "High") };
    });
    return out;
  }

  function run() {
    var r = mulch({
      areaMode: val("areaMode"), bedSqft: val("bedSqft"), lengthFt: val("lengthFt"), widthFt: val("widthFt"),
      bedCount: val("bedCount"), depth: val("depth"), mtype: val("mtype"), specialty: chk("specialty"),
      supply: val("supply"), bagCuFt: val("bagCuFt"), delivery: chk("delivery"), waste: val("waste"),
      labor: chk("labor"), removeOld: chk("removeOld"), oldDepth: val("oldDepth"), edging: chk("edging"),
      edgingFt: val("edgingFt"), barrier: chk("barrier"), weeding: chk("weeding"), local: val("local"),
      minCharge: val("minCharge"), rates: readRates()
    });
    var rect = val("areaMode") === "rect", bagged = val("supply") === "bagged";
    show("f-sqft", !rect); show("f-rect", rect); show("f-bag", bagged);
    show("f-olddepth", chk("removeOld")); show("f-edgingft", chk("edging"));
    var m = el("o-message");
    if (m) { m.textContent = r.message || ""; m.hidden = !r.message; }
    set("o-yards", r.dispatched ? fmtNum(r.yards, 2) + " cubic yards" : "—");
    set("o-bags", r.dispatched ? (r.supply === "bagged" ? fmtNum(r.bags, 0) + " bags" : "Bulk order, no bags") : "—");
    set("o-yd234", r.dispatched ? "same bed: " + fmtNum(r.yardsAt2, 2) + " / " + fmtNum(r.yardsAt3, 2) + " / " + fmtNum(r.yardsAt4, 2) + " yd" : "—");
    set("o-hours", r.dispatched ? fmtNum(r.hours, 2) + " hours" : "—");
    tri("o-material", r.material); tri("o-delivery", r.delivery); tri("o-labor", r.labor); tri("o-removal", r.removal);
    tri("o-edging", r.edging); tri("o-barrier", r.barrier); tri("o-weeding", r.weeding); tri("o-subtotal", r.subtotal);
    tri("o-adjusted", r.adjusted); tri("o-total", r.total);
    show("o-adjusted-row", r.dispatched && r.local !== 100);
    set("o-min", r.dispatched ? ["low", "typ", "high"].map(function (t) { return r.minApplied[t] ? "Yes" : "No"; }).join(" / ") : "No / No / No");
    set("o-peryard", r.dispatched ? money(r.perYard) : "—");
    set("o-persqft", r.dispatched ? money(r.perSqft) : "—");
    var w = el("o-warnings");
    if (w) {
      w.innerHTML = "";
      (r.warnings || []).forEach(function (t) { var li = document.createElement("li"); li.textContent = t; w.appendChild(li); });
      w.hidden = !(r.warnings && r.warnings.length);
    }
  }

  var ids = ["areaMode", "bedSqft", "lengthFt", "widthFt", "bedCount", "depth", "mtype", "specialty", "supply", "bagCuFt",
    "delivery", "waste", "labor", "removeOld", "oldDepth", "edging", "edgingFt", "barrier", "weeding", "local", "minCharge"];
  Object.keys(RATE_IDS).forEach(function (k) { ["Low", "Typ", "High"].forEach(function (s) { ids.push(RATE_IDS[k] + s); }); });

  if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("DOMContentLoaded", function () {
    if (!el("o-total")) return;
    ids.forEach(function (id) {
      var e = el(id);
      if (!e) return;
      e.addEventListener("input", run);
      e.addEventListener("change", run);
    });
    run();
  });

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { mulch: mulch, fmtNum: fmtNum, money: money, clampNum: clampNum, RATES: RATES };
  }
  if (typeof window !== "undefined") {
    window.quoteloomMulch = { mulch: mulch, fmtNum: fmtNum, money: money };
  }
})();
