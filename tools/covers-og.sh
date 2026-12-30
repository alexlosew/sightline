#!/bin/sh
# Рисует превью страницы Covers (1200×630) для ссылок: assets/og/covers-<язык>.png.
#   sh tools/covers-og.sh && node build.mjs
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP=$(mktemp -d)
COVERS_OG_DIR="$TMP" node build.mjs >/dev/null
for n in covers-en covers-ru; do
  "$CHROME" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files --virtual-time-budget=8000 --force-device-scale-factor=1 --window-size=1200,630 --screenshot="$PWD/assets/og/$n.png" "file://$TMP/$n.html" >/dev/null 2>&1
  echo "✓ $n"
done
rm -r "$TMP"
