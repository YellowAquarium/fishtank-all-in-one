#!/bin/sh
# builds the window into dist/
set -e
rm -rf dist && mkdir -p dist/assets && cp web/index.html dist/ && cp web/*.css dist/assets/index.css
npx esbuild web/main.js --bundle --minify --format=esm --charset=utf8 --outfile=dist/assets/index.js
