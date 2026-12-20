'use strict';
// Captures desktop and mobile screenshots of the real app (and the downloaded summary) into docs/screenshots/,
// and fails on console errors, uncaught exceptions or failed asset requests. No npm dependencies.
// Usage: npm run screenshots
const fs = require('node:fs');
const path = require('node:path');
const { launch } = require('../tests/cdp.js');

const OUT = path.join(__dirname, '..', 'docs', 'screenshots');
const RESULTS = "act('sample'); act('next'); act('next');";
const SHOTS = [
  // name, url, width, height, deviceScaleFactor, script run after load
  ['desktop-1280-welcome', 'index.html', 1280, 900, 1, ''],
  ['desktop-1280-plan-a-errors', 'index.html', 1280, 900, 1, "act('start'); act('next');"],
  ['desktop-1280-results', 'index.html', 1280, 900, 1, RESULTS],
  ['desktop-1024-plan-b', 'index.html', 1024, 800, 1, "act('sample'); act('next');"],
  ['tablet-768-results', 'index.html', 768, 1024, 1, RESULTS],
  ['mobile-375-welcome', 'index.html', 375, 812, 2, ''],
  ['mobile-375-plan-a', 'index.html', 375, 812, 2, "act('sample');"],
  ['mobile-375-results', 'index.html', 375, 812, 2, RESULTS],
  ['mobile-375-results-expanded', 'index.html', 375, 812, 2, RESULTS + " document.querySelectorAll('[data-more]').forEach(d => d.open = true);"],
  ['mobile-320-results-larger-text', 'index.html', 320, 640, 2, RESULTS + " document.getElementById('hcx-text-size').click();"],
  ['zoom-200-1280-results', 'index.html', 640, 450, 2, RESULTS],
  ['embed-mock-host-1024-results', 'tests/embed-mock.html', 1024, 900, 1, RESULTS],
  ['summary-mobile-320', 'index.html', 320, 640, 2, RESULTS + " SUMMARY"],
  ['summary-desktop-1024', 'index.html', 1024, 900, 1, RESULTS + " SUMMARY"]
];
const HELPERS = "function act(n){[...document.querySelectorAll('[data-action=\"'+n+'\"]')].find(b=>b.offsetParent).click();}";
// Replaces the page with the summary document the Download button produces, to photograph it at the same width.
const SUMMARY = "var html; window.HCXApp.download = h => html = h; act('download'); document.open(); document.write(html); document.close();";

async function main() {
  const b = await launch();
  fs.mkdirSync(OUT, { recursive: true });
  try {
    for (const [name, url, width, height, dpr, script] of SHOTS) {
      const page = await b.newPage(null, { width, height, dpr, label: name });
      await page.goto(`${b.base}/${url}`);
      if (/embed-mock/.test(url)) await page.eval('new Promise(r => { const t = setInterval(() => window.hcxReady && (clearInterval(t), r()), 20); })');
      if (script) await page.eval(`${HELPERS};${script.replace('SUMMARY', SUMMARY)}`);
      await page.wait(400);
      await page.eval('window.scrollTo(0,0); document.activeElement && document.activeElement.blur && document.activeElement.blur(); 0');
      const { cssContentSize } = await page.send('Page.getLayoutMetrics');
      const h = Math.ceil(cssContentSize.height);
      const shot = await page.send('Page.captureScreenshot', { format: 'webp', quality: 85, captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: 1 } });
      fs.writeFileSync(path.join(OUT, `${name}.webp`), Buffer.from(shot.data, 'base64'));
      console.log(`saved docs/screenshots/${name}.webp (${width}px, ${h}px tall)`);
      await page.close();
    }
  } finally { await b.close(); }
  if (b.problems.length) { console.error('Problems:\n' + b.problems.join('\n')); process.exit(1); }
  console.log('No console errors, exceptions or failed requests.');
}

main().catch((e) => { console.error(e); process.exit(1); });
