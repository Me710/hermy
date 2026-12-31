#!/bin/bash
# Assemble l'archive à téléverser sur Hostinger (ou tout hébergeur Node).
# Sortie : deploy/hostinger/dist/hermy.zip
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
OUT="$HERE/dist"
STAGE="$OUT/stage"

rm -rf "$OUT"
mkdir -p "$STAGE"

cp "$HERE/server.js" "$HERE/package.json" "$STAGE/"
cp -R "$ROOT/static" "$STAGE/static"
mkdir -p "$STAGE/data"

cd "$STAGE"
zip -qr "$OUT/hermy.zip" . -x "data/*"
cd "$OUT"
rm -rf "$STAGE"

echo "archive prête : $OUT/hermy.zip"
du -h "$OUT/hermy.zip"
