/*
 * HCX Insurance Cost Explorer: downloadable summary.
 * Builds a self-contained, printable HTML page (inline logo and styles, no external requests).
 * Pure function: browser (window.HCXSummary) and Node tests (require).
 */
(function (root) {
  'use strict';
  var C = root.HCXCalc || (typeof require === 'function' ? require('./calc.js') : null);

  // Same artwork as assets/hcx-logo-mark.svg (a test checks they match). Inlined so the file works offline.
  var LOGO_SVG = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path fill="#0065bd" d="M7 7h15l10 14-10 12L7 12a4 4 0 0 1 0-5Z"/><path fill="#009639" d="M42 7h15a4 4 0 0 1 0 5L42 33 32 21Z"/><path fill="#009fda" d="m22 31 10 12-10 14H7a4 4 0 0 1 0-5Z"/><path fill="#78be43" d="m42 31 15 21a4 4 0 0 1 0 5H42L32 43Z"/></svg>';
  var LABELS = { low: 'Low use', moderate: 'Moderate use', high: 'High use' };
  var SAMPLE_NOTES = {
    sample: '<strong>Sample information:</strong> hypothetical numbers, not real plans, quotes or prices.',
    'edited-sample': '<strong>Edited sample information:</strong> started from hypothetical sample numbers and then changed. Not real plans, quotes or prices.'
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
  }

  function verdict(sc, nameA, nameB) {
    if (sc.lower === 'tie') return 'Both plans have the same estimated cost';
    return (sc.lower === 'a' ? nameA : nameB) + ' has the lower estimated cost, by ' + C.formatMoney(sc.difference);
  }

  /*
   * r: a successful comparePlans() result. names: { a, b }.
   * opts: { sampleStatus: 'none' | 'sample' | 'edited-sample', date: Date }.
   */
  function buildSummaryHtml(r, names, opts) {
    var money = C.formatMoney;
    var opt = function (v) { return v == null ? 'Not entered' : money(v); };
    var date = (opts.date || new Date()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    var planRows = ['a', 'b'].map(function (k) {
      var v = r.values[k];
      return '<tr><th scope="row">' + esc(names[k]) + '</th><td data-label="Monthly premium">' + money(v.monthlyPremium) + '</td><td data-label="Annual premium">' + money(C.annualPremium(v.monthlyPremium)) +
        '</td><td data-label="Deductible">' + opt(v.deductible) + '</td><td data-label="Out-of-pocket limit">' + opt(v.oopLimit) + '</td></tr>';
    }).join('');

    var scenarioRows = C.SCENARIOS.map(function (s) {
      var sc = r.scenarios[s];
      return ['a', 'b'].map(function (k, i) {
        return '<tr' + (i ? '' : ' class="first"') + '><th scope="row">' + LABELS[s] + '</th><td data-label="Plan">' + esc(names[k]) + '</td><td data-label="Premiums">' + money(sc[k].premium) +
          '</td><td data-label="Out-of-pocket">' + money(sc[k].outOfPocket) + '</td><td data-label="Total"><strong>' + money(sc[k].total) + '</strong></td></tr>';
      }).join('') + '<tr class="verdict"><td colspan="5">' + esc(verdict(sc, names.a, names.b)) + '</td></tr>';
    }).join('');

    var warnings = r.warnings.a.map(function (w) { return names.a + ': ' + w; }).concat(r.warnings.b.map(function (w) { return names.b + ': ' + w; }));

    return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Cost comparison summary | HCX Insurance Cost Explorer</title><style>' +
      'body{margin:0;font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:#263746;background:#f7fbfd}' +
      '.page{max-width:820px;margin:0 auto;padding:28px 24px 40px;background:#fff}' +
      'header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px 16px;border-bottom:1px solid #d8e5ed;padding-bottom:16px}' +
      '.brand{display:inline-grid;grid-template-columns:auto auto;align-items:center;column-gap:8px;row-gap:4px;line-height:1}' +
      '.brand svg{width:44px;height:44px}.top{display:block;font-size:10px;letter-spacing:.07em;font-weight:600;color:#354d5e}' +
      '.name{display:block;font-size:26px;letter-spacing:-.075em;font-weight:750;color:#0065bd;margin-top:4px}.name i{font-style:normal;color:#009639}' +
      '.legal{grid-column:1/-1;font-size:10px;color:#536675}.app{font-size:12px;font-weight:600;color:#0065bd;background:#e8f5fb;padding:6px 12px;border-radius:100px;max-width:100%}' +
      'h1{font-weight:500;letter-spacing:-.04em;color:#0065bd;font-size:28px;line-height:1.2;margin:22px 0 4px}h2{font-weight:600;font-size:17px;margin:26px 0 8px}' +
      '.meta{color:#536675;margin:0}.sample{background:#f1fbea;border-left:4px solid #009639;padding:8px 12px;border-radius:6px;margin:14px 0 0}' +
      'table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{padding:7px 8px;border-bottom:1px solid #d8e5ed;text-align:right}' +
      'th:first-child,td:nth-child(2){text-align:left}thead th{background:#e8f5fb;color:#003c71;font-weight:650;text-align:right}thead th:first-child,thead th:nth-child(2){text-align:left}' +
      'tr.verdict td{color:#006a29;font-weight:600;text-align:left;border-bottom:2px solid #d8e5ed}td:nth-child(2){overflow-wrap:anywhere}.plans td:nth-child(2){text-align:right}tbody th{font-weight:600;color:#003c71}' +
      '.totals tbody tr:not(.first) th{color:transparent}' +
      '.note{font-size:15px;color:#4a5d6b}ul{padding-left:18px}footer{margin-top:28px;background:#003c71;color:#d6e6f2;padding:16px 18px;border-radius:12px;font-size:14px}' +
      'footer a{color:#fff}footer p{margin:0 0 6px}a{overflow-wrap:anywhere}' +
      // Narrow screens: each table row becomes a labeled block, so nothing scrolls sideways.
      '@media (max-width:600px){.page{padding:20px 14px 28px}h1{font-size:24px}thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
      'table,tbody,tr,th,td{display:block}tr{padding:8px 0;border-bottom:1px solid #d8e5ed}th,td{border:0;padding:2px 0;text-align:left!important}' +
      'td[data-label]::before{content:attr(data-label) ": ";color:#4a5d6b}.totals tbody tr:not(.first) th{display:none}tr.verdict td{padding-top:4px}}' +
      // Paper: fits Letter and A4 with normal margins; rows don't split across pages; brand colors keep printing.
      '@page{margin:12mm 14mm}@media print{body{background:#fff;font-size:11pt;line-height:1.4}.page{max-width:none;padding:0}header{padding-bottom:10px}th,td{padding:3px 6px}h1{font-size:22pt;margin-top:10px}.sample{margin-top:8px}h2{margin:16px 0 6px}.note{font-size:10pt}footer{font-size:9.5pt;margin-top:16px;padding:10px 14px}tr,footer,.sample{break-inside:avoid}h2{break-after:avoid}' +
      'footer,thead th,.sample,.app{-webkit-print-color-adjust:exact;print-color-adjust:exact}}' +
      '</style></head><body><div class="page">' +
      '<header><div class="brand">' + LOGO_SVG + '<span><span class="top">Health Coverage</span><span class="name">Xperts<i>.</i></span></span>' +
      '<span class="legal">Thrifty Insurance Services Inc.</span></div><span class="app">HCX Insurance Cost Explorer</span></header>' +
      '<h1>Health insurance cost comparison</h1><p class="meta">Created ' + esc(date) + ' · Educational estimate, not a quote</p>' +
      (SAMPLE_NOTES[opts.sampleStatus] ? '<p class="sample">' + SAMPLE_NOTES[opts.sampleStatus] + '</p>' : '') +
      '<h2>Plans</h2><table class="plans"><thead><tr><th scope="col">Plan</th><th scope="col">Monthly premium</th><th scope="col">Annual premium</th><th scope="col">Deductible</th><th scope="col">Out-of-pocket limit</th></tr></thead><tbody>' +
      planRows + '</tbody></table><p class="note">Deductible and out-of-pocket limit are shown for reference and are not added to the totals.</p>' +
      '<h2>Estimated annual totals</h2><table class="totals"><thead><tr><th scope="col">Usage</th><th scope="col">Plan</th><th scope="col">Premiums</th><th scope="col">Out-of-pocket</th><th scope="col">Total</th></tr></thead><tbody>' +
      scenarioRows + '</tbody></table><p class="note">Total = 12 × monthly premium + your estimated yearly out-of-pocket costs. ' +
      'The comparison is fair only if both plans cover the same people, the same 12 months and the same premium basis.</p>' +
      (warnings.length ? '<h2>Notes</h2><ul>' + warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="note">Premiums, noncovered services, out-of-network care and charges above the allowed amount do not count toward the out-of-pocket limit. ' +
      'This summary does not determine eligibility or actual premiums, does not recommend a plan and does not guarantee savings or approval. ' +
      'Definitions: <a href="https://www.healthcare.gov/glossary/">HealthCare.gov Glossary</a>.</p>' +
      '<footer><p><strong>Health Coverage Xperts</strong> · <a href="https://healthcoveragexperts.com/">healthcoveragexperts.com</a></p>' +
      '<p>Insurance plans available through HealthMarkets. Salman Mansoor is a licensed HealthMarkets agent. ' +
      '<a href="https://healthcoveragexperts.com/disclosures/">Licenses and disclosures</a></p>' +
      '<p>For educational purposes only. Not insurance advice, a quote or an offer of coverage. Not connected with or endorsed by the U.S. government, HealthCare.gov or the federal Medicare program. © ' + (opts.date || new Date()).getFullYear() + ' Thrifty Insurance Services Inc.</p></footer>' +
      '</div></body></html>\n';
  }

  var api = { LOGO_SVG: LOGO_SVG, SAMPLE_NOTES: SAMPLE_NOTES, buildSummaryHtml: buildSummaryHtml, verdict: verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HCXSummary = api;
})(this);
