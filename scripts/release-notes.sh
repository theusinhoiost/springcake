#!/usr/bin/env bash
# Prints the CHANGELOG section of the version in package.json; fails if there is none.
set -euo pipefail
cd "$(dirname "$0")/.."

version=$(node -p "require('./package.json').version")
notes=$(awk -v heading="## [$version]" '
  index($0, "## [") == 1 { inside = (index($0, heading) == 1); next }
  inside' CHANGELOG.md)

if [[ -z "${notes//[[:space:]]/}" ]]; then
  echo "CHANGELOG.md has no entry for $version" >&2
  exit 1
fi

cat <<TXT
## Download

Baixe o \`springcake.zip\` abaixo, extraia e rode \`node start.mjs\` dentro da pasta (Node.js 18+).
Download \`springcake.zip\` below, extract it, and run \`node start.mjs\` inside the folder (Node.js 18+).

$notes
TXT
