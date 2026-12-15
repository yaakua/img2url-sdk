# Distribution notes

Use the [project source](https://github.com/yaakua/img2url-sdk) and [website](https://img2url.net/). Publish only tested artifacts built from the same revision. Verify the live Pro key flow and a public test image first.

## Chrome Web Store and Edge Add-ons

Img2URL Screenshot — Preview the visible tab, send the screenshot to the Img2URL upload form and confirm publication on the site. No API key or clipboard required.

Submit chromium.zip. Publish PRIVACY.md at a readable public URL before listing. Disclose screenshot content and the permission purposes documented there. Supply actual browser screenshots and store artwork. Review on a regular HTTPS tab, dismiss once to verify cancellation, then send a non-sensitive sample and verify the site awaits confirmation.

## Editors

Verify the VS Code publisher in vscode/package.json before submitting the VSIX. For Obsidian, publish manifest.json and main.js as individual release files tagged with the exact manifest version. Prepare the community entry from the manifest with repo yaakua/img2url-sdk. Test the desktop plugin in a clean vault before opening a submission.

## Registries and directories

Verify package ownership. Install the tarball and wheel in clean environments, exercise retries with the same operation key, then publish to npm and PyPI. Check both registry versions before enabling website install examples. Connect a disposable Notion page and verify one external image block.

Verify npm provenance and the mcpName field against server.json before submitting the npm-backed stdio server to the official MCP Registry. For Smithery and Glama, use the public source, license and README with the upload_image tool description. Do not offer hosted transport until the production endpoint is available. Never submit a live key in a listing.

## Rebuild and verify release files

From a clean checkout with Node 22+, Bun, Python, uv, zip and unzip:

    npm ci
    sh build.sh
    npm test
    python3 -m unittest discover python
    cp obsidian/main.js obsidian/manifest.json dist/
    npm pack --pack-destination dist
    uvx --from build pyproject-build --outdir "$PWD/dist" ./python
    uvx --from twine twine check --strict dist/*.whl dist/*.tar.gz
    (cd vscode && npm exec --yes --package=@vscode/vsce -- vsce package --no-dependencies -o ../dist/img2url.vsix)
    node verify-release.mjs
    (cd dist && shasum -a 256 -c SHA256SUMS)

Only the eight files listed in SHA256SUMS and the checksum file itself are release attachments. Keep browser evidence and previous versions separate. The browser icons are committed PNGs rendered from art/icon.svg.
