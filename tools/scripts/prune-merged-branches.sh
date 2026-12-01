#!/usr/bin/env bash
# Lists (default) or deletes (--apply) remote branches already fully merged into origin/main.
#
# Usage:
#   tools/scripts/prune-merged-branches.sh            # dry run: print merged branches
#   tools/scripts/prune-merged-branches.sh --apply    # delete them on origin
#
# Never touches main, dev, wip/* shadow refs, or the currently checked-out branch.
# Branches with any commit not in main are kept, so in-flight agent work is safe.
set -euo pipefail

remote="origin"
apply=false
[ "${1:-}" = "--apply" ] && apply=true

git fetch --quiet --prune "$remote" "+refs/heads/*:refs/remotes/$remote/*"
current="$(git rev-parse --abbrev-ref HEAD)"

mapfile -t merged < <(
  git for-each-ref --format='%(refname:strip=3)' "refs/remotes/$remote/" \
    --merged "$remote/main" |
    grep -vxE 'HEAD|main|dev' |
    grep -vE '^wip/' |
    grep -vxF "$current" || true
)

if [ "${#merged[@]}" -eq 0 ]; then
  echo "No merged branches to prune."
  exit 0
fi

printf 'Merged into %s/main (%d):\n' "$remote" "${#merged[@]}"
printf '  %s\n' "${merged[@]}"

if [ "$apply" = true ]; then
  git push "$remote" --delete "${merged[@]}"
  echo "Deleted ${#merged[@]} branch(es) on $remote."
else
  echo "Dry run. Re-run with --apply to delete them on $remote."
fi
