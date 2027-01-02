#!/usr/bin/env python3
"""Build and verify the matching offline Bijoux 1.0 release."""
import argparse
import hashlib
from pathlib import Path
import re
import subprocess
import zipfile
import shell

ROOT = Path(__file__).resolve().parent.parent
RELEASE = ("index.html", "manifest.json", "gift.mjs", "bijoux-v1.0.zip", shell.SHELL_ZIP, shell.SHELL_HTML, shell.SHELL_MANIFEST)
CARD_FILES = ("manifest.json", "index.html")
PIN = re.compile(r'const CARD_SHA256 = "[0-9a-f]{64}";')


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def sums():
    return "".join(f"{sha(ROOT / name)}  {name}\n" for name in RELEASE)


def build():
    cli = ROOT / "gift.mjs"
    content, changed = PIN.subn(f'const CARD_SHA256 = "{sha(ROOT / "index.html")}";', cli.read_text(encoding="utf-8"))
    if changed != 1:
        raise SystemExit("Expected exactly one CARD_SHA256 pin")
    cli.write_text(content, encoding="utf-8")
    # Fix archive metadata to keep builds byte-reproducible.
    with zipfile.ZipFile(ROOT / "bijoux-v1.0.zip", "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for name in CARD_FILES:
            entry = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            entry.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(entry, (ROOT / name).read_bytes(), compresslevel=9)
    shell.build()
    (ROOT / "SHA256SUMS").write_text(sums(), encoding="ascii")


def check():
    assert (ROOT / "SHA256SUMS").read_text(encoding="ascii") == sums(), "Release checksum mismatch"
    card_pin = PIN.findall((ROOT / "gift.mjs").read_text(encoding="utf-8"))
    assert card_pin == [f'const CARD_SHA256 = "{sha(ROOT / "index.html")}";'], "gift.mjs is not paired with this HTML"
    with zipfile.ZipFile(ROOT / "bijoux-v1.0.zip") as archive:
        assert sorted(archive.namelist()) == sorted(CARD_FILES), "Unexpected files in installation ZIP"
        assert archive.testzip() is None, "ZIP CRC check failed"
        for name in CARD_FILES:
            assert archive.read(name) == (ROOT / name).read_bytes(), f"ZIP differs from repository: {name}"
    subprocess.run(["node", str(ROOT / "tests" / "smoke-gifts.mjs")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-mirror.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-auction-menu.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-studio-framing.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-clear-placement.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-jade-transform.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-wish-repair.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-startup-lining.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-naming-focus.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-hanging-gravity.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-resume-recovery.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-inspection-turn.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-auction-transition.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-auction-diversity.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-auction-recent.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-auction-models.mjs"), str(ROOT / "index.html")], cwd=ROOT, check=True)
    shell.check()
    subprocess.run(["node", str(ROOT / "tests" / "test-cloud-shell.mjs")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests" / "test-shell-copy.mjs")], cwd=ROOT, check=True)
    print("Release verified: SHA-256, ZIP contents, gift codes, mirror storage")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--build", action="store_true")
    mode.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if args.build:
        build()
    check()
