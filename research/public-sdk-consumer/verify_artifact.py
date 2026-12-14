"""Record the installed compiler and setup action archive. Not a UI SDK receipt."""
import hashlib, json, os, pathlib, re, subprocess

expected = "0.4.5"
version = os.environ["PROBE_VERSION"]
archive = os.environ["PROBE_DIGEST"]
target = os.environ["PROBE_TARGET"]
compiler = pathlib.Path(os.environ["PROBE_KOVA_PATH"]).resolve(strict=True)
root = pathlib.Path(os.environ["PROBE_SDK_DIR"]).resolve(strict=True)
assert version == expected, (expected, version)
assert re.fullmatch(r"[0-9a-f]{64}", archive), archive
assert target and compiler.is_file()
assert compiler.is_relative_to(root), (compiler, root)
assert all((root / name).is_dir() for name in ("bin", "lib", "std", "include")), root
with compiler.open("rb") as f:
    digest = hashlib.file_digest(f, "sha256").hexdigest()
result = subprocess.run([str(compiler), "--version"], check=True,
                        capture_output=True, text=True, timeout=30)
print(json.dumps({
    "version_selector": expected,
    "resolved_version": version,
    "target": target,
    "archive_sha256": archive,
    "compiler_binary_sha256": digest,
    "compiler_version_output": result.stdout.strip() or result.stderr.strip(),
    "source_tag_reference": "1c507064e42041c004673c99267733828e01eccd",
    "source_binary_provenance_verified": False,
    "sdk_layout": "bin/lib/std/include present",
    "ui_sdk_compatibility": "not_run"
}, indent=2))
