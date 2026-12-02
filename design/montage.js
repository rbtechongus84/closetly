const { chromium } = require('/home/gustavo/projects/manatee-rh-mandy/node_modules/playwright');
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const files = ['assets/icon.png','public/apple-touch-icon.png','assets/favicon.png','assets/logo.png','assets/splash-icon.png'];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 420 } });
  const imgs = files.map(f => `<figure><img src="data:image/png;base64,${fs.readFileSync(path.join(R,f)).toString('base64')}"><figcaption>${f}</figcaption></figure>`).join('');
  await p.setContent(`<body style="margin:0;display:flex;gap:16px;background:#ddd;font:12px sans-serif">${imgs}<style>img{width:230px;height:230px;object-fit:contain;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0/20px 20px}</style></body>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: '/tmp/claude-1000/-home-gustavo-projects/25005649-23d1-4ebc-918f-c28832841ad1/scratchpad/chk/montage.png' }); await b.close();
})();
