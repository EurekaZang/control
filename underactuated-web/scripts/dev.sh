#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

echo "Starting development servers..."
npx turbo dev --filter=@underactuated/server --filter=@underactuated/frontend
