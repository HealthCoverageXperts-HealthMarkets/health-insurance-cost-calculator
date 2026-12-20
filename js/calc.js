/*
 * HCX Insurance Cost Explorer: calculation logic (v1.1).
 * Pure functions, no DOM (v1.3). Loaded as a classic script in the browser (window.HCXCalc)
 * and with require() in Node tests.
 *
 * Formula: annual estimated total = 12 × monthly premium + estimated annual out-of-pocket expenses.
 * The deductible and out-of-pocket limit are optional reference values. They are never added to the
 * total, because the user's out-of-pocket estimate already includes deductible, copays and coinsurance.
 */
(function (root) {
  'use strict';

  var SCENARIOS = ['low', 'moderate', 'high'];
  var MAX_AMOUNT = 1000000; // per field; 12 × this in cents stays far inside Number.MAX_SAFE_INTEGER
  var FIELDS = {
    monthlyPremium: { label: 'Monthly premium', required: true },
    deductible: { label: 'Deductible', required: false },
    oopLimit: { label: 'Out-of-pocket limit', required: false },
    low: { label: 'Low use estimate', required: true },
    moderate: { label: 'Moderate use estimate', required: true },
    high: { label: 'High use estimate', required: true }
  };
  var MESSAGES = {
    required: 'Enter an amount. Use 0 if there is none.',
    format: 'Use a dollar amount like 1200 or 1,200.50.',
    negative: 'Amount can’t be negative.',
    range: 'Amount must be $1,000,000 or less.'
  };

  // Optional "$", digits with correct thousands commas or none, up to 2 decimal places.
  var AMOUNT_RE = /^\$?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$/;

  /*
   * Strict parse of one amount.
   * Returns { ok: true, value: number } or { ok: true, value: null } for a blank optional field,
   * or { ok: false, code, message } where code is required | format | negative | range.
   */
  function parseAmount(input, required) {
    var n;
    if (typeof input === 'number') {
      if (!Number.isFinite(input)) return fail('format');
      n = input;
    } else {
      var s = String(input == null ? '' : input).trim();
      if (s === '') return required ? fail('required') : { ok: true, value: null };
      if (/^\$?\s*-/.test(s)) return fail(AMOUNT_RE.test(s.replace('-', '')) ? 'negative' : 'format');
      if (!AMOUNT_RE.test(s)) return fail('format');
      n = Number(s.replace(/[$,\s]/g, ''));
      if (!Number.isFinite(n)) return fail('format');
    }
    if (n < 0) return fail('negative');
    if (n > MAX_AMOUNT) return fail('range');
    return { ok: true, value: n };
  }

  function fail(code) { return { ok: false, code: code, message: MESSAGES[code] }; }

  // Money is summed in whole cents so 12 × 0.1 style float errors never reach the screen.
  function cents(n) { return Math.round(n * 100); }
  function annualPremium(monthly) { return (cents(monthly) * 12) / 100; }
  function annualTotal(monthly, outOfPocket) { return (cents(monthly) * 12 + cents(outOfPocket)) / 100; }

  // plan: { name, monthlyPremium, deductible, oopLimit, low, moderate, high } with raw input values.
  function validatePlan(plan) {
    var values = {}, errors = [];
    Object.keys(FIELDS).forEach(function (f) {
      var r = parseAmount(plan[f], FIELDS[f].required);
      if (r.ok) values[f] = r.value;
      else errors.push({ field: f, label: FIELDS[f].label, code: r.code, message: r.message });
    });
    return { ok: errors.length === 0, values: values, errors: errors };
  }

  // Reasonableness notes, not errors. Takes parsed values; skips checks on blank optional fields.
  function planWarnings(v) {
    var warnings = [];
    if (v.oopLimit != null && v.deductible != null && v.deductible > v.oopLimit) {
      warnings.push('The deductible is higher than the out-of-pocket limit. Check both values.');
    }
    if (v.low > v.moderate) {
      warnings.push('The low use estimate is higher than the moderate use estimate. Usually it is lower. Check both amounts.');
    }
    if (v.moderate > v.high) {
      warnings.push('The moderate use estimate is higher than the high use estimate. Usually it is lower. Check both amounts.');
    }
    if (v.oopLimit != null) {
      SCENARIOS.forEach(function (s) {
        if (v[s] > v.oopLimit) {
          warnings.push('The ' + s + ' use estimate is above the out-of-pocket limit. That is possible only for costs ' +
            'that do not count toward the limit, such as noncovered or out-of-network care.');
        }
      });
    }
    return warnings;
  }

  function comparePlans(a, b) {
    var va = validatePlan(a), vb = validatePlan(b);
    if (!va.ok || !vb.ok) {
      var tag = function (key) { return function (e) { e.plan = key; return e; }; };
      return { ok: false, errors: va.errors.map(tag('a')).concat(vb.errors.map(tag('b'))) };
    }
    var A = va.values, B = vb.values, scenarios = {};
    SCENARIOS.forEach(function (s) {
      var ta = annualTotal(A.monthlyPremium, A[s]);
      var tb = annualTotal(B.monthlyPremium, B[s]);
      scenarios[s] = {
        a: { premium: annualPremium(A.monthlyPremium), outOfPocket: A[s], total: ta },
        b: { premium: annualPremium(B.monthlyPremium), outOfPocket: B[s], total: tb },
        difference: Math.abs(cents(ta) - cents(tb)) / 100,
        lower: ta < tb ? 'a' : tb < ta ? 'b' : 'tie'
      };
    });
    return { ok: true, values: { a: A, b: B }, scenarios: scenarios, warnings: { a: planWarnings(A), b: planWarnings(B) } };
  }

  // The state the Reset button restores: default names, every amount blank (not zero).
  function blankPlan(key) {
    return { name: key === 'a' ? 'Plan A' : 'Plan B', monthlyPremium: '', deductible: '', oopLimit: '', low: '', moderate: '', high: '' };
  }

  // Hypothetical values only. The UI shows them with a visible "Sample data" label.
  var SAMPLE_PLANS = {
    a: { name: 'Sample Plan A', monthlyPremium: '320', deductible: '6000', oopLimit: '9200', low: '400', moderate: '3500', high: '9200' },
    b: { name: 'Sample Plan B', monthlyPremium: '510', deductible: '1500', oopLimit: '5000', low: '250', moderate: '1800', high: '5000' }
  };

  function formatMoney(n) {
    return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  var api = {
    SCENARIOS: SCENARIOS,
    FIELDS: FIELDS,
    MAX_AMOUNT: MAX_AMOUNT,
    SAMPLE_PLANS: SAMPLE_PLANS,
    parseAmount: parseAmount,
    annualPremium: annualPremium,
    annualTotal: annualTotal,
    validatePlan: validatePlan,
    planWarnings: planWarnings,
    comparePlans: comparePlans,
    blankPlan: blankPlan,
    formatMoney: formatMoney
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HCXCalc = api;
})(this);
