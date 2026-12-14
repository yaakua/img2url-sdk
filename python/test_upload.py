import unittest
from pathlib import Path
from unittest.mock import patch
from img2url_net import upload

class TestUpload(unittest.TestCase):
    @patch("img2url_net.requests.post")
    def test_upload(self, post):
        post.return_value.status_code = 200
        post.return_value.json.return_value = {"status":"ready", "snippets":{"directUrl":"https://example.org/test.png"}}
        with patch.object(Path,"open"):
            self.assertEqual(upload("example.png",key="mock",operation_key="one"),"https://example.org/test.png")
        self.assertEqual(post.call_args.kwargs["headers"]["Idempotency-Key"],"one")
        self.assertFalse(post.call_args.kwargs["allow_redirects"])
