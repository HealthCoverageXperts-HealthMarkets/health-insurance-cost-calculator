/* HCX Insurance Cost Explorer: UI. All math lives in calc.js (window.HCXCalc). Nothing is stored or sent. */
(function () {
  'use strict';
  var C = window.HCXCalc;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var form = $('#form');
  var plans = { a: $('[data-plan="a"]'), b: $('[data-plan="b"]') };
  var LABELS = { low: 'Low use', moderate: 'Moderate use', high: 'High use' };
  var last = null; // last valid result, used by the download

  // Hypothetical values only. Shown with a visible "Sample data" label.
  var SAMPLE = {
    a: { name: 'Sample Plan A', monthlyPremium: 320, deductible: 6000, oopLimit: 9200, low: 400, moderate: 3500, high: 9200 },
    b: { name: 'Sample Plan B', monthlyPremium: 510, deductible: 1500, oopLimit: 5000, low: 250, moderate: 1800, high: 5000 }
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
  }
  var money = C.formatMoney;

  function readPlan(key) {
    var el = plans[key];
    var v = function (n) { return el.querySelector('[name="' + n + '"]').value; };
    return {
      name: v('name').trim() || (key === 'a' ? 'Plan A' : 'Plan B'),
      monthlyPremium: v('monthlyPremium'),
      deductible: v('deductible'),
      oopLimit: v('oopLimit'),
      oop: { low: v('low'), moderate: v('moderate'), high: v('high') }
    };
  }

  function hasInput() {
    return Array.prototype.some.call(form.querySelectorAll('.money input'), function (i) { return i.value.trim() !== ''; });
  }

  function markInvalid() {
    form.querySelectorAll('.money input').forEach(function (i) {
      var n = C.toNumber(i.value);
      i.setAttribute('aria-invalid', String(isNaN(n) || n < 0));
    });
  }

  function render() {
    markInvalid();
    var a = readPlan('a'), b = readPlan('b');
    ['a', 'b'].forEach(function (k) {
      var p = k === 'a' ? a : b;
      var n = C.toNumber(p.monthlyPremium);
      plans[k].querySelector('[data-out="annual"]').textContent = isNaN(n) || n < 0 ? '—' : money(C.annualPremium(n));
    });

    var msgs = $('#messages'), cards = $('#cards'), chart = $('#chart'), table = $('#table');
    last = null;
    $('#download').disabled = true;

    if (!hasInput()) {
      msgs.innerHTML = '<p class="msg empty">Enter a monthly premium and your out-of-pocket estimates, or load sample data.</p>';
      cards.innerHTML = chart.innerHTML = table.innerHTML = '';
      return;
    }

    var r = C.comparePlans(a, b);
    if (!r.ok) {
      msgs.innerHTML = r.errors.map(function (e) { return '<p class="msg error">' + esc(e) + '</p>'; }).join('');
      cards.innerHTML = chart.innerHTML = table.innerHTML = '';
      return;
    }

    last = { a: a, b: b, r: r };
    $('#download').disabled = false;
    msgs.innerHTML = r.warnings.a.concat(r.warnings.b).map(function (w) { return '<p class="msg warn">' + esc(w) + '</p>'; }).join('');

    var max = 0;
    C.SCENARIOS.forEach(function (s) { max = Math.max(max, r.scenarios[s].a.total, r.scenarios[s].b.total); });

    cards.innerHTML = C.SCENARIOS.map(function (s) {
      var sc = r.scenarios[s];
      return '<article class="card"><h3>' + LABELS[s] + '</h3><div class="totals">' +
        '<span>' + esc(a.name) + '<strong>' + money(sc.a.total) + '</strong></span>' +
        '<span>' + esc(b.name) + '<strong>' + money(sc.b.total) + '</strong></span></div>' +
        '<p class="verdict">' + esc(verdict(sc, a.name, b.name)) + '</p></article>';
    }).join('');

    chart.innerHTML = C.SCENARIOS.map(function (s) {
      var sc = r.scenarios[s];
      return '<div class="chart-group"><h3>' + LABELS[s] + '</h3>' + bar(a.name, sc.a, max) + bar(b.name, sc.b, max) + '</div>';
    }).join('');

    table.innerHTML = C.SCENARIOS.map(function (s) {
      var sc = r.scenarios[s];
      return row(LABELS[s], a.name, sc.a) + row('', b.name, sc.b);
    }).join('');
  }

  function verdict(sc, nameA, nameB) {
    if (sc.lower === 'tie') return 'Same estimated total';
    return (sc.lower === 'a' ? nameA : nameB) + ' is lower by ' + money(sc.difference);
  }

  function bar(name, d, max) {
    var pct = function (n) { return max ? (n / max * 100).toFixed(2) + '%' : '0'; };
    return '<div class="bar-row"><span class="name" title="' + esc(name) + '">' + esc(name) + '</span><span class="bar">' +
      '<span class="seg premium" style="width:' + pct(d.premium) + '" title="Premiums: ' + money(d.premium) + '"></span>' +
      '<span class="seg oop" style="width:' + pct(d.outOfPocket) + '" title="Out-of-pocket: ' + money(d.outOfPocket) + '"></span>' +
      '</span><span class="val">' + money(d.total) + '</span></div>';
  }

  function row(usage, name, d) {
    return '<tr><th scope="row">' + usage + '</th><td>' + esc(name) + '</td><td>' + money(d.premium) + '</td><td>' +
      money(d.outOfPocket) + '</td><td><strong>' + money(d.total) + '</strong></td></tr>';
  }

  function fill(values) {
    ['a', 'b'].forEach(function (k) {
      Object.keys(values[k]).forEach(function (n) { plans[k].querySelector('[name="' + n + '"]').value = values[k][n]; });
    });
  }

  function summaryText() {
    var a = last.a, b = last.b, r = last.r;
    var lines = [
      'HCX Insurance Cost Explorer: comparison summary',
      'Created ' + new Date().toLocaleDateString('en-US') + ' with a free educational tool from Health Coverage Xperts',
      'https://healthcoveragexperts.com/',
      $('#sample-note').hidden ? '' : 'NOTE: Includes sample data. Hypothetical numbers, not real plans or quotes.',
      '',
      'Formula: 12 x monthly premium + your estimated yearly out-of-pocket costs.',
      'Deductible and out-of-pocket limit are shown for reference and are not added to the totals.',
      ''
    ];
    [a, b].forEach(function (p) {
      lines.push(p.name + ': monthly premium ' + money(C.toNumber(p.monthlyPremium)) + ' (annual ' + money(C.annualPremium(p.monthlyPremium)) +
        '), deductible ' + money(C.toNumber(p.deductible)) + ', out-of-pocket limit ' + money(C.toNumber(p.oopLimit)));
    });
    lines.push('');
    C.SCENARIOS.forEach(function (s) {
      var sc = r.scenarios[s];
      lines.push(LABELS[s] + ':');
      lines.push('  ' + a.name + ': ' + money(sc.a.premium) + ' premiums + ' + money(sc.a.outOfPocket) + ' out-of-pocket = ' + money(sc.a.total));
      lines.push('  ' + b.name + ': ' + money(sc.b.premium) + ' premiums + ' + money(sc.b.outOfPocket) + ' out-of-pocket = ' + money(sc.b.total));
      lines.push('  ' + verdict(sc, a.name, b.name));
    });
    var warnings = r.warnings.a.concat(r.warnings.b);
    if (warnings.length) lines.push('', 'Notes:');
    warnings.forEach(function (w) { lines.push('  - ' + w); });
    lines.push('',
      'Premiums, noncovered services, out-of-network care and charges above the allowed amount do not count toward the out-of-pocket limit.',
      'Educational purposes only. This is not a quote, does not determine eligibility or actual premiums, does not',
      'recommend a plan and does not guarantee savings or approval. Definitions: https://www.healthcare.gov/glossary/',
      'Salman Mansoor is a licensed HealthMarkets agent. Insurance plans available through HealthMarkets.');
    return lines.join('\n');
  }

  form.addEventListener('input', render);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  $('#sample').addEventListener('click', function () {
    fill(SAMPLE);
    $('#sample-note').hidden = false;
    render();
  });

  $('#reset').addEventListener('click', function () {
    form.reset(); // restores the "Plan A" / "Plan B" default names and clears every amount
    $('#sample-note').hidden = true;
    render();
    plans.a.querySelector('[name="monthlyPremium"]').focus();
  });

  $('#download').addEventListener('click', function () {
    if (!last) return;
    var url = URL.createObjectURL(new Blob([summaryText()], { type: 'text/plain;charset=utf-8' }));
    var link = document.createElement('a');
    link.href = url;
    link.download = 'hcx-cost-comparison.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 0);
  });

  render();
})();
