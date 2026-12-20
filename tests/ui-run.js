'use strict';
// Runs tests/ui-check.html in headless Chrome against a throwaway local server. No npm dependencies.
// Usage: npm run test:ui   (set CHROME=/path/to/chrome if it isn't found)
const { execFile } = require('node:child_process');
const { start, findChrome } = require('./static-server.js');

const chrome = findChrome();
if (!chrome) { console.error('FAIL no Chrome/Chromium found. Set CHROME=/path/to/chrome.'); process.exit(2); }

start().then(({ server, base }) => {
  execFile(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', '--enable-logging=stderr', '--v=0', '--virtual-time-budget=30000', '--dump-dom', `${base}/tests/ui-check.html`],
    { timeout: 120000, maxBuffer: 1 << 24 }, (err, stdout, stderr) => {
      server.close();
      const m = /<pre id="result">([\s\S]*?)<\/pre>/.exec(stdout || '');
      const text = m ? m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'") : '';
      const totals = /(\d+) passed, (\d+) failed\s*$/.exec(text);
      // A crashed or unlaunched browser, or a page that never finished, is a failure. Never report the console check as PASS then.
      if (err || !totals || Number(totals[1]) === 0) {
        console.log(`${text}\nFAIL browser run did not complete${err ? `: ${err.message}` : ''}`);
        process.exit(1);
      }
      // Page errors from any frame (the app runs in iframes) show up in Chrome's console log.
      const consoleErrors = (stderr || '').split('\n').filter((l) => /CONSOLE/.test(l) && /Uncaught|Error/.test(l));
      console.log(`${text}\n${consoleErrors.length ? 'FAIL console errors:\n' + consoleErrors.join('\n') : 'PASS no console errors'}`);
      process.exit(Number(totals[2]) > 0 || consoleErrors.length ? 1 : 0);
    });
});
