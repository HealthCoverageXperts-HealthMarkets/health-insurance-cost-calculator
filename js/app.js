/* HCX Insurance Cost Explorer: UI (v1.1). All math and validation live in calc.js (window.HCXCalc). Nothing is stored or sent. */
(function () {
  'use strict';
  var C = window.HCXCalc;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var form = $('#form');
  var plans = { a: $('[data-plan="a"]'), b: $('[data-plan="b"]') };
  var LABELS = { low: 'Low use', moderate: 'Moderate use', high: 'High use' };
  var touched = {}; // input id -> true once the user has left the field
  var last = null;  // last valid result, used by the download

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
  }
  var money = C.formatMoney;
  function amountInputs() { return Array.prototype.slice.call(form.querySelectorAll('.money input')); }
  function planName(key) { return plans[key].querySelector('[name="name"]').value.trim() || C.blankPlan(key).name; }

  // Give every amount field an id and its own error line, linked with aria-describedby.
  amountInputs().forEach(function (input) {
    var key = input.closest('[data-plan]').dataset.plan;
    var label = input.closest('label');
    var wrap = document.createElement('div');
    var err = document.createElement('p');
    input.id = key + '-' + input.name;
    err.id = input.id + '-error';
    err.className = 'field-error';
    err.hidden = true;
    wrap.className = 'field';
    label.replaceWith(wrap);
    wrap.append(label, err);
    input.setAttribute('aria-describedby', err.id);
  });

  function readPlan(key) {
    var plan = { name: planName(key) };
    Object.keys(C.FIELDS).forEach(function (f) { plan[f] = plans[key].querySelector('[name="' + f + '"]').value; });
    return plan;
  }

  // Shows a field's error once it has been left or holds a bad value, so empty untouched fields stay quiet.
  function showFieldErrors() {
    var visible = [];
    amountInputs().forEach(function (input) {
      var r = C.parseAmount(input.value, C.FIELDS[input.name].required);
      var show = !r.ok && (touched[input.id] || input.value.trim() !== '');
      var err = document.getElementById(input.id + '-error');
      input.setAttribute('aria-invalid', String(show));
      err.hidden = !show;
      err.textContent = show ? r.message : '';
      if (show) visible.push({ input: input, message: r.message });
    });
    return visible;
  }

  function render() {
    var a = readPlan('a'), b = readPlan('b');
    ['a', 'b'].forEach(function (k) {
      var r = C.parseAmount(plans[k].querySelector('[name="monthlyPremium"]').value, true);
      plans[k].querySelector('[data-out="annual"]').textContent = r.ok ? money(C.annualPremium(r.value)) : '—';
    });

    var shown = showFieldErrors();
    var r = C.comparePlans(a, b);
    var status = $('#status'), msgs = $('#messages'), output = $('#output');
    last = r.ok ? { a: a, b: b, r: r } : null;
    $('#download').disabled = !r.ok;
    output.hidden = !r.ok;

    if (!r.ok) {
      var missing = r.errors.filter(function (e) { return e.code === 'required'; }).length;
      var bad = r.errors.length - missing;
      status.className = 'msg ' + (bad ? 'error' : 'empty');
      status.textContent = bad
        ? 'Fix ' + bad + ' amount' + (bad > 1 ? 's' : '') + ' to see the comparison.'
        : missing + ' required amount' + (missing > 1 ? 's' : '') + ' left to enter. Comparison and download unlock when every required field is filled in.';
      msgs.innerHTML = shown.length ? '<ul class="error-list">' + shown.map(function (s) {
        var key = s.input.id.charAt(0);
        return '<li><a href="#' + s.input.id + '">' + esc(planName(key)) + ', ' + esc(C.FIELDS[s.input.name].label) + ':</a> ' + esc(s.message) + '</li>';
      }).join('') + '</ul>' : '';
      return;
    }

    status.className = 'msg ok';
    status.textContent = 'Showing estimated annual totals for ' + a.name + ' and ' + b.name + '.';
    msgs.innerHTML = r.warnings.a.map(function (w) { return a.name + ': ' + w; })
      .concat(r.warnings.b.map(function (w) { return b.name + ': ' + w; }))
      .map(function (w) { return '<p class="msg warn">' + esc(w) + '</p>'; }).join('');

    var max = 0;
    C.SCENARIOS.forEach(function (s) { max = Math.max(max, r.scenarios[s].a.total, r.scenarios[s].b.total); });

    $('#cards').innerHTML = C.SCENARIOS.map(function (s) {
      var sc = r.scenarios[s];
      return '<article class="card"><h3>' + LABELS[s] + '</h3><div class="totals">' +
        '<span>' + esc(a.name) + '<strong>' + money(sc.a.total) + '</strong></span>' +
        '<span>' + esc(b.name) + '<strong>' + money(sc.b.total) + '</strong></span></div>' +
        '<p class="verdict">' + esc(verdict(sc, a.name, b.name)) + '</p></article>';
    }).join('');

    $('#chart').innerHTML = C.SCENARIOS.map(function (s) {
      var sc = r.scenarios[s];
      return '<div class="chart-group"><h3>' + LABELS[s] + '</h3>' + bar(a.name, sc.a, max) + bar(b.name, sc.b, max) + '</div>';
    }).join('');

    $('#table').innerHTML = C.SCENARIOS.map(function (s) {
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
    touched = {};
    render();
  }

  function summaryText() {
    var r = last.r, names = { a: last.a.name, b: last.b.name };
    var opt = function (v) { return v == null ? 'not entered' : money(v); };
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
    ['a', 'b'].forEach(function (k) {
      var v = r.values[k];
      lines.push(names[k] + ': monthly premium ' + money(v.monthlyPremium) + ' (annual ' + money(C.annualPremium(v.monthlyPremium)) +
        '), deductible ' + opt(v.deductible) + ', out-of-pocket limit ' + opt(v.oopLimit));
    });
    lines.push('');
    C.SCENARIOS.forEach(function (s) {
      var sc = r.scenarios[s];
      lines.push(LABELS[s] + ':');
      ['a', 'b'].forEach(function (k) {
        lines.push('  ' + names[k] + ': ' + money(sc[k].premium) + ' premiums + ' + money(sc[k].outOfPocket) + ' out-of-pocket = ' + money(sc[k].total));
      });
      lines.push('  ' + verdict(sc, names.a, names.b));
    });
    var warnings = r.warnings.a.map(function (w) { return names.a + ': ' + w; }).concat(r.warnings.b.map(function (w) { return names.b + ': ' + w; }));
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
  form.addEventListener('focusout', function (e) {
    if (e.target.matches('.money input')) { touched[e.target.id] = true; render(); }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  // Error list links move focus into the field, not just scroll to it.
  $('#messages').addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    e.preventDefault();
    document.getElementById(link.getAttribute('href').slice(1)).focus();
  });

  $('#sample').addEventListener('click', function () {
    fill(C.SAMPLE_PLANS);
    $('#sample-note').hidden = false;
  });

  $('#reset').addEventListener('click', function () {
    fill({ a: C.blankPlan('a'), b: C.blankPlan('b') });
    $('#sample-note').hidden = true;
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
