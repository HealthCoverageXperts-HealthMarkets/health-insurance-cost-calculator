'use strict';
// Runs tests/ui-check.html in headless Chrome against a throwaway local server. No npm dependencies.
// Usage: npm run test:ui   (set CHROME=/path/to/chrome if it isn't found)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');

const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const chrome = process.env.CHROME || ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser']
  .find((c) => require('node:child_process').spawnSync('which', [c]).status === 0);
if (!chrome) { console.error('No Chrome/Chromium found. Set CHROME=/path/to/chrome.'); process.exit(2); }

const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }).end(body);
  });
});

server.listen(0, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${server.address().port}/tests/ui-check.html`;
  execFile(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', '--virtual-time-budget=10000', '--dump-dom', url],
    { timeout: 60000 }, (err, stdout) => {
      server.close();
      const m = /<pre id="result">([\s\S]*?)<\/pre>/.exec(stdout || '');
      const text = m ? m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"') : `No result. ${err || ''}`;
      console.log(text);
      process.exit(/FAIL|No result|running/.test(text) ? 1 : 0);
    });
});
