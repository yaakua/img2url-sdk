// obsidian/source.js
var import_obsidian = require("obsidian");

// index.js
function readyImage(result) {
  if (result.status !== "ready" || !result.snippets?.directUrl)
    throw Error("Image not ready: " + String(result.status));
  const url = new URL(result.snippets.directUrl);
  if (url.protocol !== "https:")
    throw Error("Invalid image URL");
  return { url: url.href, publicId: result.publicId, revision: result.revision };
}

// obsidian/transport.js
var import_node_https = require("node:https");
async function sendImage(bytes, format, key, operationKey) {
  if (!key)
    throw Error("Missing IMG2URL_KEY");
  const form = new FormData;
  form.set("file", new Blob([bytes], { type: "image/" + format }), "image." + format);
  const body = new Response(form);
  const payload = Buffer.from(await body.arrayBuffer());
  return new Promise((resolve, reject) => {
    const req = import_node_https.request("https://img2url.net/v1/uploads", {
      method: "POST",
      signal: AbortSignal.timeout(90000),
      headers: {
        Authorization: "Bearer " + key,
        "Idempotency-Key": operationKey,
        "Content-Type": body.headers.get("content-type"),
        "Content-Length": payload.length
      }
    }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("error", reject);
      res.on("data", (chunk) => {
        text += chunk;
      });
      res.on("end", () => {
        if (res.statusCode !== 200)
          return reject(Error("Upload HTTP " + res.statusCode));
        try {
          resolve(JSON.parse(text));
        } catch {
          reject(Error("Invalid upload response"));
        }
      });
    });
    req.on("error", reject);
    req.end(payload);
  });
}

// obsidian/source.js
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
          const format = file.name.split(".").pop().toLowerCase().replace(/^jpg$/, "jpeg");
          if (!["png", "jpeg", "webp", "gif", "avif"].includes(format))
            throw Error("Unsupported format");
          const { url } = readyImage(await sendImage(await file.arrayBuffer(), format, process.env.IMG2URL_KEY, crypto.randomUUID()));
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
