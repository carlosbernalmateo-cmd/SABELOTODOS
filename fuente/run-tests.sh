#!/bin/sh
# Compila los tests con esbuild (los .jsx se importan tal cual) y los ejecuta con node --test
set -e
cd "$(dirname "$0")"
node_modules/.bin/esbuild tests/logic.test.mjs --bundle --platform=node --format=esm --outfile=/tmp/logic.test.bundle.mjs --loader:.js=jsx --loader:.jsx=jsx --loader:.png=dataurl --loader:.webp=dataurl --log-level=error
node --no-warnings --test /tmp/logic.test.bundle.mjs
