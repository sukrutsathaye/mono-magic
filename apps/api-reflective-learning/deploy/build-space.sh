#!/usr/bin/env bash
# Assemble a self-contained Hugging Face Docker Space context for api-reflective-learning.
#
# Usage: apps/api-reflective-learning/deploy/build-space.sh [out-dir]
#   out-dir defaults to dist/hf-space/api-reflective-learning
#
# The context holds the Space Dockerfile and README (card metadata), requirements.txt
# exported from uv.lock without workspace members, and wheels of every workspace
# package the API imports. Run from anywhere inside the repository.
set -euo pipefail

ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
APP_DIR="$ROOT/apps/api-reflective-learning"
OUT="${1:-$ROOT/dist/hf-space/api-reflective-learning}"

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

cp "$APP_DIR/deploy/Dockerfile" "$APP_DIR/deploy/SPACE_README.md" "$OUT/"
mv "$OUT/SPACE_README.md" "$OUT/README.md"
echo "Space context ready in $OUT ($(ls "$OUT/wheels" | wc -l) workspace wheels)"
