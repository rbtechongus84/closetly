const { chromium, devices } = require('/home/gustavo/projects/manatee-rh-mandy/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  await p.goto('http://localhost:8812/closetly/'); await p.waitForTimeout(4000);
  await p.screenshot({ path: __dirname + '/welcome-v2.png' });
  const html = await p.evaluate(() => { const i = document.images[0]; return i.parentElement.outerHTML.slice(0, 600); });
  console.log(html); await b.close();
})();
