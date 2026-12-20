/*
 * HCX Insurance Cost Explorer: calculation logic.
 * Pure functions, no DOM. Loaded as a classic script in the browser (window.HCXCalc)
 * and with require() in Node tests.
 *
 * Formula: annual estimated total = 12 × monthly premium + estimated annual out-of-pocket expenses.
 * The deductible and out-of-pocket limit are reference values only. They are never added to the
 * total, because the user's out-of-pocket estimate already includes deductible, copays and coinsurance.
 */
(function (root) {
  'use strict';

  var SCENARIOS = ['low', 'moderate', 'high'];

  // Parse user input such as "1,250.50" or "$300". Blank -> 0. Anything else unparseable -> NaN.
  function toNumber(value) {
    if (typeof value === 'number') return value;
    var s = String(value == null ? '' : value).replace(/[$,\s]/g, '');
    if (s === '') return 0;
    return /^-?\d*\.?\d+$/.test(s) ? Number(s) : NaN;
  }

  // Money is summed in whole cents so 12 × 0.1 style float errors never reach the screen.
  function cents(n) { return Math.round(toNumber(n) * 100); }

  function annualPremium(monthly) { return (cents(monthly) * 12) / 100; }

  function annualTotal(monthly, outOfPocket) {
    return (cents(monthly) * 12 + cents(outOfPocket)) / 100;
  }

  function planErrors(plan) {
    var errors = [];
    var fields = { monthlyPremium: 'Monthly premium', deductible: 'Deductible', oopLimit: 'Out-of-pocket limit' };
    Object.keys(fields).forEach(function (k) {
      var n = toNumber(plan[k]);
      if (isNaN(n)) errors.push(fields[k] + ' must be a number.');
      else if (n < 0) errors.push(fields[k] + ' cannot be negative.');
    });
    SCENARIOS.forEach(function (s) {
      var n = toNumber(plan.oop && plan.oop[s]);
      if (isNaN(n)) errors.push('The ' + s + ' usage estimate must be a number.');
      else if (n < 0) errors.push('The ' + s + ' usage estimate cannot be negative.');
    });
    return errors;
  }

  // Reasonableness notes, not errors: the calculation still runs.
  function planWarnings(plan) {
    var warnings = [];
    var limit = toNumber(plan.oopLimit);
    var deductible = toNumber(plan.deductible);
    if (limit > 0 && deductible > limit) {
      warnings.push('The deductible is higher than the out-of-pocket limit. Check both values.');
    }
    if (limit > 0) {
      SCENARIOS.forEach(function (s) {
        if (toNumber(plan.oop && plan.oop[s]) > limit) {
          warnings.push('The ' + s + ' usage estimate is above the out-of-pocket limit. That is possible only for costs ' +
            'that do not count toward the limit, such as noncovered or out-of-network care.');
        }
      });
    }
    return warnings;
  }

  function comparePlans(a, b) {
    var errors = planErrors(a).map(function (e) { return (a.name || 'Plan A') + ': ' + e; })
      .concat(planErrors(b).map(function (e) { return (b.name || 'Plan B') + ': ' + e; }));
    if (errors.length) return { ok: false, errors: errors };

    var scenarios = {};
    SCENARIOS.forEach(function (s) {
      var ta = annualTotal(a.monthlyPremium, a.oop[s]);
      var tb = annualTotal(b.monthlyPremium, b.oop[s]);
      scenarios[s] = {
        a: { premium: annualPremium(a.monthlyPremium), outOfPocket: cents(a.oop[s]) / 100, total: ta },
        b: { premium: annualPremium(b.monthlyPremium), outOfPocket: cents(b.oop[s]) / 100, total: tb },
        difference: Math.abs(Math.round(ta * 100) - Math.round(tb * 100)) / 100,
        lower: ta < tb ? 'a' : tb < ta ? 'b' : 'tie'
      };
    });
    return {
      ok: true,
      scenarios: scenarios,
      warnings: {
        a: planWarnings(a).map(function (w) { return (a.name || 'Plan A') + ': ' + w; }),
        b: planWarnings(b).map(function (w) { return (b.name || 'Plan B') + ': ' + w; })
      }
    };
  }

  function formatMoney(n) {
    return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  var api = {
    SCENARIOS: SCENARIOS,
    toNumber: toNumber,
    annualPremium: annualPremium,
    annualTotal: annualTotal,
    planErrors: planErrors,
    planWarnings: planWarnings,
    comparePlans: comparePlans,
    formatMoney: formatMoney
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HCXCalc = api;
})(this);
