'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/calc.js');

// A complete, valid plan; override any field.
const plan = (o = {}) => ({ name: 'P', monthlyPremium: '300', deductible: '', oopLimit: '', low: '500', moderate: '3000', high: '9000', ...o });
const codes = (r) => r.errors.map((e) => `${e.plan}.${e.field}:${e.code}`);

test('strict currency parsing accepts well-formed amounts', () => {
  const ok = { '0': 0, '0.00': 0, '1200': 1200, '1,200': 1200, '$1,200.50': 1200.5, '$ 99.9': 99.9, ' 1,234,567 ': NaN, '1000000': 1e6 };
  for (const [input, want] of Object.entries(ok)) {
    const r = C.parseAmount(input, true);
    if (Number.isNaN(want)) assert.equal(r.code, 'range', input);
    else assert.deepEqual(r, { ok: true, value: want }, input);
  }
});

test('malformed currency is rejected as format errors', () => {
  for (const bad of ['abc', '1.2.3', '12.345', '1,23', '12,34,567', '1,2345', ',100', '100,', '.5', '1e5', 'Infinity', 'NaN', '0x10', '$$5', '5$', '1 000', '--5', '+5']) {
    const r = C.parseAmount(bad, true);
    assert.equal(r.ok, false, bad);
    assert.equal(r.code, 'format', bad);
    assert.match(r.message, /dollar amount/);
  }
});

test('negative amounts get their own message', () => {
  for (const neg of ['-5', '$-1,200', '-0.01']) assert.equal(C.parseAmount(neg, true).code, 'negative', neg);
  assert.equal(C.parseAmount(-1, true).code, 'negative');
});

test('extreme and non-finite values are rejected', () => {
  assert.equal(C.parseAmount('1000000.01', true).code, 'range');
  assert.equal(C.parseAmount('99999999999999999999999', true).code, 'range');
  assert.equal(C.parseAmount('9'.repeat(400), true).code, 'format', 'overflows to Infinity');
  assert.equal(C.parseAmount(Infinity, true).code, 'format');
  assert.equal(C.parseAmount(NaN, true).code, 'format');
  assert.equal(C.parseAmount(Number.MAX_SAFE_INTEGER, true).code, 'range');
  // Largest allowed inputs still give exact cents.
  assert.equal(C.annualTotal(C.MAX_AMOUNT, C.MAX_AMOUNT), 13000000);
});

test('blank required fields are errors, never treated as zero', () => {
  assert.equal(C.parseAmount('', true).code, 'required');
  assert.equal(C.parseAmount('   ', true).code, 'required');
  assert.equal(C.parseAmount(undefined, true).code, 'required');
  const r = C.comparePlans(plan({ monthlyPremium: '' }), plan({ moderate: '' }));
  assert.equal(r.ok, false);
  assert.deepEqual(codes(r), ['a.monthlyPremium:required', 'b.moderate:required']);
  assert.equal(r.scenarios, undefined, 'no comparison while incomplete');
});

test('deductible and out-of-pocket limit are optional', () => {
  assert.deepEqual(C.parseAmount('', false), { ok: true, value: null });
  const r = C.comparePlans(plan(), plan());
  assert.ok(r.ok);
  assert.equal(r.values.a.deductible, null);
  assert.deepEqual(r.warnings.a, [], 'no warnings from blank optional fields');
  // Optional fields are still validated when filled in.
  assert.deepEqual(codes(C.comparePlans(plan({ deductible: 'abc' }), plan({ oopLimit: '-1' }))), ['a.deductible:format', 'b.oopLimit:negative']);
});

test('explicit zero entries are valid', () => {
  const zero = plan({ monthlyPremium: '0', low: '0', moderate: '0', high: '0', deductible: '0', oopLimit: '0' });
  const r = C.comparePlans(zero, zero);
  assert.ok(r.ok);
  for (const s of C.SCENARIOS) {
    assert.equal(r.scenarios[s].a.total, 0);
    assert.equal(r.scenarios[s].lower, 'tie');
  }
  assert.equal(C.comparePlans(plan({ monthlyPremium: '0' }), plan()).scenarios.low.lower, 'a', '$0 premium plan');
});

test('annual premium is 12 × monthly without float drift', () => {
  assert.equal(C.annualPremium(450), 5400);
  assert.equal(C.annualPremium(0.1), 1.2);
  assert.equal(C.annualPremium(333.33), 3999.96);
  assert.equal(C.annualTotal(199.99, 0.01), 2399.89);
});

test('deductible and out-of-pocket limit are never added to the total (no double counting)', () => {
  const r = C.comparePlans(plan({ deductible: '5000', oopLimit: '9000' }), plan());
  assert.ok(r.ok);
  assert.equal(r.scenarios.low.a.total, 3600 + 500);
  assert.equal(r.scenarios.high.a.total, 3600 + 9000);
  for (const s of C.SCENARIOS) {
    assert.equal(r.scenarios[s].a.total, r.scenarios[s].b.total);
    assert.equal(r.scenarios[s].difference, 0);
  }
});

