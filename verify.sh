#!/bin/sh
set -eu
python3 -m http.server 4273 --bind 127.0.0.1 -d dist >/dev/null 2>&1 &
pid=$!
trap 'kill "$pid"' EXIT
node screen.mjs
node welcome.mjs
node e2e.mjs
node conflict.mjs
node local.mjs
