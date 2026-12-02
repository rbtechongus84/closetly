const { chromium } = require('/home/gustavo/projects/manatee-rh-mandy/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1700, height: 1100 } });
  await p.goto('file://' + __dirname + '/render.html');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  const shot = (sel, path, omit) => p.locator(sel).screenshot({ path, omitBackground: omit });
  await shot('#icon', 'icon-1024.png', false);
  await shot('#word', 'logo-horizontal.png', true);
  await shot('#stack', 'logo-stacked.png', true);
  await shot('#poster', 'logo-poster.png', false);
  await b.close();
})();
