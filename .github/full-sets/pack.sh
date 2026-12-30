#!/usr/bin/env bash
set -euo pipefail
sha=$1 out=$2
work=$(mktemp -d)
git clone --quiet --filter=blob:none https://github.com/eDonec/statosphere.git "$work"
cd "$work"
git checkout --quiet --detach "$sha"
npm ci --no-audit --no-fund
npm run build
mkdir -p "$out"
npm pack --pack-destination "$out"
mv "$out"/statosphere-*.tgz "$out/statosphere.tgz"
git rev-parse HEAD > "$out/commit"
