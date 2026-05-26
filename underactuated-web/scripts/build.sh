#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

echo "Building packages..."
npx turbo build --filter=@underactuated/shared --filter=@underactuated/build

echo "Running content build..."
node packages/build/dist/index.js all

echo "Building frontend..."
npx turbo build --filter=@underactuated/frontend

echo "Build complete! Output in data/ and packages/frontend/dist/"
