const { chromium } = require('/home/gustavo/projects/manatee-rh-mandy/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('requestfailed', r => console.log('FAILED', r.url()));
  p.on('response', r => { if (r.status() >= 400) console.log(r.status(), r.url()); });
  await p.goto('http://localhost:8812/closetly/'); await p.waitForTimeout(3000);
  console.log(await p.evaluate(() => [...document.images].map(i => i.src + ' ' + i.naturalWidth).join('\n')));
  await b.close();
})();
