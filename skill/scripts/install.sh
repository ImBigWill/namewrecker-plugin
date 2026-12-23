#!/usr/bin/env bash
# Namewrecker cross-agent local installer wrapper (no network calls).
set -euo pipefail

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)

if command -v node >/dev/null 2>&1; then
  exec node "$SCRIPT_DIR/install.mjs" "$@"
fi

echo "Node is unavailable. Copy the extracted namewrecker folder into your agent’s skills directory." >&2
exit 1
