// make a realistic-ish test photo (jpeg) of a shirt on a textured background
const { chromium } = require('/home/gustavo/projects/manatee-rh-mandy/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const data = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 900; c.height = 1200; const x = c.getContext('2d');
    for (let i = 0; i < 900; i += 5) for (let j = 0; j < 1200; j += 5) { x.fillStyle = `hsl(28,25%,${66 + Math.random()*14}%)`; x.fillRect(i, j, 5, 5); }
    x.fillStyle = '#3F6FA8'; x.beginPath(); x.moveTo(300,220); x.lineTo(600,220); x.lineTo(810,390); x.lineTo(720,510); x.lineTo(645,450); x.lineTo(645,980); x.lineTo(255,980); x.lineTo(255,450); x.lineTo(180,510); x.lineTo(90,390); x.closePath(); x.fill();
    x.fillStyle = '#2d5588'; x.beginPath(); x.arc(450,220,70,0,Math.PI); x.fill();
    return c.toDataURL('image/jpeg', .9); });
  require('fs').writeFileSync(__dirname + '/shirt.jpg', Buffer.from(data.split(',')[1], 'base64'));
  await b.close();
})();
