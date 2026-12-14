import os
import uuid
from pathlib import Path
import requests

def upload(file, *, key=None, operation_key=None):
    """Upload one image and return its public HTTPS URL."""
    path = Path(file)
    fmt = path.suffix[1:].lower()
    if fmt not in ("png","jpg","jpeg","webp","gif","avif"):
        raise ValueError("Unsupported image")
    if fmt == "jpg":
        fmt = "jpeg"
    headers = {"Authorization": "Bearer " + (key or os.environ["IMG2URL_KEY"]),
               "Idempotency-Key": operation_key or str(uuid.uuid4())}
    with path.open("rb") as stream:
        response = requests.post("https://img2url.net/v1/uploads", headers=headers,
            files={"file":("image."+fmt, stream, "image/"+fmt)}, timeout=90, allow_redirects=False)
    if not 200 <= response.status_code < 300:
        raise RuntimeError(f"Upload HTTP {response.status_code}")
    result = response.json()
    url = (result.get("snippets") or {}).get("directUrl", "")
    if result.get("status") != "ready" or not url.startswith("https://"):
        raise RuntimeError("Image not ready")
    return url
