'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/calc.js');
const S = require('../js/summary.js');

const sample = () => C.comparePlans(C.SAMPLE_PLANS.a, C.SAMPLE_PLANS.b);
const build = (r, opts = {}) => S.buildSummaryHtml(r, { a: 'Sample Plan A', b: 'Sample Plan B' }, { sampleStatus: 'none', date: new Date(2026, 11, 20), ...opts });

test('inline summary logo matches the stored brand asset', () => {
  const file = fs.readFileSync(path.join(__dirname, '..', 'assets', 'hcx-logo-mark.svg'), 'utf8').trim();
  assert.equal(S.LOGO_SVG, file);
});

test('summary carries the brand hierarchy, totals and disclosures', () => {
  const html = build(sample());
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes(S.LOGO_SVG), 'logo');
  for (const text of ['Health Coverage', 'Xperts', 'Thrifty Insurance Services Inc.', 'HCX Insurance Cost Explorer',
    'Insurance plans available through HealthMarkets.', 'Salman Mansoor is a licensed HealthMarkets agent.',
    'does not determine eligibility', 'not added to the totals', 'December 20, 2026', 'same people, the same 12 months and the same premium basis']) {
    assert.ok(html.includes(text), text);
  }
  for (const total of ['$4,240', '$6,370', '$7,340', '$7,920', '$13,040', '$11,120']) assert.ok(html.includes(total), total);
  assert.ok(html.includes('Sample Plan B has the lower estimated cost, by $1,920'));
  assert.ok(!/\bbest\b|recommend(ed|s)? (plan|you)/i.test(html), 'never recommends a plan');
  assert.ok(!/independent/i.test(html), 'never calls HCX independent');
  assert.ok(!/<script|src=|@import|url\(/i.test(html), 'no scripts or external requests');
});

test('blank optional fields show as not entered; sample label only for sample data', () => {
  const r = C.comparePlans({ ...C.SAMPLE_PLANS.a, deductible: '' }, C.SAMPLE_PLANS.b);
  assert.ok(build(r).includes('Not entered'));
  assert.ok(!build(r).includes('Sample information'));
  assert.ok(build(r, { sampleStatus: 'sample' }).includes('<strong>Sample information:</strong>'));
  const edited = build(r, { sampleStatus: 'edited-sample' });
  assert.ok(edited.includes('<strong>Edited sample information:</strong>'));
  assert.ok(!edited.includes('<strong>Sample information:'));
});

test('plan names are escaped', () => {
  const html = S.buildSummaryHtml(sample(), { a: '<img src=x onerror=alert(1)>', b: 'B & "C"' }, { sampleStatus: 'none', date: new Date() });
  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('&#60;img'));
  assert.ok(html.includes('B &#38; &#34;C&#34;'));
});
