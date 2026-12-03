// usage (dev server running): node render.cjs <outdir> [scale]
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2]; const scale = Number(process.argv[3] || 1);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  const grab = async () => p.$$eval('main svg[viewBox]', els => els.filter(e => e.viewBox.baseVal.width > 500).map(e => {
    const c = e.cloneNode(true); const v = e.viewBox.baseVal;
    c.setAttribute('width', v.width); c.setAttribute('height', v.height); c.removeAttribute('class');
    c.querySelectorAll('image').forEach(i => i.setAttribute('href', new URL(i.getAttribute('href'), location.href).href));
    return { w: v.width, h: v.height, svg: c.outerHTML };
  }));
  await p.goto('http://localhost:5173/'); await p.evaluate(() => document.fonts.ready);
  const covers = await grab();
  await p.click('text=LinkedIn banner'); await p.waitForTimeout(300);
  const banner = (await grab())[0];
  const fontsCss = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=Space+Grotesk:wght@400;500&display=swap">';
  const r = await b.newPage({ deviceScaleFactor: scale });
  const items = [['linkedin', banner], ...covers.map((c, i) => [`cover-0${i + 1}`, c])];
  for (const [name, it] of items) {
    await r.setViewportSize({ width: it.w, height: it.h });
    await r.setContent(`<html><head>${fontsCss}<style>body{margin:0}</style></head><body>${it.svg}</body></html>`, { waitUntil: 'networkidle' });
    await r.evaluate(() => document.fonts.ready); await r.waitForTimeout(200);
    await r.screenshot({ path: `${out}/${name}.png` });
  }
  await b.close(); console.log('ok', items.length);
})();
