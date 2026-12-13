#!/usr/bin/env python3
"""Create verified, reproducible IT Tools ZIPs without publishing or calling a network service."""

import argparse
import hashlib
import io
import json
import os
import re
import stat
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
# Deliberately conservative release gates for a browser upload, not Workers' plan limits.
MAX_BYTES = 25_000_000
MAX_EXPANDED = 100_000_000
MAX_ENTRIES = 2000


def check(valid, message):
    if not valid:
        raise ValueError(message)


def check_path(name):
    parts = name.split("/")
    check(all(p and p not in (".", "..") for p in parts), f"Unsafe path: {name}")
    check(not re.search(r'[\\:*?"<>|\x00-\x1f]', name), f"Non-portable path: {name}")
    check(not any(p.endswith((" ", ".")) for p in parts), f"Non-portable path: {name}")
    check(not any(re.fullmatch(r"(?i)(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?", p)
                  for p in parts), f"Reserved filename: {name}")


def write_and_verify(files, output, kind):
    """files maps archive paths to (file bytes, Unix permissions)."""
    paths = sorted(files)
    seen = set()
    for name in paths:
        check_path(name)
        key = name.casefold()
        check(key not in seen, f"Filename collision: {name}")
        seen.add(key)
    for name in seen:
        check(not any(str(p) in seen for p in PurePosixPath(name).parents),
              f"A file shadows an archive directory: {name}")

    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as staging:
        temp = Path(staging) / "release.zip"
        with zipfile.ZipFile(temp, "w") as z:
            for name in paths:
                data, mode = files[name]
                entry = zipfile.ZipInfo(name, (2025, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = (stat.S_IFREG | mode) << 16
                z.writestr(entry, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
        check(kind != "drop" or temp.stat().st_size < MAX_BYTES, "ZIP exceeds the direct upload budget")
        with zipfile.ZipFile(temp) as z:
            check(z.namelist() == paths, "Missing or unexpected ZIP entries")
            for info in z.infolist():
                data, mode = files[info.filename]
                check(info.external_attr >> 16 == (stat.S_IFREG | mode), f"Bad mode: {info.filename}")
                check(z.read(info) == data, f"Byte mismatch: {info.filename}")
        digest = hashlib.sha256(temp.read_bytes()).hexdigest()
        os.replace(temp, output)
    print(f"{kind}: {len(paths)} files, {output.stat().st_size:,} bytes\n{digest}  {output.name}")


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def source_files():
    check((ROOT / ".git").exists(), "Source packaging needs the actual Git worktree, not an unzipped release")
    check(not git("status", "--porcelain"), "Commit changes first; this package uses committed files only")
    revision = git("rev-parse", "HEAD").decode("ascii").strip()
    print(f"Source revision: {revision}")
    files = {}
    tracked = git("ls-tree", "-rz", revision).split(b"\0")
    object_ids = [row.split(b"\t", 1)[0].split()[2] for row in tracked if row]
    # One Git process for the whole archive (including on Windows). Git blobs
    # preserve the committed bytes irrespective of local line-ending filters.
    stream = io.BytesIO(subprocess.check_output(
        ["git", "cat-file", "--batch"], cwd=ROOT, input=b"\n".join(object_ids) + b"\n",
    ))
    for row in tracked:
        if not row:
            continue
        metadata, path = row.split(b"\t", 1)
        mode, kind, oid = metadata.split()
        name = path.decode("utf-8")
        check(mode in (b"100644", b"100755") and kind == b"blob", f"Not a regular source file: {name}")
        check_path(name)
        check(not re.search(r"(?i)(?:^|/)(?:\.git|\.npmrc|node_modules|dist|\.wrangler|\.dev\.vars(?:\..*)?|"
                            r"\.env(?:\..*)?)(?:/|$)|\.(?:pem|pfx|p12|key|zip)$", name),
              f"Review private/generated tracked file before packaging: {name}")
        batch_oid, blob, length = stream.readline().split()
        check(batch_oid == oid and blob == b"blob", f"Unexpected git object: {name}")
        data = stream.read(int(length))
        check(len(data) == int(length) and stream.read(1) == b"\n", f"Incomplete git object: {name}")
        files[f"it-tools-starforge/{name}"] = (data, int(mode, 8) & 0o777)
    for name in ("package.json", "pnpm-lock.yaml", "wrangler.jsonc", "src/tools/index.ts", "DEPLOY-WORKERS.md",
                 "LICENSE", "scripts/drop-routes.mjs", "scripts/package-release.py"):
        check(f"it-tools-starforge/{name}" in files, f"Missing required source: {name}")
    return files


def drop_files():
    dist = ROOT / "dist"
    check(dist.is_dir() and not dist.is_symlink(), "Build first with pnpm run build:worker")
    subprocess.run(["node", "scripts/check-worker.mjs"], cwd=ROOT, check=True)
    registry = json.loads(subprocess.check_output(["node", "scripts/drop-routes.mjs"], cwd=ROOT))
    tools, aliases, pages = registry["tools"], registry["aliases"], registry["pages"]
    routes = tools + list(aliases) + pages
    check(tools and "/" in pages and "/about" in pages and all(v in tools for v in aliases.values()),
          "Incomplete route registry")
    check(len(routes) == len(set(routes)), "Tool, legacy alias or page route collision")
    print(f"{len(tools)} tools, {len(aliases)} legacy aliases, {len(pages)} app pages")

    files = {}
    total = 0

    def add(name, data):
        nonlocal total
        check(name not in files, f"Duplicate generated or public file: {name}")
        check(len(data) < MAX_BYTES, f"Asset exceeds the direct upload budget: {name}")
        total += len(data)
        check(total < MAX_EXPANDED, "Unpacked assets exceed the direct upload budget")
        check(len(files) + 1 < MAX_ENTRIES, "Too many files for the direct upload budget")
        files[name] = (data, 0o644)

    for path in sorted(dist.rglob("*")):
        check(not path.is_symlink(), f"Refusing symlink in dist: {path}")
        if path.is_dir():
            continue
        name = path.relative_to(dist).as_posix()
        check_path(name)
        check(path.is_file() and path.stat().st_size < MAX_BYTES, f"Invalid or oversized file: {name}")
        check(not any(p.startswith(".") for p in PurePosixPath(name).parts) and
              not re.search(r"(?i)(?:^|/)(?:node_modules|_worker\.js|wrangler\.jsonc?|wrangler\.toml|"
                            r"package\.json|_redirects)(?:/|$)|\.(?:map|pem|pfx|key|p12|zip|ts|vue)$", name),
              f"Review non-static or private asset: {name}")
        add(name, path.read_bytes())

    check("index.html" in files, "Missing index.html")
    # A newer registry paired with an old dist would create working-looking
    # links which Vue cannot actually open. Refuse that mixed release.
    compiled_routes = set()
    for name, (data, _) in files.items():
        if name.startswith("assets/") and name.endswith(".js"):
            compiled_routes.update(re.findall(rb"""["'`](/[a-z0-9/-]+)["'`]""", data))
    for route in routes:
        if route != "/":
            check(re.fullmatch(r"/[a-z0-9-]+(?:/[a-z0-9-]+)*", route), f"Unsupported static route: {route}")
            check(route.encode() in compiled_routes, f"Route missing from build; rebuild dist: {route}")
            check(route[1:] not in files and route[1:] + "/index.html" not in files,
                  f"Public file would take precedence over route: {route}")
            # Under Workers' default HTML handling, /foo resolves to foo.html.
            # Avoid a global /* rewrite, which would also turn missing JS into HTML.
            add(route[1:] + ".html", files["index.html"][0])
    add("LICENSE.txt", (ROOT / "LICENSE").read_bytes())
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kind", choices=["drop", "source"])
    parser.add_argument("--output", required=True, type=Path, help="Destination file ending in .zip")
    parser.add_argument("--force", action="store_true", help="Replace an existing ZIP after verifying its replacement")
    args = parser.parse_args()
    output = args.output.expanduser().absolute()
    check(not output.is_symlink(), "Do not write to a symlink")
    output = output.resolve()
    check(output.suffix.lower() == ".zip", "Use a .zip output filename")
    check(ROOT / "dist" not in output.parents,
          "Write the ZIP outside dist")
    check(args.force or not output.exists(), f"{output} exists (use --force to replace it)")
    files = drop_files() if args.kind == "drop" else source_files()
    write_and_verify(files, output, args.kind)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError, zipfile.BadZipFile) as error:
        sys.exit(f"Package not written: {error}")
