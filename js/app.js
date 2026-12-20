/*
 * HCX Insurance Cost Explorer v1.3.1: guided UI.
 * Math and validation: calc.js (window.HCXCalc). Summary document: summary.js (window.HCXSummary).
 * One form for all steps, so values survive Back and Edit without storing anything. Nothing is saved or sent.
 */
(function () {
  'use strict';
  var C = window.HCXCalc, S = window.HCXSummary;
  var root = document.querySelector('[data-hcx-app]');
  if (!root || !C || !S) return;

  var $ = function (sel) { return root.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
  var form = $('#hcx-form');
  var plans = { a: $('[data-plan="a"]'), b: $('[data-plan="b"]') };
  var LABELS = { low: 'Low use', moderate: 'Moderate use', high: 'High use' };
  var STEP_NAMES = { 1: 'Welcome', 2: 'Plan A', 3: 'Plan B', 4: 'Results' };
  var state = { step: 1, sample: 'none', touched: {}, result: null };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var money = C.formatMoney;
  function amountInputs(key) { return Array.prototype.slice.call((key ? plans[key] : form).querySelectorAll('.hcx-money input')); }
  function planName(key) { return plans[key].querySelector('[name="name"]').value.trim() || C.blankPlan(key).name; }
  function readPlan(key) {
    var plan = { name: planName(key) };
    Object.keys(C.FIELDS).forEach(function (f) { plan[f] = plans[key].querySelector('[name="' + f + '"]').value; });
    return plan;
  }

  // Each amount gets an error line placed between its hint and its input (read before the field).
  amountInputs().forEach(function (input) {
    var err = document.createElement('p');
    err.className = 'hcx-field-error';
    err.id = input.id + '-error';
    err.hidden = true;
    var wrap = input.closest('.hcx-money');
    wrap.parentNode.insertBefore(err, wrap);
    input.setAttribute('aria-describedby', input.id + '-hint');
  });

  /* ---------- Field errors ---------- */
  function fieldCheck(input) { return C.parseAmount(input.value, C.FIELDS[input.name].required); }

  function showFieldError(input) {
    var r = fieldCheck(input);
    var show = !r.ok && (state.touched[input.id] || input.value.trim() !== '');
    var err = document.getElementById(input.id + '-error');
    err.hidden = !show;
    err.textContent = show ? r.message : '';
    input.setAttribute('aria-invalid', String(show));
    input.setAttribute('aria-describedby', input.id + '-hint' + (show ? ' ' + err.id : ''));
    return show ? r.message : null;
  }

  function updateAnnual(key) {
    var r = C.parseAmount(plans[key].querySelector('[name="monthlyPremium"]').value, true);
    plans[key].querySelector('[data-out="annual"]').textContent = r.ok ? money(C.annualPremium(r.value)) : 'not entered yet';
  }

  function renderErrorSummary(key, focus) {
    var box = plans[key].closest('.hcx-step').querySelector('.hcx-error-summary');
    var items = [];
    amountInputs(key).forEach(function (input) {
      var msg = showFieldError(input);
      if (msg) items.push('<li><a href="#' + input.id + '">' + esc(C.FIELDS[input.name].label) + ': ' + esc(msg) + '</a></li>');
    });
    box.hidden = items.length === 0;
    box.innerHTML = items.length ? '<h3>Please check ' + (items.length === 1 ? '1 amount' : items.length + ' amounts') + '</h3><ul>' + items.join('') + '</ul>' : '';
    if (items.length && focus) box.focus();
    return items.length === 0;
  }

  function validatePlanStep(key) {
    amountInputs(key).forEach(function (input) { state.touched[input.id] = true; });
    return renderErrorSummary(key, true);
  }

  /* ---------- Steps ---------- */
  function goTo(step) {
    state.step = step;
    $$('.hcx-step').forEach(function (s) { s.hidden = Number(s.dataset.step) !== step; });
    $$('[data-step-marker]').forEach(function (li) {
      var n = Number(li.dataset.stepMarker);
      li.classList.toggle('is-done', n < step);
      li.classList.toggle('is-current', n === step);
      if (n === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.querySelector('.hcx-progress-num').textContent = n < step ? '✓' : String(n);
      li.querySelector('.hcx-progress-state').textContent = n < step ? ' (completed)' : n === step ? ' (current step)' : '';
    });
    $('#hcx-step-count').textContent = 'Step ' + step + ' of 4: ' + STEP_NAMES[step];
    renderSampleNote();
    if (step === 4) renderResults();
    // Chart and table start open when the app is wide, closed on phones and narrow columns; after that the user's choice is kept.
    if (step === 4 && !state.moreSet) { state.moreSet = true; $$('[data-more]').forEach(function (d) { d.open = root.clientWidth >= 900; }); }
    var heading = $('.hcx-step[data-step="' + step + '"] [tabindex="-1"]');
    root.scrollIntoView({ block: 'start' });
    heading.focus({ preventScroll: true });
  }

  function next() {
    if (state.step === 2) { if (validatePlanStep('a')) goTo(3); return; }
    if (state.step === 3) {
      if (!validatePlanStep('b')) return;
      if (!C.validatePlan(readPlan('a')).ok) { goTo(2); validatePlanStep('a'); return; }
      goTo(4);
    }
  }

  /* ---------- Sample status ---------- */
  var SAMPLE_TEXT = {
    sample: '<strong>Sample information:</strong> these are made-up numbers, not real plans, quotes or prices.',
    'edited-sample': '<strong>Edited sample information:</strong> this started from made-up sample numbers and has been changed. It is not a real plan, quote or price.'
  };
  function renderSampleNote() {
    var note = $('#hcx-sample-note');
    note.hidden = state.sample === 'none' || state.step === 1;
    note.innerHTML = SAMPLE_TEXT[state.sample] || '';
  }

  /* ---------- Results ---------- */
  function renderResults() {
    var a = readPlan('a'), b = readPlan('b');
    var r = C.comparePlans(a, b);
    state.result = r.ok ? { r: r, names: { a: a.name, b: b.name } } : null;
    if (!r.ok) return;

    var warnings = r.warnings.a.map(function (w) { return a.name + ': ' + w; }).concat(r.warnings.b.map(function (w) { return b.name + ': ' + w; }));
    $('#hcx-warnings').innerHTML = warnings.map(function (w) { return '<p class="hcx-msg hcx-msg--warn"><strong>Check this:</strong> ' + esc(w) + '</p>'; }).join('');

    var max = 0;
    C.SCENARIOS.forEach(function (s) { max = Math.max(max, r.scenarios[s].a.total, r.scenarios[s].b.total); });
    var pct = function (n) { return max ? (n / max * 100).toFixed(2) + '%' : '0'; };

    $('#hcx-cards').innerHTML = C.SCENARIOS.map(function (s) {
      var sc = r.scenarios[s];
      var badge = function (k) { return sc.lower === k ? ' <span class="hcx-badge">Lower</span>' : ''; };
      return '<article class="hcx-result hcx-card"><h3>' + LABELS[s] + '</h3><dl>' +
        '<div><dt>' + esc(a.name) + badge('a') + '</dt><dd>' + money(sc.a.total) + '</dd></div>' +
        '<div><dt>' + esc(b.name) + badge('b') + '</dt><dd>' + money(sc.b.total) + '</dd></div></dl>' +
        '<p class="hcx-verdict">' + esc(S.verdict(sc, a.name, b.name)) + '</p></article>';
    }).join('');

    $('#hcx-chart-bars').innerHTML = C.SCENARIOS.map(function (s) {
      var sc = r.scenarios[s];
      return '<div class="hcx-bars-group"><h3>' + LABELS[s] + '</h3>' + [['a', a.name], ['b', b.name]].map(function (p) {
        var d = sc[p[0]];
        return '<div class="hcx-bar-row"><div class="hcx-bar-label"><span>' + esc(p[1]) + '</span><span>' + money(d.total) + '</span></div>' +
          '<div class="hcx-bar"><span class="hcx-seg hcx-seg--premium" style="width:' + pct(d.premium) + '"></span>' +
          '<span class="hcx-seg hcx-seg--oop" style="width:' + pct(d.outOfPocket) + '"></span></div></div>';
      }).join('') + '</div>';
    }).join('');

    $('#hcx-table-body').innerHTML = C.SCENARIOS.map(function (s) {
      var sc = r.scenarios[s];
      return [['a', a.name], ['b', b.name]].map(function (p, i) {
        var d = sc[p[0]];
        // Explicit roles keep table semantics when narrow screens restyle rows as blocks; the repeated level is for screen readers only.
        return '<tr role="row"><th scope="row" role="rowheader"' + (i ? ' class="hcx-repeat"><span class="hcx-sr">' + LABELS[s] + '</span>' : '>' + LABELS[s]) + '</th>' +
          '<td role="cell" data-label="Plan">' + esc(p[1]) + '</td><td role="cell" data-label="Premiums">' + money(d.premium) +
          '</td><td role="cell" data-label="Care costs">' + money(d.outOfPocket) + '</td><td role="cell" data-label="Total"><strong>' + money(d.total) + '</strong></td></tr>';
      }).join('');
    }).join('');
  }

  /* ---------- Print and download: the same summary document ---------- */
  function summaryHtml() {
    return S.buildSummaryHtml(state.result.r, state.result.names, { sampleStatus: state.sample, date: new Date() });
  }
  // Exposed so tests (and a host site) can intercept output without opening a print dialog or saving a file.
  window.HCXApp = {
    print: function (html) {
      var frame = document.createElement('iframe');
      frame.title = 'Printable summary';
      frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
      frame.onload = function () {
        frame.contentWindow.focus();
        frame.contentWindow.print();
        setTimeout(function () { frame.remove(); }, 1000);
      };
      frame.srcdoc = html;
      document.body.appendChild(frame);
    },
    download: function (html) {
      var url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
      var link = document.createElement('a');
      link.href = url;
      link.download = 'hcx-cost-comparison.html';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 0);
    }
  };

  /* ---------- Confirmation dialog ---------- */
  var dialog = $('#hcx-confirm');
  function confirmAction(title, text, confirmLabel) {
    if (typeof dialog.showModal !== 'function') return Promise.resolve(window.confirm(title + '\n\n' + text));
    $('#hcx-confirm-h').textContent = title;
    $('#hcx-confirm-text').textContent = text;
    dialog.querySelector('[value="confirm"]').textContent = confirmLabel;
    dialog.returnValue = '';
    return new Promise(function (resolve) {
      pendingConfirm = resolve;
      dialog.showModal();
    });
  }
  var pendingConfirm = null;
  // Settle on the button click itself; the close event (Esc key) is the fallback, always as "cancel" unless confirmed.
  function settle(confirmed) {
    var resolve = pendingConfirm;
    pendingConfirm = null;
    if (dialog.open) dialog.close(confirmed ? 'confirm' : 'cancel');
    if (resolve) resolve(confirmed);
  }
  dialog.addEventListener('click', function (e) {
    var btn = e.target.closest('button[value]');
    if (btn) settle(btn.value === 'confirm');
  });
  dialog.addEventListener('close', function () { settle(false); });

  /* ---------- Data changes ---------- */
  function hasEnteredData() {
    return amountInputs().some(function (i) { return i.value.trim() !== ''; }) ||
      planName('a') !== C.blankPlan('a').name || planName('b') !== C.blankPlan('b').name;
  }

  function fill(values) {
    ['a', 'b'].forEach(function (k) {
      Object.keys(values[k]).forEach(function (n) { plans[k].querySelector('[name="' + n + '"]').value = values[k][n]; });
      updateAnnual(k);
    });
    state.touched = {};
    amountInputs().forEach(showFieldError);
    $$('.hcx-error-summary').forEach(function (b) { b.hidden = true; b.innerHTML = ''; });
  }

  function loadSample() {
    var go = function () { fill(C.SAMPLE_PLANS); state.sample = 'sample'; goTo(2); };
    if (!hasEnteredData()) { go(); return; }
    confirmAction('Replace your amounts with sample information?',
      'The sample uses made-up numbers. Anything you have typed for Plan A and Plan B will be replaced.', 'Replace with sample')
      .then(function (ok) { if (ok) go(); });
  }

  function startOver() {
    confirmAction('Start over?', 'This clears the amounts for both plans and takes you back to the start. Nothing is saved, so this cannot be undone.', 'Clear and start over')
      .then(function (ok) {
        if (!ok) return;
        fill({ a: C.blankPlan('a'), b: C.blankPlan('b') });
        state.sample = 'none';
        state.result = null;
        goTo(1);
      });
  }

  /* ---------- Events ---------- */
  form.addEventListener('submit', function (e) { e.preventDefault(); if (state.step === 2 || state.step === 3) next(); });
  form.addEventListener('input', function (e) {
    if (state.sample === 'sample') { state.sample = 'edited-sample'; renderSampleNote(); }
    var key = e.target.closest('[data-plan]') && e.target.closest('[data-plan]').dataset.plan;
    if (!key) return;
    if (e.target.name === 'monthlyPremium') updateAnnual(key);
    if (e.target.matches('.hcx-money input')) showFieldError(e.target);
    var box = plans[key].closest('.hcx-step').querySelector('.hcx-error-summary');
    if (!box.hidden) renderErrorSummary(key, false);
  });
  form.addEventListener('focusout', function (e) {
    if (e.target.matches('.hcx-money input')) { state.touched[e.target.id] = true; showFieldError(e.target); }
  });

  root.addEventListener('click', function (e) {
    var link = e.target.closest('.hcx-error-summary a');
    if (link) {
      e.preventDefault();
      var target = document.getElementById(link.getAttribute('href').slice(1));
      target.scrollIntoView({ block: 'center' });
      target.focus({ preventScroll: true });
      return;
    }
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var action = el.dataset.action;
    if (action === 'open-help') {
      e.preventDefault();
      var help = $('#hcx-help-estimate');
      help.open = true;
      help.querySelector('summary').focus();
      return;
    }
    if (action === 'start') goTo(2);
    else if (action === 'sample') loadSample();
    else if (action === 'back') goTo(state.step - 1);
    else if (action === 'next') next();
    else if (action === 'edit-a') goTo(2);
    else if (action === 'edit-b') goTo(3);
    else if (action === 'reset') startOver();
    else if (action === 'print' && state.result) window.HCXApp.print(summaryHtml());
    else if (action === 'download' && state.result) window.HCXApp.download(summaryHtml());
  });

  $('#hcx-text-size').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', String(on));
    root.classList.toggle('hcx-large-text', on);
  });

  // ?embed=1 (iframe use): hide the standalone header and footer so the host page keeps one of each. Disclosures stay inside the app.
  if (/[?&]embed=1\b/.test(window.location.search) && document.body.classList.contains('hcx-page')) document.body.classList.add('hcx-embedded');

  // Start on the welcome step without moving focus away from the top of the page.
  $$('.hcx-step').forEach(function (s) { s.hidden = s.dataset.step !== '1'; });
  $$('[data-step-marker]').forEach(function (li) {
    var first = li.dataset.stepMarker === '1';
    li.classList.toggle('is-current', first);
    if (first) li.setAttribute('aria-current', 'step');
    li.querySelector('.hcx-progress-state').textContent = first ? ' (current step)' : '';
  });
  $('#hcx-step-count').textContent = 'Step 1 of 4: Welcome';
})();
