#!/usr/bin/env bash
# Extracts release/springcake.zip and checks that it serves the app.
set -euo pipefail
cd "$(dirname "$0")/.."

port=${1:-4199}
work=$(mktemp -d)
unzip -q release/springcake.zip -d "$work"
node "$work/springcake/start.mjs" "$port" &
server=$!
trap 'kill "$server" 2>/dev/null || true; rm -rf "$work"' EXIT

get() { curl -fsS --retry 10 --retry-delay 1 --retry-connrefused "http://localhost:$port$1"; }
page=$(get /)
grep -q '<div id="root">' <<< "$page"
script=$(grep -o '/assets/[^"]*\.js' <<< "$page" | head -n 1)
get "$script" > /dev/null
kill -0 "$server"
echo "Package OK"
