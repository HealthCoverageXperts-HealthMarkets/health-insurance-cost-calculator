'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/calc.js');

const plan = (o = {}) => ({
  name: o.name,
  monthlyPremium: o.monthlyPremium ?? 0,
  deductible: o.deductible ?? 0,
  oopLimit: o.oopLimit ?? 0,
  oop: { low: 0, moderate: 0, high: 0, ...o.oop }
});

test('toNumber parses currency text, blank as 0, junk as NaN', () => {
  assert.equal(C.toNumber('$1,250.50'), 1250.5);
  assert.equal(C.toNumber(''), 0);
  assert.equal(C.toNumber(' '), 0);
  assert.equal(C.toNumber('.5'), 0.5);
  assert.equal(C.toNumber(42), 42);
  assert.ok(Number.isNaN(C.toNumber('abc')));
  assert.ok(Number.isNaN(C.toNumber('1.2.3')));
});

test('annual premium is 12 × monthly without float drift', () => {
  assert.equal(C.annualPremium(450), 5400);
  assert.equal(C.annualPremium(0.1), 1.2);
  assert.equal(C.annualPremium('333.33'), 3999.96);
});

test('annual total = 12 × premium + out-of-pocket estimate', () => {
  assert.equal(C.annualTotal(450, 1200), 6600);
  assert.equal(C.annualTotal(0, 0), 0);
  assert.equal(C.annualTotal('199.99', '0.01'), 2399.89);
});

test('deductible and out-of-pocket limit are never added to the total (no double counting)', () => {
  const a = plan({ monthlyPremium: 300, deductible: 5000, oopLimit: 9000, oop: { low: 500, moderate: 3000, high: 9000 } });
  const b = plan({ monthlyPremium: 300, deductible: 0, oopLimit: 0, oop: { low: 500, moderate: 3000, high: 9000 } });
  const r = C.comparePlans(a, b);
  assert.ok(r.ok);
  assert.equal(r.scenarios.low.a.total, 3600 + 500);
  assert.equal(r.scenarios.high.a.total, 3600 + 9000);
  for (const s of C.SCENARIOS) {
    assert.equal(r.scenarios[s].a.total, r.scenarios[s].b.total);
    assert.equal(r.scenarios[s].lower, 'tie');
    assert.equal(r.scenarios[s].difference, 0);
  }
});

test('comparePlans reports lower plan and difference per scenario', () => {
  const a = plan({ monthlyPremium: 250, oop: { low: 300, moderate: 4000, high: 8500 } });
  const b = plan({ monthlyPremium: 450, oop: { low: 150, moderate: 1500, high: 3500 } });
  const r = C.comparePlans(a, b);
  assert.equal(r.scenarios.low.a.total, 3300);
  assert.equal(r.scenarios.low.b.total, 5550);
  assert.equal(r.scenarios.low.lower, 'a');
  assert.equal(r.scenarios.low.difference, 2250);
  assert.equal(r.scenarios.moderate.lower, 'b'); // 7000 vs 6900
  assert.equal(r.scenarios.moderate.difference, 100);
  assert.equal(r.scenarios.high.lower, 'b'); // 11500 vs 8900
  assert.equal(r.scenarios.high.difference, 2600);
});

test('invalid or negative input returns errors and no numbers', () => {
  const r = C.comparePlans(plan({ name: 'Silver', monthlyPremium: -1 }), plan({ oop: { low: 'abc' } }));
  assert.equal(r.ok, false);
  assert.deepEqual(r.errors, ['Silver: Monthly premium cannot be negative.', 'Plan B: The low usage estimate must be a number.']);
  assert.equal(r.scenarios, undefined);
});

test('warnings: estimate above limit and deductible above limit', () => {
  const w = C.planWarnings(plan({ deductible: 10000, oopLimit: 9000, oop: { high: 9500 } }));
  assert.equal(w.length, 2);
  assert.match(w[0], /deductible is higher/);
  assert.match(w[1], /high usage estimate is above/);
  assert.deepEqual(C.planWarnings(plan({ oop: { high: 50000 } })), [], 'no limit entered -> no warning');
});
