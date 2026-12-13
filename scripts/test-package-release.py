"""Local release regression tests. Run: python3 scripts/test-package-release.py"""
import contextlib
import importlib.util
import io
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("release", Path(__file__).with_name("package-release.py"))
release = importlib.util.module_from_spec(spec)
spec.loader.exec_module(release)


class PackageTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.out = self.root / "output.zip"
        self.dist = self.root / "dist"
        (self.dist / "assets").mkdir(parents=True)
        (self.root / "LICENSE").write_bytes(b"license")
        (self.dist / "index.html").write_bytes(b"app")
        (self.dist / "assets" / "app.js").write_bytes(b'["/about","/one","/old"]')
        self.registry = {"tools": ["/one"], "aliases": {"/old": "/one"}, "pages": ["/", "/about"]}

    def collect(self):
        with patch.object(release, "ROOT", self.root), patch.object(release.subprocess, "run"), \
                patch.object(release.subprocess, "check_output", return_value=json.dumps(self.registry)), \
                contextlib.redirect_stdout(io.StringIO()):
            return release.drop_files()

    def test_deterministic_round_trip(self):
        files = self.collect()
        with contextlib.redirect_stdout(io.StringIO()):
            release.write_and_verify(files, self.out, "drop")
            original = self.out.read_bytes()
            release.write_and_verify(dict(reversed(list(files.items()))), self.out, "drop")
        self.assertEqual(original, self.out.read_bytes())
        with zipfile.ZipFile(self.out) as archive:
            self.assertEqual(set(archive.namelist()), {
                "index.html", "one.html", "old.html", "about.html", "assets/app.js", "LICENSE.txt",
            })
            for shell in ("index.html", "one.html", "old.html", "about.html"):
                self.assertEqual(archive.read(shell), b"app")

    def test_unsafe_names_and_cross_platform_collisions(self):
        for name in ("/file", "../escape", "a/../b", "a\\b", "con.txt", "A:stream", "hidden."):
            with self.subTest(name=name), self.assertRaises(ValueError):
                release.check_path(name)
        for names in (["Foo", "foo"], ["app", "APP/child"]):
            with self.assertRaises(ValueError):
                release.write_and_verify(dict.fromkeys(names, (b"app", 0o644)), self.out, "drop")

    def test_private_and_non_static_assets(self):
        for name in (".env.prod", "wrangler.jsonc", "source.map", "_worker.js", "data.pfx"):
            path = self.dist / name
            path.write_bytes(b"not a public asset")
            with self.subTest(name=name), self.assertRaises(ValueError):
                self.collect()
            path.unlink()

    def test_reject_duplicate_alias_and_stale_registry(self):
        self.registry["aliases"]["/about"] = "/one"
        with self.assertRaisesRegex(ValueError, "collision"):
            self.collect()
        del self.registry["aliases"]["/about"]
        self.registry["tools"].append("/another")
        with self.assertRaisesRegex(ValueError, "missing from build"):
            self.collect()
        (self.dist / "assets" / "app.js").write_bytes(b'["/about","/one","/old","/another"]')
        self.assertIn("another.html", self.collect())

    def test_shadowed_tool_routes(self):
        for name in ("one", "one.html", "one/index.html"):
            path = self.dist / name
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(b"theme page")
            with self.subTest(name=name), self.assertRaises(ValueError):
                self.collect()
            path.unlink()

    @unittest.skipUnless(shutil.which("node") and (release.ROOT / "node_modules/typescript").exists(),
                         "Install the project dependencies for a live catalog check")
    def test_project_catalog(self):
        payload = subprocess.check_output(["node", "scripts/drop-routes.mjs"], cwd=release.ROOT)
        catalog = json.loads(payload)
        routes = catalog["tools"] + list(catalog["aliases"]) + catalog["pages"]
        self.assertEqual(len(routes), len(set(routes)))
        self.assertTrue({"/", "/about"}.issubset(catalog["pages"]))
        self.assertGreaterEqual(len(catalog["tools"]), 89)
        self.assertGreaterEqual(len(catalog["aliases"]), 7)
        self.assertTrue(set(catalog["aliases"].values()).issubset(catalog["tools"]))
        self.assertEqual(catalog["aliases"]["/json-viewer"], "/json-prettify")

    def test_upload_budgets_and_failed_replacement(self):
        self.out.write_bytes(b"previous release")
        for setting in ("MAX_ENTRIES", "MAX_BYTES", "MAX_EXPANDED"):
            with patch.object(release, setting, 2), self.assertRaises(ValueError):
                self.collect()
        with patch.object(release, "MAX_BYTES", 2), self.assertRaises(ValueError):
            release.write_and_verify({"file": (b"a", 0o644)}, self.out, "drop")
        self.assertEqual(self.out.read_bytes(), b"previous release")


if __name__ == "__main__":
    unittest.main()
