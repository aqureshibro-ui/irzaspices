#!/usr/bin/env python3
import sys
import os

# Read all args after --
args = sys.argv[1:]
# Find the -- separator
if '--' in args:
    sep_idx = args.index('--')
    user_args = args[sep_idx + 1:]
else:
    user_args = []

# The repo path is the last argument before -- or the only positional
# Actually git filter-branch passes the repo name as the last arg
if user_args:
    repo_path = user_args[0]
else:
    repo_path = '.'

print(f"Scrubbing README.md in: {repo_path}")

# Walk all commits and modify README.md
import subprocess
result = subprocess.run(
    ['git', 'filter-branch', '--force', '--tree-filter', 
     "find . -maxdepth 1 -name README.md -exec sed -i 's/REDACTED_LEGACY_PASSWORD/REDACTED/g' {} \\;",
     '--', 'HEAD'],
    capture_output=True, text=True, cwd=repo_path
)
print("STDOUT:", result.stdout)
print("STDERR:", result.stderr)