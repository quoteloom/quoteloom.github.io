/* Quoteloom quote and scope gap checker. Rules and arithmetic only — no network,
   no market rates, no invented benchmarks. Thresholds are the user's own numbers.
   Node tests require this file; in the browser it attaches to window.QuoteChecker. */
(function (root) {
  "use strict";

  var STORAGE_KEY = "quoteloom-quote-checker";

  var QUOTE_FLAGS = [
    { id: "hasMinimum", title: "No minimum charge on the quote",
      explanation: "A small job often takes the same trip as a larger one. If you use a minimum charge, putting it on the quote makes that floor visible to the customer." },
    { id: "hasTravel", title: "No drive time or trip fee on the quote",
      explanation: "If drive time or a trip fee is not written down, that time and cost is easy to leave unpaid. You can still enter hours below to see your effective hourly rate after drive time." },
    { id: "hasTax", title: "The quote does not say how sales tax is handled",
      explanation: "If the quote is silent on tax, you and the customer may later disagree about whether the price includes tax, excludes it, or is untaxed. This page is not tax advice; it only flags a missing statement." },
    { id: "hasMaterials", title: "Materials are not listed on the quote",
      explanation: "If materials are folded into a lump sum and not listed, a change in material cost comes out of the quoted price. If materials are extra, the quote should say so." },
    { id: "hasLaborHours", title: "Labor hours are not stated on the quote",
      explanation: "Stating hours (or a production rate that implies hours) makes the effort visible and gives you a figure to compare with the actual job later." },
    { id: "hasScope", title: "The scope of work is not written out",
      explanation: "A vague scope is a common source of unpaid extra work, because the customer may assume items you did not intend to include." },
    { id: "hasExclusions", title: "Exclusions are not listed",
      explanation: "Work the customer assumed was included, but that was never written down as excluded, is hard to decline later without a dispute." },
    { id: "hasPaymentTerms", title: "No deposit or payment terms on the quote",
      explanation: "When a deposit is due, when the balance is due, and how you accept payment should be on the quote so those terms are not left to memory." },
    { id: "hasExpiry", title: "The quote has no expiry date",
      explanation: "A quote without an expiry can be treated as open-ended while your costs change. An expiry is your own policy, not a legal requirement stated by this tool." },
    { id: "hasChangeOrder", title: "No change-order or extra-work terms",
      explanation: "Added work without a written process for agreeing a new amount is a frequent source of disputes. This is a checklist reminder, not a contract clause." }
  ];

  function num(x) {
    if (x === "" || x == null) return null;
    var n = parseFloat(x);
    return isFinite(n) ? n : null;
  }

  function round2(x) {
    var n = num(x);
    if (n == null) return null;
    return Math.round((n + (n >= 0 ? 1e-9 : -1e-9)) * 100) / 100;
  }

  function present(x) {
    var n = num(x);
    return n != null;
  }

  /* Effective hourly rate after drive time.
     netForLabor = quotedPrice - materialsCost (materialsCost is 0 if left blank)
     totalHours  = laborHours + driveHours
     effectiveHourly = netForLabor / totalHours
     Returns null when hours are missing or not greater than 0, or when the
     quoted price is missing. Negative inputs are treated as missing, not inverted. */
  function effectiveHourly(input) {
    var price = num(input && input.quotedPrice);
    var materials = num(input && input.materialsCost);
    var labor = num(input && input.laborHours);
    var drive = num(input && input.driveHours);
    if (price == null || price < 0) return null;
    if (materials == null || materials < 0) materials = 0;
    if (labor == null || labor < 0) labor = 0;
    if (drive == null || drive < 0) drive = 0;
    var hours = labor + drive;
    if (hours <= 0) return null;
    return round2((price - materials) / hours);
  }

  /* quotedPrice - walkAwayFloor. Positive means the quote is above the user's
     own floor. Null if either figure is missing or negative. */
  function floorDelta(input) {
    var price = num(input && input.quotedPrice);
    var floor = num(input && input.walkAwayFloor);
    if (price == null || floor == null || price < 0 || floor < 0) return null;
    return round2(price - floor);
  }

  /* quotedPrice - minimumCharge. Null if either figure is missing or negative. */
  function minimumDelta(input) {
    var price = num(input && input.quotedPrice);
    var min = num(input && input.minimumCharge);
    if (price == null || min == null || price < 0 || min < 0) return null;
    return round2(price - min);
  }

  /* quotedPrice - jobCosts. The leftover after the costs the user entered;
     not a recommended margin. Null if either figure is missing or negative. */
  function leftoverAfterCosts(input) {
    var price = num(input && input.quotedPrice);
    var costs = num(input && input.jobCosts);
    if (price == null || costs == null || price < 0 || costs < 0) return null;
    return round2(price - costs);
  }

  function flagOn(input, id) {
    return !!(input && input[id]);
  }

  function assess(input) {
    input = input || {};
    var gaps = [];
    var findings = [];
    var i, item, title, explanation;

    var price = num(input.quotedPrice);
    if (price == null || price < 0) {
      gaps.push({
        id: "price",
        severity: "gap",
        title: "No quoted price entered",
        explanation: "Enter the total on the quote to check it against your own walk-away floor, minimum charge and hours. This tool does not suggest a price."
      });
    }

    for (i = 0; i < QUOTE_FLAGS.length; i++) {
      item = QUOTE_FLAGS[i];
      if (!flagOn(input, item.id)) {
        gaps.push({
          id: item.id,
          severity: "gap",
          title: item.title,
          explanation: item.explanation
        });
      }
    }

    if (!present(input.walkAwayFloor) || num(input.walkAwayFloor) < 0) {
      gaps.push({
        id: "walkAwayFloor",
        severity: "gap",
        title: "No walk-away floor entered",
        explanation: "A walk-away floor is your own minimum acceptable price, based on your costs. If you enter it, this page will compare the quoted total to that number. It does not invent a market rate."
      });
    }

    var fd = floorDelta(input);
    if (fd != null && fd < 0) {
      findings.push({
        id: "belowFloor",
        severity: "risk",
        title: "Quoted price is below your walk-away floor",
        explanation: "The quoted total is below the walk-away floor you entered. The difference is the amount the quote is short of your own floor, not an industry benchmark."
      });
    }

    var md = minimumDelta(input);
    if (md != null && md < 0) {
      findings.push({
        id: "belowMinimum",
        severity: "risk",
        title: "Quoted price is below your minimum charge",
        explanation: "The quoted total is below the minimum charge you entered. If that minimum is your policy, the quote is below it."
      });
    }

    var hourly = effectiveHourly(input);
    var target = num(input.targetHourly);
    if (hourly != null && target != null && target >= 0 && hourly < target) {
      findings.push({
        id: "belowTargetHourly",
        severity: "risk",
        title: "Effective hourly rate is below your target",
        explanation: "After subtracting any materials cost you entered and dividing by labor hours plus drive hours, the rate is below the target hourly figure you entered. Both figures are yours; this is not a market wage."
      });
    }

    var leftover = leftoverAfterCosts(input);
    if (leftover != null && leftover < 0) {
      findings.push({
        id: "belowCosts",
        severity: "risk",
        title: "Quoted price is below the costs you entered",
        explanation: "The quoted total is less than the job costs you entered. Those costs are your numbers, not a standard cost list."
      });
    }

    return {
      gaps: gaps,
      findings: findings,
      math: {
        quotedPrice: price != null && price >= 0 ? round2(price) : null,
        effectiveHourly: hourly,
        floorDelta: fd,
        belowFloor: fd != null && fd < 0,
        minimumDelta: md,
        belowMinimum: md != null && md < 0,
        leftoverAfterCosts: leftover,
        belowCosts: leftover != null && leftover < 0,
        targetHourly: target != null && target >= 0 ? round2(target) : null,
        belowTargetHourly: hourly != null && target != null && target >= 0 && hourly < target
      }
    };
  }

  /* Worked example, clearly sample data — not a recommended quote or rate. */
  function exampleInput() {
    return {
      quotedPrice: 280,
      hasMinimum: true,
      minimumCharge: 150,
      hasTravel: false,
      driveHours: 1,
      tripFee: "",
      hasTax: false,
      hasMaterials: true,
      materialsCost: 40,
      hasLaborHours: true,
      laborHours: 3,
      hasScope: true,
      hasExclusions: false,
      hasPaymentTerms: true,
      hasExpiry: false,
      hasChangeOrder: false,
      walkAwayFloor: 300,
      jobCosts: 220,
      targetHourly: 70
    };
  }

  function emptyInput() {
    return {
      quotedPrice: "",
      hasMinimum: false,
      minimumCharge: "",
      hasTravel: false,
      driveHours: "",
      tripFee: "",
      hasTax: false,
      hasMaterials: false,
      materialsCost: "",
      hasLaborHours: false,
      laborHours: "",
      hasScope: false,
      hasExclusions: false,
      hasPaymentTerms: false,
      hasExpiry: false,
      hasChangeOrder: false,
      walkAwayFloor: "",
      jobCosts: "",
      targetHourly: ""
    };
  }

  function canUseStorage() {
    try {
      return typeof localStorage !== "undefined";
    } catch (e) {
      return false;
    }
  }

  function saveLocal(input) {
    if (!canUseStorage()) return false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(input || {}));
    return true;
  }

  function loadLocal() {
    if (!canUseStorage()) return null;
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      return data && typeof data === "object" ? data : null;
    } catch (e) {
      return null;
    }
  }

  function clearLocal() {
    if (!canUseStorage()) return;
    localStorage.removeItem(STORAGE_KEY);
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    QUOTE_FLAGS: QUOTE_FLAGS,
    num: num,
    round2: round2,
    effectiveHourly: effectiveHourly,
    floorDelta: floorDelta,
    minimumDelta: minimumDelta,
    leftoverAfterCosts: leftoverAfterCosts,
    assess: assess,
    exampleInput: exampleInput,
    emptyInput: emptyInput,
    saveLocal: saveLocal,
    loadLocal: loadLocal,
    clearLocal: clearLocal
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.QuoteChecker = api;

  /* ---- browser UI (no-ops in Node) ---- */
  function $(id) { return document.getElementById(id); }

  function money(n) {
    if (n == null) return "—";
    var sign = n < 0 ? "-" : "";
    return sign + "$" + Math.abs(round2(n)).toFixed(2);
  }

  function hours(n) {
    if (n == null) return "—";
    return String(round2(n));
  }

  function readForm() {
    function chk(id) { var el = $(id); return !!(el && el.checked); }
    function val(id) { var el = $(id); return el ? el.value : ""; }
    return {
      quotedPrice: val("quotedPrice"),
      hasMinimum: chk("hasMinimum"),
      minimumCharge: val("minimumCharge"),
      hasTravel: chk("hasTravel"),
      driveHours: val("driveHours"),
      tripFee: val("tripFee"),
      hasTax: chk("hasTax"),
      hasMaterials: chk("hasMaterials"),
      materialsCost: val("materialsCost"),
      hasLaborHours: chk("hasLaborHours"),
      laborHours: val("laborHours"),
      hasScope: chk("hasScope"),
      hasExclusions: chk("hasExclusions"),
      hasPaymentTerms: chk("hasPaymentTerms"),
      hasExpiry: chk("hasExpiry"),
      hasChangeOrder: chk("hasChangeOrder"),
      walkAwayFloor: val("walkAwayFloor"),
      jobCosts: val("jobCosts"),
      targetHourly: val("targetHourly")
    };
  }

  function writeForm(input) {
    input = input || emptyInput();
    function setChk(id, on) { var el = $(id); if (el) el.checked = !!on; }
    function setVal(id, v) { var el = $(id); if (el) el.value = v == null || v === "" ? "" : String(v); }
    setVal("quotedPrice", input.quotedPrice);
    setChk("hasMinimum", input.hasMinimum);
    setVal("minimumCharge", input.minimumCharge);
    setChk("hasTravel", input.hasTravel);
    setVal("driveHours", input.driveHours);
    setVal("tripFee", input.tripFee);
    setChk("hasTax", input.hasTax);
    setChk("hasMaterials", input.hasMaterials);
    setVal("materialsCost", input.materialsCost);
    setChk("hasLaborHours", input.hasLaborHours);
    setVal("laborHours", input.laborHours);
    setChk("hasScope", input.hasScope);
    setChk("hasExclusions", input.hasExclusions);
    setChk("hasPaymentTerms", input.hasPaymentTerms);
    setChk("hasExpiry", input.hasExpiry);
    setChk("hasChangeOrder", input.hasChangeOrder);
    setVal("walkAwayFloor", input.walkAwayFloor);
    setVal("jobCosts", input.jobCosts);
    setVal("targetHourly", input.targetHourly);
  }

  function render() {
    if (!$("qc-results")) return;
    var input = readForm();
    var out = assess(input);
    var m = out.math;
    $("o-price").textContent = money(m.quotedPrice);
    $("o-hourly").textContent = m.effectiveHourly == null ? "—" : money(m.effectiveHourly) + "/h";
    $("o-floor").textContent = m.floorDelta == null ? "—" : money(m.floorDelta);
    $("o-minimum").textContent = m.minimumDelta == null ? "—" : money(m.minimumDelta);
    $("o-leftover").textContent = m.leftoverAfterCosts == null ? "—" : money(m.leftoverAfterCosts);

    var list = $("qc-flags");
    list.innerHTML = "";
    var all = out.gaps.concat(out.findings);
    var note = $("qc-flag-note");
    if (!all.length) {
      note.textContent = "No missing items were flagged from the boxes you ticked, and the quoted price is not below the floors or costs you entered.";
    } else {
      note.textContent = all.length + (all.length === 1 ? " item to review." : " items to review.");
    }
    all.forEach(function (g) {
      var li = document.createElement("li");
      li.className = "qc-item qc-" + g.severity;
      var h = document.createElement("strong");
      h.textContent = (g.severity === "risk" ? "Risk: " : "Gap: ") + g.title;
      var p = document.createElement("p");
      p.textContent = g.explanation;
      li.appendChild(h);
      li.appendChild(p);
      list.appendChild(li);
    });

    if ($("remember").checked) saveLocal(input);
  }

  function bind() {
    if (!$("qc-form")) return;
    var form = $("qc-form");
    form.addEventListener("input", render);
    form.addEventListener("change", function () {
      if ($("remember") && !$("remember").checked) clearLocal();
      render();
    });
    $("load-example").addEventListener("click", function () {
      writeForm(exampleInput());
      if ($("example-note")) $("example-note").hidden = false;
      render();
    });
    $("clear-form").addEventListener("click", function () {
      writeForm(emptyInput());
      clearLocal();
      if ($("remember")) $("remember").checked = false;
      if ($("example-note")) $("example-note").hidden = true;
      render();
    });
    $("remember").addEventListener("change", function () {
      if (this.checked) saveLocal(readForm());
      else clearLocal();
    });
    var saved = loadLocal();
    if (saved) {
      writeForm(saved);
      $("remember").checked = true;
    }
    render();
  }

  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("DOMContentLoaded", bind);
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
