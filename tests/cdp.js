'use strict';
// Minimal Chrome DevTools Protocol driver over Node's built-in WebSocket (Node 22+). No npm dependencies.
// Used by tests/e2e-run.js and scripts/screenshots.js.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { start, findChrome } = require('./static-server.js');

async function launch() {
  const chrome = findChrome();
  if (!chrome) throw new Error('No Chrome/Chromium found. Set CHROME=/path/to/chrome.');
  const { server, base } = await start();
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'hcx-cdp-'));
  const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank']);
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    proc.stderr.on('data', (d) => { buf += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf); if (m) resolve(m[1]); });
    proc.on('exit', (code) => reject(new Error(`Chrome exited (${code}) before DevTools started`)));
    setTimeout(() => reject(new Error('Chrome did not start within 20s')), 20000);
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.addEventListener('open', r, { once: true }); ws.addEventListener('error', j, { once: true }); });
  let id = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result); }
    else listeners.forEach((fn) => fn(msg));
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const msgId = ++id; pending.set(msgId, { resolve, reject });
    ws.send(JSON.stringify({ id: msgId, method, params, sessionId }));
  });
  const problems = [];

  // Opens a page at a given viewport. Console errors, exceptions and failed requests are collected in `problems`.
  async function newPage(url, { width = 1280, height = 900, dpr = 1, label = url } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const on = (fn) => { const f = (m) => m.sessionId === sessionId && fn(m); listeners.add(f); return () => listeners.delete(f); };
    on((m) => {
      if (m.method === 'Runtime.exceptionThrown') problems.push(`${label}: ${m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text}`);
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.push(`${label}: console.error ${m.params.args.map((a) => a.value).join(' ')}`);
      if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) problems.push(`${label}: ${m.params.response.status} ${m.params.response.url}`);
      if (m.method === 'Network.loadingFailed' && !m.params.canceled) problems.push(`${label}: failed ${m.params.errorText}`);
    });
    const ps = (method, params) => send(method, params, sessionId);
    await Promise.all(['Runtime.enable', 'Page.enable', 'Network.enable'].map((m) => ps(m)));
    await ps('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: width < 600 });
    const page = {
      send: ps, on,
      async goto(u) {
        const loaded = new Promise((r) => { const off = on((m) => { if (m.method === 'Page.loadEventFired') { off(); r(); } }); });
        await ps('Page.navigate', { url: u });
        await loaded;
        await page.wait(150);
      },
      async eval(expression) {
        const r = await ps('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw new Error(`eval failed: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
        return r.result.value;
      },
      wait: (ms) => new Promise((r) => setTimeout(r, ms)),
      // Trusted key events, as a real keyboard sends them.
      async key(name, { shift = false } = {}) {
        const k = { Tab: [9, 'Tab'], Enter: [13, 'Enter', '\r'], Escape: [27, 'Escape'], Space: [32, ' ', ' '] }[name];
        const base = { key: k[1], code: name === 'Space' ? 'Space' : name, windowsVirtualKeyCode: k[0], nativeVirtualKeyCode: k[0], modifiers: shift ? 8 : 0 };
        await ps('Input.dispatchKeyEvent', { type: 'keyDown', ...base, text: k[2] });
        await ps('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
        await page.wait(60);
      },
      type: (text) => ps('Input.insertText', { text }),
      close: () => send('Target.closeTarget', { targetId })
    };
    if (url) await page.goto(url);
    return page;
  }

  async function close() {
    try { ws.close(); } catch { /* already closed */ }
    proc.kill(); server.close();
    fs.rmSync(profile, { recursive: true, force: true });
  }
  return { base, send, newPage, problems, close };
}

module.exports = { launch };
