/* Owner-entered labor-cost floor for a lawn visit. Pure functions; required by tests.
   Does not use BLS wages in the formula. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.LawnWageFloor = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  function num(v) {
    if (v === "" || v == null) return NaN;
    var n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  }
  function round2(x) {
    return Math.round((Number(x) + Number.EPSILON) * 100) / 100;
  }
  function money(x) {
    return round2(x).toFixed(2);
  }
  function formatMoney(x) {
    if (x == null || !Number.isFinite(x)) return "—";
    var sign = x < 0 ? "−" : "";
    return sign + "$" + money(Math.abs(x));
  }
  function laborFloor(input) {
    input = input || {};
    var wage = num(input.wage);
    var burden = num(input.burdenPct);
    if (!Number.isFinite(burden)) burden = 0;
    var hours = num(input.hours);
    var crew = num(input.crew);
    var flat = input.flatPrice === "" || input.flatPrice == null ? null : num(input.flatPrice);
    var errors = [];
    if (!(wage >= 0)) errors.push("wage");
    if (!(burden >= 0)) errors.push("burdenPct");
    if (!(hours >= 0)) errors.push("hours");
    if (!(crew >= 1) || crew !== Math.floor(crew)) errors.push("crew");
    if (flat != null && !(flat >= 0)) errors.push("flatPrice");
    var loaded = round2(wage * (1 + burden / 100));
    var labor = round2(loaded * hours * crew);
    var ok = errors.length === 0;
    return {
      ok: ok,
      errors: errors,
      wage: wage,
      burdenPct: burden,
      hours: hours,
      crew: crew,
      loadedHourly: ok ? loaded : NaN,
      laborCost: ok ? labor : NaN,
      flatPrice: flat != null && Number.isFinite(flat) ? round2(flat) : null,
      coversFlat: ok && flat != null && Number.isFinite(flat) ? flat >= labor : null
    };
  }
  function hoursFromArea(input) {
    var sqft = num(input.sqft);
    var rate = num(input.sqftPerHour);
    var setup = num(input.setupHours);
    if (!Number.isFinite(setup)) setup = 0;
    if (!(sqft >= 0) || !(rate > 0) || !(setup >= 0)) return NaN;
    return round2(sqft / rate + setup);
  }
  function bind(doc) {
    if (!doc) return;
    function val(id) {
      var el = doc.getElementById(id);
      return el ? el.value : "";
    }
    function set(id, text) {
      var el = doc.getElementById(id);
      if (el) el.textContent = text;
    }
    function recalc() {
      var hours = val("lw-hours");
      var sqft = val("lw-sqft");
      var prod = val("lw-prod");
      var setup = val("lw-setup");
      if (sqft !== "" && prod !== "") {
        var derived = hoursFromArea({ sqft: sqft, sqftPerHour: prod, setupHours: setup });
        if (Number.isFinite(derived)) hours = String(derived);
      }
      var r = laborFloor({
        wage: val("lw-wage"),
        burdenPct: val("lw-burden"),
        hours: hours,
        crew: val("lw-crew"),
        flatPrice: val("lw-flat")
      });
      var status = doc.getElementById("lw-status");
      if (!r.ok) {
        if (status) status.textContent = "Enter your wage, hours (or area and production), crew size, and an optional burden percent. These are your figures, not BLS wages.";
        return;
      }
      if (status) status.textContent = "Labor cost uses only the numbers you typed. The BLS figures above are not inserted into this math.";
      set("o-lw-hours", Number(r.hours).toFixed(2));
      set("o-lw-loaded", formatMoney(r.loadedHourly));
      set("o-lw-labor", formatMoney(r.laborCost));
      if (r.flatPrice != null) {
        set("o-lw-flat", formatMoney(r.flatPrice));
        set("o-lw-gap", r.coversFlat ? "The flat price covers this labor floor." : "The flat price is below this labor floor.");
      } else {
        set("o-lw-flat", "—");
        set("o-lw-gap", "Enter a flat or per-visit price to compare.");
      }
    }
    ["lw-wage", "lw-burden", "lw-hours", "lw-crew", "lw-flat", "lw-sqft", "lw-prod", "lw-setup"].forEach(function (id) {
      var el = doc.getElementById(id);
      if (el) el.addEventListener("input", recalc);
    });
    recalc();
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { bind(document); });
    else bind(document);
  }
  return { laborFloor: laborFloor, hoursFromArea: hoursFromArea, formatMoney: formatMoney, bind: bind };
});
