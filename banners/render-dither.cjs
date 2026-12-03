// usage (dev server running): node render-dither.cjs <outdir> [scale]
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2]; const scale = Number(process.argv[3] || 1);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2100, height: 1400 }, deviceScaleFactor: scale });
  const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.goto('http://localhost:5173/?kit=dither', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => [...document.querySelectorAll('canvas[data-dither]')].every(c => c.dataset.ready), null, { timeout: 20000 });
  await p.waitForTimeout(2500);
  for (const el of await p.$$('[data-shot]')) await el.screenshot({ path: `${out}/${await el.getAttribute('data-shot')}.png` });
  if (errors.length) console.log('errors:', errors.slice(0, 5));
  await b.close(); console.log('ok');
})();
