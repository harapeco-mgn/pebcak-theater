#!/bin/sh
set -e
if [ ! -f node_modules/.bin/next ]; then
  echo ">>> Installing dependencies..."
  npm ci
fi
exec "$@"
