#!/bin/sh
set -eu
mkdir -p dist
bun build.mjs
(cd chrome && zip -q ../dist/chromium.zip manifest.json popup.html popup.js)
(cd obsidian && zip -q ../dist/obsidian.zip manifest.json main.js)
