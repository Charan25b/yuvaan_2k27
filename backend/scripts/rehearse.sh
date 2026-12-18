#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
# Use a fresh migrated database. The import test verifies its name and empty tables.
node --import tsx --test tests/import/festival.test.mjs
npm run bootstrap:superadmin
export PREVIEW_ROOT="$(mktemp -d)"
export FRONTEND_URL="http://localhost:${REHEARSAL_GATEWAY_PORT:-3030}"
export PORT="${REHEARSAL_API_PORT:-8081}"
export HOST=127.0.0.1
node dist/server.js >"$PREVIEW_ROOT/api.log" &
api_pid=$!
node scripts/local-gateway.mjs &
gateway_pid=$!
cleanup() {
  kill "$api_pid" "$gateway_pid" 2>/dev/null || true
  wait "$api_pid" "$gateway_pid" 2>/dev/null || true
  rm -rf -- "$PREVIEW_ROOT"
}
trap cleanup EXIT
curl --fail --silent --retry 10 --retry-all-errors --retry-delay 1 --unix-socket "$PREVIEW_ROOT/publish.sock" http://localhost/status >/dev/null
curl --fail --silent --retry 10 --retry-all-errors --retry-delay 1 "$FRONTEND_URL/api/v1/health" >/dev/null
kill -0 "$api_pid" "$gateway_pid"
node --import tsx --test tests/preview/rehearsal.test.mjs
node --test tests/preview/navigation.test.mjs
node --import tsx --test tests/preview/contact.test.mjs
TEST_STREAM_RETENTION=1 node --import tsx --test tests/admin/live.test.mjs
node --import tsx --test tests/preview/publication.test.mjs
cp "$PREVIEW_ROOT/releases.json" "$PREVIEW_ROOT/known-good.json"
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -c \
  "UPDATE events SET \"registrationLabel\"='invalid label' WHERE id='fashion-show'"
if npm run publish:site; then exit 1; fi
jq -e '.phase == "failed"' "$PREVIEW_ROOT/publication.json"
cmp "$PREVIEW_ROOT/releases.json" "$PREVIEW_ROOT/known-good.json"
node --test tests/preview/navigation.test.mjs
git diff --exit-code HEAD -- ../frontend
test -z "$(git ls-files --others --exclude-standard -- ../frontend)"
test -z "$(git ls-files -- .env .preview ../.local)"
