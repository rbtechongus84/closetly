const { chromium, devices } = require('/home/gustavo/projects/manatee-rh-mandy/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  await p.goto('http://localhost:8812/closetly/'); await p.getByPlaceholder('Your name').waitFor();
  await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0));
  await p.screenshot({ path: __dirname + '/01-welcome.png' }); await b.close();
})();
