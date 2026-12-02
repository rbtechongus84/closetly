const { chromium } = require('/home/gustavo/projects/manatee-rh-mandy/node_modules/playwright');
const http = require('http'), fs = require('fs');
const srv = http.createServer((q, s) => { s.setHeader('content-type','text/html'); s.end(fs.readFileSync(__dirname + '/index.html')); }).listen(8811);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('http://localhost:8811/');
  for (let i = 0; i < 120; i++) { const r = await p.evaluate(() => window.result); if (r !== 'running') { console.log(r); break; } await p.waitForTimeout(1000); }
  await p.screenshot({ path: __dirname + '/shot.png', fullPage: true });
  await b.close(); srv.close();
})();
