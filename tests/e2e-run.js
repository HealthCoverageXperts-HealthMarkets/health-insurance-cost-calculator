'use strict';
// End-to-end checks that need a browser driver, not just an in-page script:
// trusted keyboard input (Tab, Enter, Space, Escape), the dialog's Escape-to-cancel, the accessibility tree of the
// stacked mobile table, a real download opened from disk, print-to-PDF on Letter and A4, and an optional axe-core audit.
// Usage: npm run test:e2e        With axe-core:  AXE_PATH=/path/to/axe.min.js npm run test:e2e
// No npm dependencies. pdfinfo/pdftotext (poppler) are used for the PDF text checks when installed.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const { launch } = require('./cdp.js');

const results = [];
const check = (name, ok, detail) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || detail === undefined ? '' : `  (${detail})`}`);
const info = (line) => results.push(`INFO ${line}`);
const ACTIVE = "(e => !e || e === document.body ? 'body' : (e.dataset.action || e.id || e.tagName + ':' + e.textContent.trim().slice(0, 40)))(document.activeElement)";
const FOCUS_VISIBLE = "(e => { const s = getComputedStyle(e); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 || s.boxShadow !== 'none'; })(document.activeElement)";
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'hcx-e2e-'));
const has = (cmd) => spawnSync('which', [cmd]).status === 0;

async function tabUntil(page, target, max = 60) {
  const seen = []; const noRing = [];
  for (let i = 0; i < max; i++) {
    await page.key('Tab');
    const a = await page.eval(ACTIVE);
    seen.push(a);
    if (a !== 'body' && !(await page.eval(FOCUS_VISIBLE))) noRing.push(a);
    if (a === target) break;
  }
  return { seen, noRing, reached: seen[seen.length - 1] === target };
}
const val = (page, id) => page.eval(`document.getElementById('${id}').value`);
const step = (page) => page.eval("[...document.querySelectorAll('.hcx-step')].filter(s => !s.hidden).map(s => s.dataset.step).join()");

async function keyboardAndDialog(b) {
  const page = await b.newPage(`${b.base}/index.html`, { width: 1280, height: 900, label: 'keyboard' });
  let t = await tabUntil(page, 'start');
  check('keyboard: first Tab reaches the skip link', /Skip to the cost explorer/.test(t.seen[0]), t.seen[0]);
  check('keyboard: Tab reaches Start comparison, before Try sample information', t.reached && !t.seen.includes('sample'), t.seen.join(' > '));
  await page.key('Enter');
  check('keyboard: Enter on Start comparison opens Plan A and focuses its heading', (await step(page)) === '2' && (await page.eval(ACTIVE)) === 'hcx-step-2-h');

  t = await tabUntil(page, 'next');
  check('keyboard: Plan A fields come in reading order, then Continue', t.reached && t.seen.indexOf('hcx-a-name') < t.seen.indexOf('hcx-a-monthlyPremium') && t.seen.indexOf('hcx-a-high') < t.seen.indexOf('hcx-a-deductible'), t.seen.join(' > '));
  const allNoRing = [...t.noRing];
  await page.key('Enter');
  check('keyboard: Continue with blanks keeps you on Plan A and focuses the error summary', (await step(page)) === '2' && await page.eval("document.activeElement.classList.contains('hcx-error-summary')"));
  await page.key('Tab'); await page.key('Enter');
  check('keyboard: Enter on an error link moves focus to that field', (await page.eval(ACTIVE)) === 'hcx-a-monthlyPremium');
  await page.type('300');
  for (const [id, v] of [['hcx-a-low', '200'], ['hcx-a-moderate', '2,000'], ['hcx-a-high', '7000']]) { await tabUntil(page, id); await page.type(v); }
  t = await tabUntil(page, 'next');
  allNoRing.push(...t.noRing);
  await page.key('Tab');
  check('keyboard: Back comes after Continue in focus order', (await page.eval(ACTIVE)) === 'back');
  await page.key('Tab', { shift: true }); await page.key('Enter');
  check('keyboard: typed amounts accepted; Plan B opens with focus on its heading', (await step(page)) === '3' && (await page.eval(ACTIVE)) === 'hcx-step-3-h');
  for (const [id, v] of [['hcx-b-monthlyPremium', '450'], ['hcx-b-low', '100'], ['hcx-b-moderate', '1000'], ['hcx-b-high', '4000']]) { await tabUntil(page, id); await page.type(v); }
  t = await tabUntil(page, 'next'); allNoRing.push(...t.noRing);
  await page.key('Enter');
  check('keyboard: See results opens results with focus on the heading', (await step(page)) === '4' && (await page.eval(ACTIVE)) === 'hcx-step-4-h');
  const cards = await page.eval("document.getElementById('hcx-cards').textContent");
  check('keyboard-entered amounts give the expected totals', ['$3,800', '$5,500', '$5,600', '$6,400', '$10,600', '$9,400'].every((x) => cards.includes(x)), cards);
  const order = [];
  for (let i = 0; i < 5; i++) { await page.key('Tab'); order.push(await page.eval(ACTIVE)); }
  check('keyboard: after the results heading, focus goes Print, Download, Edit A, Edit B, Start over', order.join() === 'print,download,edit-a,edit-b,reset', order.join());
  await page.key('Tab');
  check('keyboard: the chart and table toggles come next', /SUMMARY:Show the chart/.test(await page.eval(ACTIVE)));
  const wasOpen = await page.eval("document.querySelector('[data-more]').open");
  await page.key('Enter');
  check('keyboard: Enter toggles the chart section (starts open on desktop)', wasOpen && !(await page.eval("document.querySelector('[data-more]').open")));
  await page.key('Tab', { shift: true }); // back to Start over

  await page.key('Enter');
  check('dialog: Start over opens a modal dialog with focus on Cancel', await page.eval("document.getElementById('hcx-confirm').open") && /Cancel/.test(await page.eval(ACTIVE)));
  await page.key('Escape');
  check('dialog: Escape closes it, keeps you on results and keeps every amount', !(await page.eval("document.getElementById('hcx-confirm').open")) && (await step(page)) === '4' && (await val(page, 'hcx-b-high')) === '4000');
  check('dialog: focus returns to Start over after Escape', (await page.eval(ACTIVE)) === 'reset', await page.eval(ACTIVE));

  await page.key('Tab', { shift: true }); await page.key('Tab', { shift: true }); // edit-a
  await page.key('Enter');
  t = await tabUntil(page, 'back'); await page.key('Enter');
  check('keyboard: Back from Plan A returns to the welcome step', (await step(page)) === '1');
  t = await tabUntil(page, 'sample'); await page.key('Enter');
  check('dialog: Try sample information over typed data asks first', await page.eval("document.getElementById('hcx-confirm').open"));
  await page.key('Escape');
  check('dialog: Escape cancels the sample; typed amounts kept', !(await page.eval("document.getElementById('hcx-confirm').open")) && (await step(page)) === '1' && (await val(page, 'hcx-a-monthlyPremium')) === '300');
  await page.key('Enter'); await page.key('Tab'); await page.key('Enter');
  check('dialog: Tab to the confirm button and Enter loads the sample', (await step(page)) === '2' && (await val(page, 'hcx-a-monthlyPremium')) === '320');
  check('keyboard: every focused control showed a visible focus ring', allNoRing.length === 0, allNoRing.join(', '));

  await page.eval("document.getElementById('hcx-text-size').focus()");
  await page.key('Space');
  check('keyboard: Space toggles Larger text', (await page.eval("document.getElementById('hcx-text-size').getAttribute('aria-pressed')")) === 'true');
  await page.close();
}

async function mobileTableSemantics(b) {
  const page = await b.newPage(`${b.base}/index.html`, { width: 375, height: 812, dpr: 2, label: 'ax-tree' });
  await page.eval("[...document.querySelectorAll('[data-action=sample]')][0].click(); document.querySelector('[data-step=\"2\"] [data-action=next]').click(); document.querySelector('[data-step=\"3\"] [data-action=next]').click(); document.querySelectorAll('[data-more]').forEach(d => d.open = true); 0");
  await page.wait(200);
  const stacked = await page.eval("getComputedStyle(document.querySelector('#hcx-table-body tr')).display");
  await page.send('Accessibility.enable');
  const { nodes } = await page.send('Accessibility.getFullAXTree');
  const live = nodes.filter((n) => !n.ignored);
  const role = (r) => live.filter((n) => n.role && n.role.value === r);
  const table = role('table');
  const rowheaders = role('rowheader').map((n) => n.name && n.name.value);
  check('a11y tree (375px, rows stacked as blocks): still one table named "Cost breakdown by level of care"', stacked === 'block' && table.length === 1 && /Cost breakdown by level of care/.test(table[0].name && table[0].name.value), `display ${stacked}, ${table.length} tables`);
  check('a11y tree: 7 rows, 5 column headers, 24 cells', role('row').length === 7 && role('columnheader').length === 5 && role('cell').length === 24, `${role('row').length} rows, ${role('columnheader').length} col headers, ${role('cell').length} cells`);
  check('a11y tree: every data row has a named row header (Low/Moderate/High use)', rowheaders.length === 6 && rowheaders.every((n) => /^(Low|Moderate|High) use$/.test(n)), rowheaders.join(', '));
  await page.close();
}

async function downloadAndPrint(b) {
  const page = await b.newPage(`${b.base}/index.html`, { width: 1280, height: 900, label: 'download' });
  await b.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT, eventsEnabled: true });
  await page.eval("document.querySelector('[data-action=sample]').click(); document.querySelector('[data-step=\"2\"] [data-action=next]').click(); document.querySelector('[data-step=\"3\"] [data-action=next]').click(); document.querySelector('[data-action=download]').focus(); 0");
  await page.key('Enter');
  const file = path.join(OUT, 'hcx-cost-comparison.html');
  for (let i = 0; i < 50 && !fs.existsSync(file); i++) await page.wait(100);
  check('download: pressing Download saves hcx-cost-comparison.html', fs.existsSync(file));
  if (!fs.existsSync(file)) { await page.close(); return; }
  const html = fs.readFileSync(file, 'utf8');
  check('download: file is a self-contained HTML page with no external resources', html.startsWith('<!DOCTYPE html>') && !/<(script|link|img)\b/i.test(html) && !/src=|url\(/.test(html), `${html.length} bytes`);
  await page.close();

  for (const width of [320, 375, 1024]) {
    const view = await b.newPage(null, { width, height: 700, dpr: width < 600 ? 2 : 1, label: `summary-${width}` });
    const requests = [];
    view.on((m) => { if (m.method === 'Network.requestWillBeSent' && !/^file:|^data:/.test(m.params.request.url)) requests.push(m.params.request.url); });
    await view.goto(`file://${file}`);
    const m = await view.eval("({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, text: document.body.innerText, minFont: Math.min(...[...document.querySelectorAll('p,td,th,li')].map(e => parseFloat(getComputedStyle(e).fontSize))) })");
    check(`downloaded file opened from disk at ${width}px: no sideways scrolling`, m.over <= 0, `${m.over}px too wide`);
    check(`downloaded file at ${width}px: sample label, totals and disclosures visible`, /Sample information/.test(m.text) && ['$4,240', '$11,120', 'Insurance plans available through HealthMarkets.', 'licensed HealthMarkets agent', 'federal Medicare program'].every((x) => m.text.includes(x)));
    check(`downloaded file at ${width}px: makes no network requests`, requests.length === 0, requests.join(', '));
    if (width === 1024) {
      check('downloaded file: smallest text is at least 14px', m.minFont >= 14, `${m.minFont}px`);
      for (const [paper, w, h] of [['Letter', 8.5, 11], ['A4', 8.27, 11.69]]) {
        const pdf = await view.send('Page.printToPDF', { paperWidth: w, paperHeight: h, printBackground: true, preferCSSPageSize: false });
        const out = path.join(OUT, `summary-${paper}.pdf`);
        fs.writeFileSync(out, Buffer.from(pdf.data, 'base64'));
        if (has('pdfinfo') && has('pdftotext')) {
          const pages = Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [out], { encoding: 'utf8' }))[1]);
          const text = execFileSync('pdftotext', ['-layout', out, '-'], { encoding: 'utf8' });
          // Each column's text must be present on the page: clipped tables would drop the right-hand Total column.
          const totals = ['$4,240', '$6,370', '$7,340', '$7,920', '$13,040', '$11,120'];
          check(`print to PDF (${paper}): ${pages} page(s), every total and every disclaimer is on the paper`, pages >= 1 && pages <= 3 && totals.every((x) => text.includes(x)) && ['Insurance plans available through HealthMarkets.', 'federal Medicare program', '12 × monthly premium'].every((x) => text.replace(/\s+/g, ' ').includes(x)), `${pages} pages`);
          const widest = Math.max(...text.split('\n').map((l) => l.length));
          info(`print to PDF (${paper}): saved ${out} (${pages} page(s), widest text line ${widest} chars)`);
        } else info(`print to PDF (${paper}): saved ${out}; install poppler (pdfinfo, pdftotext) for the text checks`);
      }
    }
    await view.close();
  }
}

