#!/usr/bin/env bash
# Copy shared/motion-core.md into every skill, so each skill folder works on its own.
set -euo pipefail
cd "$(dirname "$0")/.."
for skill in skills/*/; do
  cp shared/motion-core.md "${skill}references/motion-core.md"
  echo "synced ${skill}references/motion-core.md"
done
