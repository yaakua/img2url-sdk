# Img2URL tools

Upload an image to [img2url.net](https://img2url.net/) from Node, Python, an editor or an MCP client. Every uploaded image is accessible to anyone with its URL. Review images before sharing. The CLI and plugins send images to img2url.net only when invoked. Notion receives the external image URL and page ID when explicitly selected.

[Source](https://github.com/yaakua/img2url-sdk) · [Issues](https://github.com/yaakua/img2url-sdk/issues)

## Local installation

Use Node 22+, run `npm ci` then `npm test`. Install the generated tarball with `npm install -g ./dist/img2url-net-0.1.1.tgz`. Inject IMG2URL_KEY from your secret manager into the process environment. An active Pro account and a personal API key from the Developers page are required for API calls. Never put a key in client-side code, settings files, shared workspaces or prompts. The SDK targets the v1 multipart API. Live account access and hosted MCP availability need verification before release.

    img2url-net photo.jpg

    import {upload} from 'img2url-net'
    const {url, publicId, revision} = await upload('photo.png')

For a retry, pass the same operationKey in the second argument only for the same upload. A pending moderation result raises an error. Check your account before starting another upload.

## Notion integration

Connect a Notion integration with insert-content access to the target page, supply NOTION_TOKEN through your secret manager and run:

    img2url-net photo.jpg --notion PAGE_ID

The command prints the public link first. If Notion fails, pass the existing URL to appendToNotion(pageId, url) to retry without reuploading. This is a direct API integration for connected workspaces. It is not a Marketplace installation.

## MCP

Configure the local command img2url-mcp (or img2url-net --mcp) with IMG2URL_KEY inherited from a trusted environment. Use upload_image with imageBase64 (raw base64, max 10 MB decoded), format (jpeg, png, gif, webp, avif) and a unique operationKey. The tool cannot read arbitrary paths. Require confirmation before publishing. Never send the API key as a tool argument.

## Editor and browser integrations

Run sh build.sh with Bun and zip installed. For desktop editors launch the app with IMG2URL_KEY injected by a trusted launcher. Only use a trusted extension environment.

- VS Code: install the VSIX, open a note and run Img2URL: Upload Image and Insert Markdown. Select an image to publish it.
- Obsidian desktop: copy manifest.json and main.js into .obsidian/plugins/img2url-net in the vault. Enable the community plugin and invoke its upload command. Selecting a file publishes it.
- Chrome / Edge: load the chrome directory unpacked. Click the toolbar icon to preview the visible tab, then send it to the site. Keep the popup open until the new tab activates. Confirm the upload there. No developer key needed.
- Python: see python/README.md. Build with python3 -m pip wheel --no-deps ./python -w dist.

## Privacy

The screenshot stays local until you click Send. The scripting permission fills only the upload picker at https://img2url.net/ in a newly opened tab. No clipboard access or automatic publication. The editor integrations send selected files via HTTPS to img2url.net. The SDK does not save tokens, collect telemetry or retain local file history. Hosted files remain subject to the site's policies.
