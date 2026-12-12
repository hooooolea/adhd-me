#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist/fonts dist/vendor
cp index.html styles.css app.js sw.js config.js manifest.webmanifest \
   favicon-32.png apple-touch-icon.png pwa-192.png pwa-512.png pwa-maskable.png dist/
cp vendor/supabase.js dist/vendor/
cp -R fonts/. dist/fonts/
echo "built dist: $(du -sh dist | cut -f1)"
