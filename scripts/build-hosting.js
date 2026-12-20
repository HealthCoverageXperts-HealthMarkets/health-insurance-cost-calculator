'use strict';
// Builds a clean hosting folder with only the files the live page needs: dist/hcx-insurance-cost-explorer/
// No tests, scripts, docs, Markdown, package files, .git or .claude. Fails if index.html (or a CSS file) points to a
// local file that is not in the folder, or if the folder holds a file the page never uses.
// Usage: npm run build:hosting      (this prepares files only; it does not deploy anything)
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist', 'hcx-insurance-cost-explorer');
const FILES = [
  'index.html', 'css/styles.css', 'js/calc.js', 'js/summary.js', 'js/app.js',
  'assets/hcx-brand.css', 'assets/hcx-logo-mark.svg', 'assets/favicon.svg', 'assets/favicon.ico', 'assets/apple-touch-icon.png',
  'assets/insurance-compare-hero.webp', 'assets/prepare-your-information.webp', 'assets/social-preview.jpg'
];

fs.rmSync(OUT, { recursive: true, force: true });
for (const f of FILES) {
  fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true });
  fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
}

// Every local reference must resolve inside the folder, and every copied file must be referenced.
const refs = new Set();
const html = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
for (const m of html.matchAll(/(?:src|href|content)="([^"#?:]+\.(?:css|js|svg|ico|png|webp|jpg))"/g)) refs.add(m[1]);
for (const css of FILES.filter((f) => f.endsWith('.css'))) {
  for (const m of fs.readFileSync(path.join(OUT, css), 'utf8').matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    if (!/^(data:|https?:)/.test(m[1])) refs.add(path.posix.join(path.posix.dirname(css), m[1]));
  }
}
const missing = [...refs].filter((r) => !fs.existsSync(path.join(OUT, r)));
const unused = FILES.filter((f) => f !== 'index.html' && !refs.has(f));
if (missing.length || unused.length) {
  console.error(`FAIL hosting folder. Missing: ${missing.join(', ') || 'none'}. Unused: ${unused.join(', ') || 'none'}`);
  process.exit(1);
}
const size = FILES.reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0);
console.log(`Built dist/hcx-insurance-cost-explorer/: ${FILES.length} files, ${(size / 1024).toFixed(0)} KB. All ${refs.size} local references resolve. Not deployed.`);
