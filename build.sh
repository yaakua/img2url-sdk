#!/bin/sh
set -eu
mkdir -p dist
bun build.mjs
(cd chrome && zip -q ../dist/chromium.zip manifest.json popup.html popup.js icon16.png icon32.png icon48.png icon128.png)
(cd obsidian && zip -q ../dist/obsidian.zip manifest.json main.js)
