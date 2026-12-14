#!/bin/sh
# Рисует превью статей (1200×630) для соцсетей и поиска: assets/og/blog/<slug>.png.
# Запускать после добавления статьи: sh tools/blog-og.sh && node build.mjs
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP=$(mktemp -d); mkdir -p assets/og/blog
COVERS_DIR="$TMP" node build.mjs >/dev/null
for f in "$TMP"/*.html; do
  n=$(basename "$f" .html)
  "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --screenshot="$PWD/assets/og/blog/$n.png" "file://$f" >/dev/null 2>&1
  echo "✓ $n"
done
rm -r "$TMP"
