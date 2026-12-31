#!/usr/bin/env bash
# Scrub REDACTED_LEGACY_PASSWORD from all git history
cd "$1"
export REPO_PATH="."
git filter-branch --force --tree-filter '
  if [ -f README.md ]; then
    sed -i "s/REDACTED_LEGACY_PASSWORD/REDACTED/g" README.md
  fi
' -- --all