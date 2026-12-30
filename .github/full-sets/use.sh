#!/usr/bin/env bash
set -euo pipefail
port=$1 tarball=$(realpath "$2")
cd "$port"
npm install --no-save --no-audit --no-fund "$tarball"
rm -rf {apps,packages}/*/node_modules/statosphere bench/node_modules/statosphere {apps,packages}/*/node_modules/.bin/stato* bench/node_modules/.bin/stato*
rm -rf node_modules/.cache {apps,packages}/*/node_modules/.cache packages/ui/test/site/node_modules/.cache
packed=$(mktemp -d)
tar xzf "$tarball" -C "$packed"
diff -r --exclude node_modules "$packed/package" node_modules/statosphere
others=$(find . -path ./node_modules/statosphere -prune -o -type d -path '*/node_modules/statosphere' -print)
if [ -n "$others" ]; then echo "another copy: $others"; exit 1; fi
echo "Every part of the port uses $(node -p "require('./node_modules/statosphere/package.json').version") of $tarball"
