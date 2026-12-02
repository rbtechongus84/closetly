const { chromium, devices } = require('/home/gustavo/projects/manatee-rh-mandy/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  p.on('response', r => { if (r.status() >= 400) console.log(r.status(), r.url()); });
  await p.goto('http://localhost:8812/closetly/'); await p.waitForTimeout(4000);
  console.log(await p.evaluate(() => [...document.images].map(i => i.src + ' ' + i.naturalWidth + ' ' + getComputedStyle(i).opacity).join('\n')));
  console.log(await p.evaluate(() => [...document.querySelectorAll('div')].filter(d => getComputedStyle(d).backgroundImage.includes('logo')).map(d => d.style.backgroundImage + ' ' + d.getBoundingClientRect().width).join('\n')));
  await p.screenshot({ path: __dirname + '/01-welcome.png' }); await b.close();
})();
