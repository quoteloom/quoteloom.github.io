/* January recurring-rate review math. Pure functions; required by tests. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.JanuaryRateReview = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function round2(x) {
    return Math.round((Number(x) + Number.EPSILON) * 100) / 100;
  }

  function money(x) {
    return round2(x).toFixed(2);
  }

  function toNum(v) {
    if (v === "" || v == null) return NaN;
    var n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  }

  function reviewRates(input) {
    input = input || {};
    var clients = toNum(input.clients);
    var lost = toNum(input.lost);
    var visits = toNum(input.visitsPerMonth);
    var current = toNum(input.currentRate);
    var proposed = toNum(input.proposedRate);
    var costRaw = input.costPerVisit;
    var hasCost = costRaw !== "" && costRaw != null && Number.isFinite(toNum(costRaw));
    var cost = hasCost ? toNum(costRaw) : 0;
    var errors = [];

    if (!(clients >= 0) || clients !== Math.floor(clients)) errors.push("clients");
    if (!(lost >= 0) || lost !== Math.floor(lost)) errors.push("lost");
    if (Number.isFinite(clients) && Number.isFinite(lost) && lost > clients) errors.push("lost-exceeds-clients");
    if (!(visits >= 0)) errors.push("visits");
    if (!(current >= 0)) errors.push("currentRate");
    if (!(proposed >= 0)) errors.push("proposedRate");
    if (hasCost && !(cost >= 0)) errors.push("costPerVisit");

    var remaining = Number.isFinite(clients) && Number.isFinite(lost) ? clients - lost : NaN;
    var monthlyRevenueNow = round2(clients * current * visits);
    var monthlyRevenueAfter = round2(remaining * proposed * visits);
    var monthlyRevenueChange = round2(monthlyRevenueAfter - monthlyRevenueNow);
    var monthlyContributionNow = hasCost ? round2(monthlyRevenueNow - clients * cost * visits) : null;
    var monthlyContributionAfter = hasCost ? round2(monthlyRevenueAfter - remaining * cost * visits) : null;
    var monthlyContributionChange = hasCost ? round2(monthlyContributionAfter - monthlyContributionNow) : null;

    return {
      ok: errors.length === 0,
      errors: errors,
      hasCost: hasCost,
      clients: clients,
      lost: lost,
      remaining: remaining,
      visitsPerMonth: visits,
      currentRate: current,
      proposedRate: proposed,
      costPerVisit: hasCost ? cost : null,
      monthlyRevenueNow: monthlyRevenueNow,
      monthlyRevenueAfter: monthlyRevenueAfter,
      monthlyRevenueChange: monthlyRevenueChange,
      monthlyContributionNow: monthlyContributionNow,
      monthlyContributionAfter: monthlyContributionAfter,
      monthlyContributionChange: monthlyContributionChange,
      annualRevenueNow: round2(monthlyRevenueNow * 12),
      annualRevenueAfter: round2(monthlyRevenueAfter * 12),
      annualRevenueChange: round2(monthlyRevenueChange * 12),
      annualContributionNow: hasCost ? round2(monthlyContributionNow * 12) : null,
      annualContributionAfter: hasCost ? round2(monthlyContributionAfter * 12) : null,
      annualContributionChange: hasCost ? round2(monthlyContributionChange * 12) : null
    };
  }

  function formatMoney(x) {
    if (x == null || !Number.isFinite(x)) return "—";
    var sign = x < 0 ? "−" : "";
    return sign + "$" + money(Math.abs(x));
  }

  function fillNotices(input) {
    var service = (input.service || "").trim() || "[service]";
    var date = (input.effectiveDate || "").trim() || "[date]";
    var current = formatMoney(toNum(input.currentRate));
    var proposed = formatMoney(toNum(input.proposedRate));
    var sameScope =
      "I'm writing to let you know that, starting " + date +
      ", the rate for your regular " + service +
      " will change from " + current + " to " + proposed +
      " per visit. The scope of the work stays the same as it is now. If you have questions, or you would like to review the schedule, please contact me before " +
      date + ".";
    var discussScope =
      "I'm reviewing rates for the coming period and would like to set up a short conversation about the " +
      service + " we do at your property, and whether the current scope still fits. No rate change is in effect until we agree on it.";
    return { sameScope: sameScope, discussScope: discussScope };
  }

  function bind(doc) {
    if (!doc) return;
    var ids = ["rr-clients", "rr-lost", "rr-visits", "rr-current", "rr-proposed", "rr-cost", "rr-service", "rr-date"];
    function val(id) {
      var el = doc.getElementById(id);
      return el ? el.value : "";
    }
    function recalc() {
      var r = reviewRates({
        clients: val("rr-clients"),
        lost: val("rr-lost"),
        visitsPerMonth: val("rr-visits"),
        currentRate: val("rr-current"),
        proposedRate: val("rr-proposed"),
        costPerVisit: val("rr-cost")
      });
      function set(id, text) {
        var el = doc.getElementById(id);
        if (el) el.textContent = text;
      }
      var status = doc.getElementById("rr-status");
      if (!r.ok) {
        if (status) status.textContent = r.errors.indexOf("lost-exceeds-clients") >= 0
          ? "The number of clients you assume will leave cannot be larger than the number of current clients."
          : "Enter non-negative figures to see the comparison. Client counts should be whole numbers.";
        return;
      }
      if (status) status.textContent = "These totals use only the figures you entered. The leavers figure is your assumption, not a prediction.";
      set("o-rr-rev-now", formatMoney(r.monthlyRevenueNow));
      set("o-rr-rev-after", formatMoney(r.monthlyRevenueAfter));
      set("o-rr-rev-change", formatMoney(r.monthlyRevenueChange));
      set("o-rr-rev-year", formatMoney(r.annualRevenueChange));
      set("o-rr-remaining", String(r.remaining));
      if (r.hasCost) {
        set("o-rr-con-now", formatMoney(r.monthlyContributionNow));
        set("o-rr-con-after", formatMoney(r.monthlyContributionAfter));
        set("o-rr-con-change", formatMoney(r.monthlyContributionChange));
        set("o-rr-con-year", formatMoney(r.annualContributionChange));
      } else {
        set("o-rr-con-now", "—");
        set("o-rr-con-after", "—");
        set("o-rr-con-change", "—");
        set("o-rr-con-year", "—");
      }
    }
    function fill() {
      var n = fillNotices({
        service: val("rr-service"),
        effectiveDate: val("rr-date"),
        currentRate: val("rr-current"),
        proposedRate: val("rr-proposed")
      });
      var a = doc.getElementById("rr-notice-same");
      var b = doc.getElementById("rr-notice-scope");
      if (a) a.value = n.sameScope;
      if (b) b.value = n.discussScope;
    }
    ids.forEach(function (id) {
      var el = doc.getElementById(id);
      if (el) el.addEventListener("input", recalc);
    });
    var btn = doc.getElementById("rr-fill");
    if (btn) btn.addEventListener("click", fill);
    recalc();
    fill();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { bind(document); });
    else bind(document);
  }

  return { reviewRates: reviewRates, fillNotices: fillNotices, formatMoney: formatMoney, round2: round2, bind: bind };
});
