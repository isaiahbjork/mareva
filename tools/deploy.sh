#!/bin/bash
# Builds site/ and publishes site/dist to the gh-pages branch of github.com/isaiahbjork/mareva as a normal commit.
# GitHub Pages serves gh-pages; main holds the source and is never touched here.
set -e
# case-study.mp4 at the site root is the README's case-study video, published on its own; the exclude keeps --delete from removing it.
REPO=isaiahbjork/mareva
ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT/site" && BASE=/mareva/ npx vite build >/dev/null
TMP=$(mktemp -d)
git clone -q --depth 1 --branch gh-pages "https://github.com/$REPO.git" "$TMP"
rsync -a --delete --exclude .git --exclude case-study.mp4 "$ROOT/site/dist/" "$TMP/"
touch "$TMP/.nojekyll"
cd "$TMP" && git add -A
if git diff --cached --quiet; then echo "gh-pages already up to date"; else git commit -qm "Publish site build" && git push -q origin gh-pages; fi
cd "$ROOT" && rm -rf "$TMP"
echo "https://isaiahbjork.github.io/${REPO#*/}/"
