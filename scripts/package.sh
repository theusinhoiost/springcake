#!/usr/bin/env bash
# Builds release/springcake.zip, the file attached to each GitHub release.
set -euo pipefail
cd "$(dirname "$0")/.."

npm run build
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/springcake" release
cp -r dist "$work/springcake/app"
cp scripts/start.mjs LICENSE "$work/springcake/"
cat > "$work/springcake/LEIA-ME.txt" <<TXT
SpringCake $(node -p "require('./package.json').version")

PT: Instale o Node.js 18+, abra um terminal nesta pasta e rode:  node start.mjs
    Depois acesse http://localhost:4173

EN: Install Node.js 18+, open a terminal in this folder and run:  node start.mjs
    Then open http://localhost:4173
TXT
rm -f release/springcake.zip
(cd "$work" && zip -qr - springcake) > release/springcake.zip
echo "release/springcake.zip"
