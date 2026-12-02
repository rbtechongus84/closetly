#!/usr/bin/env bash
# Rebuilds the web version and publishes it to https://rbtechongus84.github.io/closetly/
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist
npx expo export --platform web
# Show load errors on screen (helps debug on the iPhone, where there is no console)
python3 - <<'PY'
p = "dist/index.html"
t = open(p).read()
diag = """<script>(function(){function show(m){var d=document.getElementById('cl-err')||document.createElement('pre');d.id='cl-err';d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#fff3f3;color:#900;font:12px/1.4 monospace;padding:10px;border-radius:8px;white-space:pre-wrap;max-height:45vh;overflow:auto';d.textContent=(d.textContent?d.textContent+'\\n':'')+m;(document.body||document.documentElement).appendChild(d);}
window.addEventListener('error',function(e){show('Error: '+(e.message||(e.target&&(e.target.src||e.target.href))||'unknown'));},true);
window.addEventListener('unhandledrejection',function(e){show('Promise: '+(e.reason&&(e.reason.stack||e.reason.message)||e.reason));});
setTimeout(function(){var r=document.getElementById('root');if(!r||!r.children.length)show('App did not start after 8s. iOS '+((navigator.userAgent.match(/OS (\\d+_\\d+)/)||[])[1]||'?'));},8000);})();</script>"""
t = t.replace("<head>", "<head>" + diag, 1)
icons = ('<link rel="apple-touch-icon" href="/closetly/apple-touch-icon.png">'
         '<meta name="apple-mobile-web-app-title" content="Closetly">'
         '<meta name="apple-mobile-web-app-capable" content="yes">'
         '<meta name="mobile-web-app-capable" content="yes">'
         '<meta name="theme-color" content="#FBF6EF">')
t = t.replace("</head>", icons + "</head>", 1)
open(p, "w").write(t)
PY
cp dist/index.html dist/404.html   # lets deep links work on GitHub Pages
touch dist/.nojekyll               # serve the _expo folder
cd dist
git init -q -b gh-pages
git add -A
git -c user.name=rbtechongus84 -c user.email=231129325+rbtechongus84@users.noreply.github.com \
  commit -qm "deploy: web build"
git push -qf https://github.com/rbtechongus84/closetly.git gh-pages
rm -rf .git
echo "Published: https://rbtechongus84.github.io/closetly/ (live in about 1 minute)"
