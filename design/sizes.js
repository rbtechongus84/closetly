const { chromium } = require('/home/gustavo/projects/manatee-rh-mandy/node_modules/playwright');
const path = require('path');
const fs = require('fs');
const mime = f => f.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
const dataUrl = f => `data:${mime(f)};base64,${fs.readFileSync(path.join(__dirname, f)).toString('base64')}`;
const D = __dirname, ROOT = path.join(D, '..');
const jobs = [
  ['icon-1024.png', 1024, 1024, 'assets/icon.png', false],
  ['icon-1024.png', 180, 180, 'public/apple-touch-icon.png', false],
  ['icon-1024.png', 192, 192, 'public/icon-192.png', false],
  ['icon-1024.png', 512, 512, 'public/icon-512.png', false],
  ['icon-1024.png', 48, 48, 'assets/favicon.png', false],
  ['logo-stacked.png', 600, 600, 'assets/logo.png', true],
  ['mark.svg', 400, 400, 'assets/splash-icon.png', true],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [src, w, h, out, transparent] of jobs) {
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<html><body style="margin:0;background:transparent"><img id="i" src="${dataUrl(src)}" style="display:block;width:${w}px;height:${h}px"></body></html>`);
    await p.waitForFunction(() => { const i = document.getElementById('i'); return i.complete && i.naturalWidth > 0; });
    await p.locator('#i').screenshot({ path: path.join(ROOT, out), omitBackground: transparent });
  }
  await b.close();
})();
