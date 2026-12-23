#!/usr/bin/env bash
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
work="$(mktemp -d)"
server=""
cleanup() {
    if [[ -n "$server" ]]; then
        kill "$server" 2>/dev/null || true
        wait "$server" || true
    fi
    rm -rf "$work"
}
trap cleanup EXIT

export STRAPI_TELEMETRY_DISABLED=true

(cd "$repo" && npm pack --pack-destination "$work")
mv "$work"/strapi-plugin-xquik-*.tgz "$work/strapi-plugin-xquik.tgz"
cd "$work"
npx --yes create-strapi-app@5.67.0 app --js --no-run --skip-cloud --skip-db \
    --no-example --no-git-init --use-npm --no-install --non-interactive
cd app
cp "$repo/scripts/strapi-smoke-app/package.json" "$repo/scripts/strapi-smoke-app/package-lock.json" .
npm ci --no-audit --no-fund
# The app pins koa-session 6, since 7 needs the vulnerable zod 3. Strapi's optional session middleware needs 7, so the app leaves it out.
grep -v strapi::session config/middlewares.js >../middlewares.js
mv ../middlewares.js config/middlewares.js
for part in controllers routes; do
    bun build "$repo/scripts/strapi-smoke-api/$part/xquik-smoke.ts" --target=node --format=cjs \
        --outfile "src/api/xquik-smoke/$part/xquik-smoke.js"
done

node --version
npm ls @strapi/strapi strapi-plugin-xquik --depth=0

./node_modules/.bin/strapi build
port="$(node -e 'const server = require("node:net").createServer().listen(0, "127.0.0.1", () => { console.log(server.address().port); server.close(); })')"
HOST=127.0.0.1 PORT="$port" ./node_modules/.bin/strapi start >"$work/server.log" 2>&1 &
server=$!

if ! bun "$repo/scripts/strapi-smoke.ts" "http://127.0.0.1:$port"; then
    tail -n 80 "$work/server.log" >&2
    exit 1
fi