async function axeAudit(b) {
  const axePath = process.env.AXE_PATH;
  if (!axePath || !fs.existsSync(axePath)) { info('axe-core audit skipped: set AXE_PATH=/path/to/axe.min.js (not a project dependency)'); return; }
  const axe = fs.readFileSync(axePath, 'utf8');
  const RESULTS = "document.querySelector('[data-action=sample]').click(); document.querySelector('[data-step=\"2\"] [data-action=next]').click(); document.querySelector('[data-step=\"3\"] [data-action=next]').click();";
  const states = [
    ['welcome', ''], ['plan A with errors', "document.querySelector('[data-action=start]').click(); document.querySelector('[data-step=\"2\"] [data-action=next]').click();"],
    ['plan B (sample)', "document.querySelector('[data-action=sample]').click(); document.querySelector('[data-step=\"2\"] [data-action=next]').click();"],
    ['results, chart and table open', RESULTS + " document.querySelectorAll('[data-more]').forEach(d => d.open = true); document.querySelectorAll('.hcx-help details').forEach(d => d.open = true);"],
    ['results, larger text', RESULTS + " document.getElementById('hcx-text-size').click();"],
    ['confirm dialog open', RESULTS + " document.querySelector('[data-action=reset]').click();"]
  ];
  let version = '';
  for (const width of [375, 1280]) {
    for (const [name, script] of states) {
      const page = await b.newPage(`${b.base}/index.html`, { width, height: 900, label: `axe ${name}` });
      if (script) await page.eval(script + ' 0');
      await page.wait(150);
      await page.eval(axe + '; 0');
      version = await page.eval('axe.version');
      const r = await page.eval(`axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }).then(r => ({
        v: r.violations.map(v => v.id + ' x' + v.nodes.length + ': ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' | ')),
        inc: r.incomplete.map(v => v.id + ' x' + v.nodes.length), passes: r.passes.length }))`);
      check(`axe ${version} WCAG 2.2 A/AA, ${width}px, ${name}: no violations (${r.passes} rules passed)`, r.v.length === 0, r.v.join('; '));
      if (r.inc.length) info(`axe ${width}px ${name}: needs manual review: ${r.inc.join(', ')}`);
      const bp = await page.eval("axe.run(document, { runOnly: { type: 'tag', values: ['best-practice'] } }).then(r => r.violations.map(v => v.id + ' x' + v.nodes.length))");
      if (bp.length) info(`axe ${width}px ${name}: best-practice notes: ${bp.join(', ')}`);
      await page.close();
    }
  }
}

(async () => {
  let b;
  try {
    b = await launch();
    await keyboardAndDialog(b);
    await mobileTableSemantics(b);
    await downloadAndPrint(b);
    await axeAudit(b);
  } catch (e) {
    results.push(`FAIL e2e run stopped: ${e.message}`);
  } finally { if (b) await b.close(); }
  if (!b) { console.log(results.join('\n') + '\nFAIL browser did not launch'); process.exit(1); }
  if (b.problems.length) results.push('FAIL console errors, exceptions or failed requests:\n' + b.problems.join('\n'));
  else results.push('PASS no console errors, exceptions or failed requests');
  const failed = results.filter((r) => r.startsWith('FAIL')).length;
  const passed = results.filter((r) => r.startsWith('PASS')).length;
  console.log(`${results.join('\n')}\n\n${passed} passed, ${failed} failed`);
  process.exit(failed || !passed ? 1 : 0);
})();
