/* Quoteloom free snow-removal pricing calculator. Pure function exported for Node tests.
   Every rate is entered by the operator. The live page labels its defaults as placeholders,
   not market rates. Equipment can be a per-push or per-hour cost the owner types. */
(function () {
  function clampNum(x) {
    var n = Number(x);
    if (!isFinite(n) || n < 0) return 0;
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

  function snowRemoval(v) {
    v = v || {};
    var priceMode = v.priceMode === "sqft" ? "sqft" : "tier";
    var size = v.size === "small" || v.size === "large" ? v.size : "medium";
    var smallPrice = clampNum(v.smallPrice);
    var mediumPrice = clampNum(v.mediumPrice);
    var largePrice = clampNum(v.largePrice);
    var tierPrice = size === "small" ? smallPrice : size === "large" ? largePrice : mediumPrice;
    var area = clampNum(v.area);
    var ppu = clampNum(v.ppu);
    var basePrice = priceMode === "sqft" ? area * ppu : tierPrice;

    var depth = clampNum(v.depth);
    var triggerIn = clampNum(v.triggerIn);
    var baseUpToIn = clampNum(v.baseUpToIn);
    var surchargeMode = v.surchargeMode === "multiplier" ? "multiplier" : "perInch";
    var extraPerInch = clampNum(v.extraPerInch);
    var midFromIn = clampNum(v.midFromIn);
    var midMult = clampNum(v.midMult);
    var heavyFromIn = clampNum(v.heavyFromIn);
    var heavyMult = clampNum(v.heavyMult);

    // No snow means no visit, even if the trigger is 0. A visit runs when depth >= trigger and depth > 0.
    var dispatched = depth > 0 && depth >= triggerIn;

    var surcharge = 0;
    var multiplier = 1;
    if (dispatched) {
      if (surchargeMode === "perInch") {
        surcharge = Math.max(0, depth - baseUpToIn) * extraPerInch;
      } else {
        var midOn = midFromIn > 0 && depth >= midFromIn;
        var heavyOn = heavyFromIn > 0 && depth >= heavyFromIn;
        if (heavyOn && midOn) multiplier = heavyFromIn >= midFromIn ? (heavyMult || 1) : (midMult || 1);
        else if (heavyOn) multiplier = heavyMult || 1;
        else if (midOn) multiplier = midMult || 1;
      }
    }

    var pushPrice = dispatched ? basePrice * multiplier + surcharge : 0;

    var saltMode = v.saltMode === "perSqFt" || v.saltMode === "perBag" ? v.saltMode : "perApplication";
    var saltRate = clampNum(v.saltRate);
    var saltQty = clampNum(v.saltQty);
    var saltApps = clampNum(v.saltApps);
    var saltPrice = 0;
    if (dispatched && saltApps > 0) {
      if (saltMode === "perSqFt" || saltMode === "perBag") saltPrice = saltRate * saltQty * saltApps;
      else saltPrice = saltRate * saltApps;
    }

    var subtotal = pushPrice + saltPrice;
    var minimum = clampNum(v.minimum);
    var minApplied = dispatched && minimum > subtotal;
    var quoted = dispatched ? Math.max(subtotal, minimum) : 0;

    var crew = clampNum(v.crew);
    var laborRate = clampNum(v.laborRate);
    var minutesPerPush = clampNum(v.minutesPerPush);
    var hours = minutesPerPush / 60;
    var labor = dispatched ? hours * crew * laborRate : 0;
    var miles = clampNum(v.miles);
    var cpm = clampNum(v.cpm);
    var travel = dispatched ? miles * cpm : 0;
    var equipMode = v.equipMode === "perHour" ? "perHour" : "perPush";
    var equipRate = clampNum(v.equipRate);
    var equipment = 0;
    if (dispatched) equipment = equipMode === "perHour" ? hours * equipRate : equipRate;
    var saltCost = dispatched && saltApps > 0 ? clampNum(v.saltCost) : 0;

    var cost = labor + travel + equipment + saltCost;
    var profit = quoted - cost;
    var margin = quoted > 0 ? profit / quoted : 0;
    var targetPct = +v.targetPct;
    if (!isFinite(targetPct) || targetPct < 0) targetPct = 0;
    var target = Math.min(targetPct / 100, 0.99);
    var minPrice = dispatched && target < 1 ? cost / (1 - target) : 0;
    var meetsTarget = quoted > 0 && quoted + 1e-9 >= minPrice;

    var expectedPushes = clampNum(v.expectedPushes);
    var contractPrice = clampNum(v.contractPrice);
    var breakEvenPushes = quoted > 0 ? contractPrice / quoted : null;
    var seasonPerPushRevenue = expectedPushes * quoted;
    var seasonPerPushCost = expectedPushes * cost;
    var seasonPerPushProfit = seasonPerPushRevenue - seasonPerPushCost;
    var seasonPerPushMargin = seasonPerPushRevenue > 0 ? seasonPerPushProfit / seasonPerPushRevenue : 0;
    var seasonContractCost = expectedPushes * cost;
    var seasonContractProfit = contractPrice - seasonContractCost;
    var seasonContractMargin = contractPrice > 0 ? seasonContractProfit / contractPrice : 0;

    return {
      priceMode: priceMode,
      size: size,
      basePrice: basePrice,
      dispatched: dispatched,
      surcharge: surcharge,
      multiplier: multiplier,
      pushPrice: pushPrice,
      saltPrice: saltPrice,
      subtotal: subtotal,
      minimum: minimum,
      minApplied: minApplied,
      quoted: quoted,
      hours: hours,
      labor: labor,
      travel: travel,
      equipment: equipment,
      saltCost: saltCost,
      cost: cost,
      profit: profit,
      margin: margin,
      minPrice: minPrice,
      meetsTarget: meetsTarget,
      expectedPushes: expectedPushes,
      contractPrice: contractPrice,
      breakEvenPushes: breakEvenPushes,
      seasonPerPushRevenue: seasonPerPushRevenue,
      seasonPerPushCost: seasonPerPushCost,
      seasonPerPushProfit: seasonPerPushProfit,
      seasonPerPushMargin: seasonPerPushMargin,
      seasonContractCost: seasonContractCost,
      seasonContractProfit: seasonContractProfit,
      seasonContractMargin: seasonContractMargin
    };
  }

  function num(id) {
    var el = document.getElementById(id);
    return el ? el.value : 0;
  }
  function str(id) {
    var el = document.getElementById(id);
    return el ? el.value : "";
  }

  function run() {
    if (typeof document === "undefined" || !document.getElementById("o-quoted")) return;
    var r = snowRemoval({
      priceMode: str("priceMode"),
      size: str("size"),
      smallPrice: num("smallPrice"),
      mediumPrice: num("mediumPrice"),
      largePrice: num("largePrice"),
      area: num("area"),
      ppu: num("ppu"),
      depth: num("depth"),
      triggerIn: num("triggerIn"),
      baseUpToIn: num("baseUpToIn"),
      surchargeMode: str("surchargeMode"),
      extraPerInch: num("extraPerInch"),
      midFromIn: num("midFromIn"),
      midMult: num("midMult"),
      heavyFromIn: num("heavyFromIn"),
      heavyMult: num("heavyMult"),
      saltMode: str("saltMode"),
      saltRate: num("saltRate"),
      saltQty: num("saltQty"),
      saltApps: num("saltApps"),
      minimum: num("minimum"),
      expectedPushes: num("expectedPushes"),
      contractPrice: num("contractPrice"),
      crew: num("crew"),
      laborRate: num("laborRate"),
      minutesPerPush: num("minutesPerPush"),
      miles: num("miles"),
      cpm: num("cpm"),
      equipMode: str("equipMode"),
      equipRate: num("equipRate"),
      saltCost: num("saltCost"),
      targetPct: num("targetPct")
    });
    function set(id, text) {
      var el = document.getElementById(id);
      if (el) el.textContent = text;
    }
    set("o-dispatch", r.dispatched ? "Yes — depth meets the trigger" : "No — below the trigger, or no snow");
    set("o-base", money(r.basePrice));
    set("o-surcharge", money(r.surcharge));
    set("o-multiplier", fmtNum(r.multiplier, 2) + "×");
    set("o-push", money(r.pushPrice));
    set("o-salt", money(r.saltPrice));
    set("o-subtotal", money(r.subtotal));
    set("o-quoted", money(r.quoted));
    set("o-labor", money(r.labor));
    set("o-travel", money(r.travel));
    set("o-equip", money(r.equipment));
    set("o-saltcost", money(r.saltCost));
    set("o-cost", money(r.cost));
    set("o-profit", money(r.profit));
    set("o-margin", fmtNum(r.margin * 100, 1) + "%");
    set("o-min", r.dispatched ? money(r.minPrice) : "—");
    set("o-status", !r.dispatched ? "No visit on these inches" : (r.meetsTarget ? "Meets the target margin" : "Below the target margin"));
    set("o-breakeven", r.breakEvenPushes == null ? "—" : fmtNum(r.breakEvenPushes, 2));
    set("o-season-push", money(r.seasonPerPushRevenue));
    set("o-season-contract", money(r.contractPrice));
    set("o-season-push-profit", money(r.seasonPerPushProfit));
    set("o-season-contract-profit", money(r.seasonContractProfit));
    var compare;
    if (!r.dispatched || r.quoted <= 0) compare = "Enter a visit that meets the trigger to compare a contract with per-push pricing.";
    else if (r.expectedPushes <= 0) compare = "Enter the number of pushes you expect this season to compare the two options.";
    else if (r.breakEvenPushes != null && r.expectedPushes > r.breakEvenPushes + 1e-9) {
      compare = "At this visit price, the seasonal contract is cheaper for the customer than " + fmtNum(r.expectedPushes, 0) + " per-push visits.";
    } else if (r.breakEvenPushes != null && Math.abs(r.expectedPushes - r.breakEvenPushes) <= 1e-9) {
      compare = "At this visit price, the seasonal contract and the per-push total match at the break-even visit count.";
    } else {
      compare = "At this visit price, " + fmtNum(r.expectedPushes, 0) + " per-push visits would cost the customer less than the seasonal contract.";
    }
    set("o-compare", compare);
  }

  var ids = [
    "priceMode", "size", "smallPrice", "mediumPrice", "largePrice", "area", "ppu",
    "depth", "triggerIn", "baseUpToIn", "surchargeMode", "extraPerInch",
    "midFromIn", "midMult", "heavyFromIn", "heavyMult",
    "saltMode", "saltRate", "saltQty", "saltApps", "minimum",
    "expectedPushes", "contractPrice",
    "crew", "laborRate", "minutesPerPush", "miles", "cpm", "equipMode", "equipRate", "saltCost", "targetPct"
  ];

  if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("o-quoted")) return;
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", run);
      el.addEventListener("change", run);
    });
    run();
  });

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { snowRemoval: snowRemoval, fmtNum: fmtNum, money: money, clampNum: clampNum };
  }
  if (typeof window !== "undefined") {
    window.quoteloomSnow = { snowRemoval: snowRemoval, fmtNum: fmtNum, money: money };
  }
})();
