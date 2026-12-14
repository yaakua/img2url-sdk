// obsidian/source.js
var import_obsidian = require("obsidian");

// index.js
var import_promises = require("node:fs/promises");
var import_node_path = require("node:path");
var import_node_crypto = require("node:crypto");
var types = { png: "png", jpg: "jpeg", jpeg: "jpeg", webp: "webp", avif: "avif", gif: "gif" };
async function request(url, token, init = {}) {
  if (!token)
    throw Error("Missing API token");
  const res = await fetch(url, { ...init, redirect: "error", signal: AbortSignal.timeout(90000), headers: { ...init.headers, Authorization: "Bearer " + token } });
  if (!res.ok)
    throw Error("HTTP " + res.status + " from " + new URL(url).hostname);
  return res.json();
}
async function upload(file, { key = process.env.IMG2URL_KEY, operationKey = import_node_crypto.randomUUID() } = {}) {
  const type = types[import_node_path.extname(file).slice(1).toLowerCase()];
  if (!type || typeof type !== "string")
    throw Error("Choose PNG, JPEG, WebP, GIF or AVIF");
  return uploadBytes(await import_promises.readFile(file), type, { key, operationKey });
}
async function uploadBytes(bytes, type, { key = process.env.IMG2URL_KEY, operationKey = import_node_crypto.randomUUID() } = {}) {
  if (!Object.values(types).includes(type))
    throw Error("Unsupported format");
  const data = new FormData;
  data.set("file", new Blob([bytes], { type: "image/" + type }), "image." + type);
  const result = await request("https://img2url.net/v1/uploads", key, { method: "POST", headers: { "Idempotency-Key": operationKey }, body: data });
  if (result.status !== "ready" || !result.snippets?.directUrl)
    throw Error("Image not ready: " + String(result.status));
  const url = new URL(result.snippets.directUrl);
  if (url.protocol !== "https:")
    throw Error("Invalid image URL");
  return { url: url.href, publicId: result.publicId, revision: result.revision };
}

// obsidian/source.js
var import_electron = require("electron");
module.exports = class extends import_obsidian.Plugin {
  onload() {
    this.addCommand({ id: "insert-image", name: "Upload a public image and insert Markdown", editorCallback: (editor, view) => {
      const picker = document.createElement("input");
      picker.type = "file";
      picker.accept = ".png,.jpeg,.jpg,.gif,.avif,.webp";
      const target = view.file;
      picker.onchange = async () => {
        const file = picker.files?.[0];
        if (!file)
          return;
        try {
          const { url } = await upload(import_electron.webUtils.getPathForFile(file));
          if (view.file !== target) {
            new import_obsidian.Notice("Note changed. Uploaded link: " + url, 15000);
            return;
          }
          editor.replaceSelection("![](<" + url + ">)");
        } catch (e) {
          new import_obsidian.Notice(e.message);
        }
      };
      picker.click();
    } });
  }
};
