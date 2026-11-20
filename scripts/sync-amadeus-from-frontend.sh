#!/usr/bin/env bash
# Re-bundle Amadeus client code from naal-frontend into this backend (no secrets copied).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="$ROOT/naal-backend/src/services/amadeus"
mkdir -p "$OUT"
cd "$ROOT/naal-frontend"
npx --yes esbuild server/amadeus.ts server/fallback.ts server/travelpayouts.ts \
  --bundle --platform=node --format=cjs \
  --outdir="$OUT" \
  --out-extension:.js=.cjs.js
echo "Synced Amadeus modules into $OUT"
