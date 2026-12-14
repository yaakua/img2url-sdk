var __create = Object.create;
var __getProtoOf = Object.getPrototypeOf;
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toESMCache_node;
var __toESMCache_esm;
var __toESM = (mod, isNodeMode, target) => {
  var canCache = mod != null && typeof mod === "object";
  if (canCache) {
    var cache = isNodeMode ? __toESMCache_node ??= new WeakMap : __toESMCache_esm ??= new WeakMap;
    var cached = cache.get(mod);
    if (cached)
      return cached;
  }
  target = mod != null ? __create(__getProtoOf(mod)) : {};
  const to = isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
  for (let key of __getOwnPropNames(mod))
    if (!__hasOwnProp.call(to, key))
      __defProp(to, key, {
        get: __accessProp.bind(mod, key),
        enumerable: true
      });
  if (canCache)
    cache.set(mod, to);
  return to;
};
var __toCommonJS = (from) => {
  var entry = (__moduleCache ??= new WeakMap).get(from), desc;
  if (entry)
    return entry;
  entry = __defProp({}, "__esModule", { value: true });
  if (from && typeof from === "object" || typeof from === "function") {
    for (var key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(entry, key))
        __defProp(entry, key, {
          get: __accessProp.bind(from, key),
          enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
        });
  }
  __moduleCache.set(from, entry);
  return entry;
};
var __moduleCache;
var __returnValue = (v) => v;
function __exportSetter(name, newValue) {
  this[name] = __returnValue.bind(null, newValue);
}
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: __exportSetter.bind(all, name)
    });
};

// vscode/source.js
var exports_source = {};
__export(exports_source, {
  activate: () => activate
});
module.exports = __toCommonJS(exports_source);
var vscode = __toESM(require("vscode"));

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
  return readyImage(result);
}
function readyImage(result) {
  if (result.status !== "ready" || !result.snippets?.directUrl)
    throw Error("Image not ready: " + String(result.status));
  const url = new URL(result.snippets.directUrl);
  if (url.protocol !== "https:")
    throw Error("Invalid image URL");
  return { url: url.href, publicId: result.publicId, revision: result.revision };
}

// vscode/source.js
function activate(context) {
  context.subscriptions.push(vscode.commands.registerCommand("img2url.insert", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor)
      return vscode.window.showWarningMessage("Open a document first.");
    const files = await vscode.window.showOpenDialog({ canSelectMany: false, filters: { Images: ["png", "webp", "jpg", "jpeg", "gif", "avif"] }, openLabel: "Upload publicly to img2url.net" });
    if (!files?.length)
      return;
    try {
      const { url } = await upload(files[0].fsPath);
      if (!await editor.edit((builder) => builder.insert(editor.selection.active, "![](<" + url + ">)")))
        throw Error("Could not insert link");
    } catch (e) {
      vscode.window.showErrorMessage(e.message);
    }
  }));
}