test('comparePlans reports lower plan and difference per scenario', () => {
  const r = C.comparePlans(plan({ monthlyPremium: '250', low: '300', moderate: '4,000', high: '8,500' }),
    plan({ monthlyPremium: '$450', low: '150', moderate: '1500', high: '3500' }));
  assert.equal(r.scenarios.low.a.total, 3300);
  assert.equal(r.scenarios.low.b.total, 5550);
  assert.equal(r.scenarios.low.lower, 'a');
  assert.equal(r.scenarios.low.difference, 2250);
  assert.equal(r.scenarios.moderate.lower, 'b'); // 7000 vs 6900
  assert.equal(r.scenarios.moderate.difference, 100);
  assert.equal(r.scenarios.high.lower, 'b'); // 11500 vs 8900
  assert.equal(r.scenarios.high.difference, 2600);
});

test('warnings: estimate above limit and deductible above limit', () => {
  const w = C.planWarnings({ deductible: 10000, oopLimit: 9000, low: 0, moderate: 0, high: 9500 });
  assert.equal(w.length, 2);
  assert.match(w[0], /deductible is higher/);
  assert.match(w[1], /high use estimate is above/);
});

test('reset state: blank amounts, default names, comparison disabled', () => {
  const a = C.blankPlan('a'), b = C.blankPlan('b');
  assert.equal(a.name, 'Plan A');
  assert.equal(b.name, 'Plan B');
  for (const f of Object.keys(C.FIELDS)) assert.equal(a[f], '', `${f} is blank, not 0`);
  const r = C.comparePlans(a, b);
  assert.equal(r.ok, false);
  // Only the 4 required fields per plan are flagged; optional ones are not.
  assert.deepEqual(codes(r), ['a.monthlyPremium', 'a.low', 'a.moderate', 'a.high', 'b.monthlyPremium', 'b.low', 'b.moderate', 'b.high'].map((f) => `${f}:required`));
  // Reset returns fresh objects, so editing one state never leaks into the next reset.
  a.low = '5';
  assert.equal(C.blankPlan('a').low, '');
});

test('sample data is complete and valid', () => {
  const r = C.comparePlans(C.SAMPLE_PLANS.a, C.SAMPLE_PLANS.b);
  assert.ok(r.ok);
  assert.match(C.SAMPLE_PLANS.a.name, /^Sample/);
  assert.deepEqual([r.scenarios.low.a.total, r.scenarios.moderate.a.total, r.scenarios.high.a.total], [4240, 7340, 13040]);
  assert.deepEqual([r.scenarios.low.b.total, r.scenarios.moderate.b.total, r.scenarios.high.b.total], [6370, 7920, 11120]);
});

test('warns when low, moderate and high estimates are out of order', () => {
  const v = (low, moderate, high) => C.planWarnings({ deductible: null, oopLimit: null, low, moderate, high });
  assert.deepEqual(v(100, 200, 300), []);
  assert.deepEqual(v(0, 0, 0), [], 'equal amounts are fine');
  assert.match(v(500, 200, 300)[0], /low use estimate is higher than the moderate/);
  assert.match(v(100, 400, 300)[0], /moderate use estimate is higher than the high/);
  assert.equal(v(900, 500, 100).length, 2);
  // Comes through comparePlans, without changing any totals.
  const r = C.comparePlans(plan({ low: '5000', moderate: '3000', high: '9000' }), plan());
  assert.equal(r.warnings.a.length, 1);
  assert.equal(r.scenarios.low.a.total, 3600 + 5000);
});

test('calculations are consistent: totals = premiums + out-of-pocket, difference = |A − B|, for random valid inputs', () => {
  let seed = 7;
  const rnd = (max) => { seed = (seed * 16807) % 2147483647; return Math.round((seed / 2147483647) * max * 100) / 100; };
  for (let i = 0; i < 500; i++) {
    const p = () => plan({ monthlyPremium: String(rnd(3000)), low: String(rnd(2000)), moderate: String(rnd(8000)), high: String(rnd(20000)) });
    const r = C.comparePlans(p(), p());
    for (const s of C.SCENARIOS) {
      const sc = r.scenarios[s];
      for (const k of ['a', 'b']) assert.equal(Math.round(sc[k].total * 100), Math.round(sc[k].premium * 100) + Math.round(sc[k].outOfPocket * 100));
      assert.equal(Math.round(sc.difference * 100), Math.abs(Math.round(sc.a.total * 100) - Math.round(sc.b.total * 100)));
      assert.equal(sc.lower, sc.a.total < sc.b.total ? 'a' : sc.b.total < sc.a.total ? 'b' : 'tie');
    }
  }
});

test('long plan names do not affect calculations', () => {
  const long = 'A'.repeat(40);
  const r = C.comparePlans(plan({ name: long }), plan({ name: long + ' (copy)' }));
  assert.ok(r.ok);
  assert.equal(r.scenarios.low.lower, 'tie');
});
