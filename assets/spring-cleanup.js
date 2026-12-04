/* Quoteloom free spring yard cleanup price calculator.
   Constants in RATES are published ranges from HomeGuide, Angi and LawnStarter
   (see comments). Midpoints and the heavy/overgrown band are our modeling choice.
   Every rate is editable in the UI. */
(function () {
  /* low / typ / high. typ is the arithmetic midpoint of the published low and high
     unless noted. Sources: HG = HomeGuide yard-cleanup-cost (Feb 4, 2026);
     AN = Angi yard-clean-up-cost.htm (updated Oct 29, 2026);
     LS = LawnStarter yard-cleanup-price (updated Nov 3, 2026). */
  var RATES = {
    light: [20, 35, 50],            // HG $20–$50 per 1,000 sq ft; AN $0.02–$0.05 / sq ft
    heavy: [50, 75, 100],           // ASSUMPTION (our modeling choice): low = top of light; high = AN $0.10 when junk is involved
    overgrown: [50, 75, 100],       // same ASSUMPTION as heavy
    floor: [400, 600, 800],         // HG overgrown $400–$800; $600 midpoint is our modeling choice
    min: [100, 112.5, 125],         // HG minimum service fees $100–$125
    bag: [4, 7, 10],                // union of HG $4–$8 and AN $5–$10; midpoint ours
    load: [75, 162.5, 250],         // HG tree debris $75–$250 per trip
    bed: [30, 45, 60],              // HG $30–$60 per 5'x12' (60 sq ft) bed
    mow: [30, 47.5, 65],            // HG mowing + weed eating $30–$65; flat vs size is our modeling choice
    gut: [100, 175, 250],           // HG $100–$250; AN $120–$230 falls inside
    shr: [5, 12.5, 20]              // HG shrub/bush trimming $5–$20 per bush
  };

  var TIERS = ["low", "typ", "high"];
  var SQFT_PER_ACRE = 43560;
  var MAX_SQFT = 435600; // 10 acres
  var BED_UNIT = 60;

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
    var lang = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    return lang.indexOf("es") === 0;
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

  function copyRates() {
    var o = {};
    Object.keys(RATES).forEach(function (k) {
      o[k] = RATES[k].slice();
    });
    return o;
  }

  function mergeRates(v) {
    var r = copyRates();
    var src = (v && v.rates) || v || {};
    var map = {
      light: ["light", "rateLight"],
      heavy: ["heavy", "rateHeavy"],
      overgrown: ["overgrown", "rateOvergrown"],
      floor: ["floor", "floorOvergrown"],
      min: ["min", "minCharge"],
      bag: ["bag", "rateBag"],
      load: ["load", "rateLoad"],
      bed: ["bed", "rateBed"],
      mow: ["mow", "rateMow"],
      gut: ["gut", "rateGut"],
      shr: ["shr", "rateShr"]
    };
    Object.keys(map).forEach(function (key) {
      var aliases = map[key];
      var from = src[key];
      if (from && typeof from === "object") {
        r[key][0] = clampNum(from.low != null ? from.low : from[0], 0);
        r[key][1] = clampNum(from.typ != null ? from.typ : from[1], 0);
        r[key][2] = clampNum(from.high != null ? from.high : from[2], 0);
        return;
      }
      aliases.forEach(function (alias) {
        if (src[alias + "Low"] != null) r[key][0] = clampNum(src[alias + "Low"], 0);
        if (src[alias + "Typ"] != null) r[key][1] = clampNum(src[alias + "Typ"], 0);
        if (src[alias + "High"] != null) r[key][2] = clampNum(src[alias + "High"], 0);
      });
    });
    return r;
  }

  function zeroTier() {
    return { low: 0, typ: 0, high: 0 };
  }

  function springCleanup(v) {
    v = v || {};
    var rates = mergeRates(v);
    var unit = v.unit == null ? "sqft" : (v.unit === "acres" ? "acres" : "sqft");
    var rawArea = (v.area == null ? 5000 : v.area);
    var areaInput = clampNum(rawArea, 0, unit === "acres" ? 10 : MAX_SQFT);
    var sqft = unit === "acres" ? areaInput * SQFT_PER_ACRE : areaInput;
    var areaClamped = false;
    if (sqft > MAX_SQFT) {
      sqft = MAX_SQFT;
      areaClamped = true;
    }
    // Also treat a sq ft input that had to be clamped on the way in as capped.
    if (unit === "sqft" && isFinite(Number(rawArea)) && Number(rawArea) > MAX_SQFT) areaClamped = true;
    if (unit === "acres" && isFinite(Number(rawArea)) && Number(rawArea) * SQFT_PER_ACRE > MAX_SQFT) areaClamped = true;

    var empty = function (msg) {
      return {
        dispatched: false,
        message: msg || "Enter a yard area.",
        warnings: [],
        sqft: 0,
        unit: unit,
        debris: "light",
        haul: "none",
        local: 100,
        rate: zeroTier(),
        area: zeroTier(),
        haulLine: zeroTier(),
        bed: zeroTier(),
        mow: zeroTier(),
        gutter: zeroTier(),
        shrub: zeroTier(),
        subtotal: zeroTier(),
        adjusted: zeroTier(),
        minApplied: { low: false, typ: false, high: false },
        total: zeroTier(),
        hoursMin: 0,
        hoursMax: 0
      };
    };

    if (!isFinite(Number(rawArea)) || sqft <= 0) return empty("Enter a yard area.");

    var debris = v.debris;
    if (debris !== "heavy" && debris !== "overgrown") debris = "light";
    var haul;
    if (v.haul == null) haul = "bags";
    else if (v.haul === "bags" || v.haul === "loads") haul = v.haul;
    else haul = "none";
    var qtyMax = haul === "bags" ? 500 : 20;
    var qtyRaw = v.haulQty != null ? v.haulQty : (v.qty != null ? v.qty : 6);
    var qty = haul === "none" ? 0 : Math.floor(clampNum(qtyRaw, 0, qtyMax));
    var bedSqft = clampNum(v.bedSqft == null ? 120 : v.bedSqft, 0, 20000);
    var firstMow = !!v.firstMow;
    var gutterOn = !!v.gutter;
    var shrubs = Math.floor(clampNum(v.shrubs == null ? 0 : v.shrubs, 0, 500));
    var local = clampNum(v.local == null ? 100 : v.local, 50, 200);
    var K = sqft / 1000;
    var rateKey = debris;
    var rate = { low: rates[rateKey][0], typ: rates[rateKey][1], high: rates[rateKey][2] };

    var area = {}, haulLine = {}, bed = {}, mow = {}, gutter = {}, shrub = {}, subtotal = {}, adjusted = {}, minApplied = {}, total = {};
    TIERS.forEach(function (t, i) {
      var areaL = K * rates[rateKey][i];
      if (debris === "overgrown") areaL = Math.max(areaL, rates.floor[i]);
      var haulL = 0;
      if (haul === "bags") haulL = qty * rates.bag[i];
      else if (haul === "loads") haulL = qty * rates.load[i];
      var bedL = (bedSqft / BED_UNIT) * rates.bed[i];
      var mowL = firstMow ? rates.mow[i] : 0;
      var gutL = gutterOn ? rates.gut[i] : 0;
      var shL = shrubs * rates.shr[i];
      var sub = areaL + haulL + bedL + mowL + gutL + shL;
      var adj = sub * local / 100;
      var tot = Math.max(adj, rates.min[i]);
      area[t] = areaL;
      haulLine[t] = haulL;
      bed[t] = bedL;
      mow[t] = mowL;
      gutter[t] = gutL;
      shrub[t] = shL;
      subtotal[t] = sub;
      adjusted[t] = adj;
      minApplied[t] = adj < rates.min[i];
      total[t] = tot;
    });

    var warnings = [];
    if (sqft > SQFT_PER_ACRE) warnings.push("Above the 1-acre rows in the published tables; this is an extrapolation.");
    if (areaClamped) warnings.push("Area capped at 435,600 sq ft (10 acres).");
    if (minApplied.typ) warnings.push("The $100–$125 published minimum applies.");
    if (firstMow) warnings.push("Many published spring-cleanup packages already include a basic mow and edge. Check that your base price does not.");
    if (haul !== "none") warnings.push("Some contractors fold disposal into labor; do not charge it twice.");

    return {
      dispatched: true,
      message: "",
      warnings: warnings,
      sqft: sqft,
      unit: unit,
      debris: debris,
      haul: haul,
      haulQty: qty,
      bedSqft: bedSqft,
      firstMow: firstMow,
      gutter: gutterOn,
      shrubs: shrubs,
      local: local,
      K: K,
      rate: rate,
      area: area,
      haulLine: haulLine,
      bed: bed,
      mow: mow,
      gutter: gutter,
      shrub: shrub,
      subtotal: subtotal,
      adjusted: adjusted,
      minApplied: minApplied,
      total: total,
      hoursMin: total.typ / 100,
      hoursMax: total.typ / 50,
      rates: rates
    };
  }

  function num(id) {
    var el = document.getElementById(id);
    if (!el) return undefined;
    return el.value;
  }

  function str(id) {
    var el = document.getElementById(id);
    return el ? el.value : "";
  }

  function checked(id) {
    var el = document.getElementById(id);
    return !!(el && el.checked);
  }

  function set(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setMoney3(id, o) {
    if (!o) {
      set(id, money(0) + " / " + money(0) + " / " + money(0));
      return;
    }
    set(id, money(o.low) + " / " + money(o.typ) + " / " + money(o.high));
  }

  function yesNo(flag) {
    return flag ? "Yes" : "No";
  }

  function collectRatesFromForm() {
    function triple(prefix) {
      var a = document.getElementById(prefix + "Low");
      if (!a) return null;
      return {
        low: num(prefix + "Low"),
        typ: num(prefix + "Typ"),
        high: num(prefix + "High")
      };
    }
    var rates = {};
    var map = {
      light: "rateLight",
      heavy: "rateHeavy",
      overgrown: "rateOvergrown",
      floor: "floorOvergrown",
      min: "minCharge",
      bag: "rateBag",
      load: "rateLoad",
      bed: "rateBed",
      mow: "rateMow",
      gut: "rateGut",
      shr: "rateShr"
    };
    Object.keys(map).forEach(function (k) {
      var t = triple(map[k]);
      if (t) rates[k] = t;
    });
    return rates;
  }

  function run() {
    if (typeof document === "undefined") return;
    var unitEl = document.getElementById("unit");
    var areaEl = document.getElementById("area");
    if (unitEl && areaEl) {
      if (unitEl.value === "acres") {
        areaEl.step = "0.05";
        areaEl.min = "0";
        areaEl.max = "10";
      } else {
        areaEl.step = "100";
        areaEl.min = "0";
        areaEl.max = "435600";
      }
    }
    var r = springCleanup({
      unit: str("unit"),
      area: num("area"),
      debris: str("debris"),
      haul: str("haul"),
      haulQty: num("haulQty"),
      bedSqft: num("bedSqft"),
      firstMow: checked("firstMow"),
      gutter: checked("gutter"),
      shrubs: num("shrubs"),
      local: num("local"),
      rates: collectRatesFromForm()
    });

    var msg = document.getElementById("o-message");
    if (msg) {
      msg.textContent = r.message || "";
      msg.hidden = !r.message;
    }

    var rateLabel = "";
    if (r.dispatched) {
      rateLabel = fmtNum(r.K, 1) + " × " + money(r.rate.low) + " / " + money(r.rate.typ) + " / " + money(r.rate.high);
    }
    var areaLab = document.getElementById("o-area-label");
    if (areaLab) areaLab.textContent = r.dispatched ? ("Yard cleanup by area (" + rateLabel + ")") : "Yard cleanup by area";

    setMoney3("o-area", r.area);
    setMoney3("o-haul", r.haulLine);
    setMoney3("o-bed", r.bed);
    setMoney3("o-mow", r.mow);
    setMoney3("o-gutter", r.gutter);
    setMoney3("o-shrub", r.shrub);
    setMoney3("o-subtotal", r.subtotal);
    setMoney3("o-adjusted", r.adjusted);
    set("o-min", r.dispatched ? (yesNo(r.minApplied.low) + " / " + yesNo(r.minApplied.typ) + " / " + yesNo(r.minApplied.high)) : "No / No / No");
    setMoney3("o-total", r.total);
    set("o-hours", r.dispatched ? (fmtNum(r.hoursMin, 2) + " to " + fmtNum(r.hoursMax, 2) + " hours") : "—");

    var adjRow = document.getElementById("o-adjusted-row");
    if (adjRow) adjRow.hidden = !r.dispatched || r.local === 100;

    var warn = document.getElementById("o-warnings");
    if (warn) {
      warn.innerHTML = "";
      (r.warnings || []).forEach(function (w) {
        var li = document.createElement("li");
        li.textContent = w;
        warn.appendChild(li);
      });
      warn.hidden = !(r.warnings && r.warnings.length);
    }
  }

  var ids = [
    "unit", "area", "debris", "haul", "haulQty", "bedSqft", "firstMow", "gutter",
    "shrubs", "local",
    "rateLightLow", "rateLightTyp", "rateLightHigh",
    "rateHeavyLow", "rateHeavyTyp", "rateHeavyHigh",
    "rateOvergrownLow", "rateOvergrownTyp", "rateOvergrownHigh",
    "floorOvergrownLow", "floorOvergrownTyp", "floorOvergrownHigh",
    "minChargeLow", "minChargeTyp", "minChargeHigh",
    "rateBagLow", "rateBagTyp", "rateBagHigh",
    "rateLoadLow", "rateLoadTyp", "rateLoadHigh",
    "rateBedLow", "rateBedTyp", "rateBedHigh",
    "rateMowLow", "rateMowTyp", "rateMowHigh",
    "rateGutLow", "rateGutTyp", "rateGutHigh",
    "rateShrLow", "rateShrTyp", "rateShrHigh"
  ];

  if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("o-total")) return;
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", run);
      el.addEventListener("change", run);
    });
    run();
  });

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { springCleanup: springCleanup, fmtNum: fmtNum, money: money, clampNum: clampNum, RATES: RATES };
  }
  if (typeof window !== "undefined") {
    window.quoteloomSpring = { springCleanup: springCleanup, fmtNum: fmtNum, money: money };
  }
})();
