#!/usr/bin/env bash
# Assemble a self-contained VM deploy context for api-reflective-learning.
#
# Usage: apps/api-reflective-learning/deploy/build-space.sh [out-dir]
#   out-dir defaults to dist/deploy/api-reflective-learning
#
# The context holds the Dockerfile, docker-compose.yml and Caddyfile, requirements.txt
# exported from uv.lock without workspace members, and wheels of every workspace
# package the API imports. Run from anywhere inside the repository.
set -euo pipefail

ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
APP_DIR="$ROOT/apps/api-reflective-learning"
OUT="${1:-$ROOT/dist/deploy/api-reflective-learning}"

rm -rf "$OUT"
mkdir -p "$OUT/wheels"
cd "$ROOT"

uv export --package api-reflective-learning --no-dev --frozen --no-hashes \
  --no-emit-workspace --no-header --output-file "$OUT/requirements.txt" >/dev/null

# Workspace packages are the editable (-e ./...) lines of the full export.
uv export --package api-reflective-learning --no-dev --frozen --no-hashes --no-header \
  | sed -n 's#^-e \./##p' \
  | while read -r member; do
      uv build --quiet --wheel --out-dir "$OUT/wheels" "$member"
    done

cp "$APP_DIR/deploy/Dockerfile" "$APP_DIR/deploy/vm/docker-compose.yml" "$APP_DIR/deploy/vm/Caddyfile" "$OUT/"
echo "Deploy context ready in $OUT ($(ls "$OUT/wheels" | wc -l) workspace wheels)"
