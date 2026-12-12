#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
work=$(mktemp -d)
echo "一時領域 $work"
export OLD="$work/old" NODE_PATH="$work/node_modules" CHROME_BIN="${CHROME_BIN:-/usr/bin/chromium}"
export PATH="$NODE_PATH/.bin:$PATH"
sha=c4b4df3c376ae38802e681c641acd5de38215d7b
git clone https://github.com/Josh-Temple/Fragmenta.git "$OLD"
git -C "$OLD" checkout --detach "$sha"
test "$(git -C "$OLD" rev-parse HEAD)" = "$sha"
git -C "$OLD" diff --stat "$sha" origin/main > "$work/main.diff"
npm install --prefix "$work" node@22.24.0 playwright@1.66.0 cheerio@1.2.0
node -v
"$CHROME_BIN" --version
(
 cd "$OLD"
 npm ci
 npm run build
 node scripts/pattern-artifacts.cjs
 node scripts/pattern-manifest.cjs
) 2>&1 | tee "$work/build.log"
(cd "$OLD" && exec node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort) >"$work/server.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
curl --retry 10 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:4173/ -o /dev/null
kill -0 "$pid"
rc=0
for suite in browser-smoke glass-tilt-hydrated; do
 (cd "$OLD" && node "scripts/$suite.mjs") 2>&1 | tee "$work/$suite.log" || rc=1
done
for step in http browser actions extract verify; do
 node "scripts/inventory/$step.cjs" 2>&1 | tee "$work/$step.log" || rc=1
done
exit "$rc"
