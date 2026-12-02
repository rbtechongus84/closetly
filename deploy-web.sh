#!/usr/bin/env bash
# Rebuilds the web version and publishes it to https://rbtechongus84.github.io/closetly/
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist
npx expo export --platform web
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
