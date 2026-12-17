#!/bin/sh
set -e
cd "$(dirname "$0")"
rm -rf www && mkdir -p www
cp www_index.html www/index.html
npx esbuild src/main.js --bundle --minify --format=iife --target=chrome90 --outfile=www/app.js --loader:.woff2=file --loader:.woff=file --asset-names=fonts/[name]-[hash] --log-level=warning
du -sh www
