"""Build the install-once Aru shell from the same public game release."""
import json
import re
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parent.parent
SHELL_ZIP = "bijoux-cloud.zip"
SHELL_HTML = "shell/index.html"
SHELL_MANIFEST = "shell/manifest.json"

def output():
    game = (ROOT / "index.html").read_bytes()
    html = game.decode("utf-8")
    tools = re.search(r'<script id="aru-miniapp" type="application/json">(.*?)</script>', html, re.S)
    if tools is None:
        raise ValueError("Missing canonical Aru tool declaration")
    spec = json.loads(tools.group(1))
    assert len({a["id"] for a in spec["actions"]}) == len(spec["actions"]) > 0
    loading = re.search(r'<style id="bijoux-loading-style">(.*?)</style>',html,re.S)
    assert loading, "Missing canonical native loader style"
    background=re.search(r'--bijoux-loading-bg:([^;}]+)',loading.group(1))
    ink=re.search(r'#bijoux-loading\{[^}]*color:(#[0-9a-fA-F]{6});',loading.group(1))
    markup=re.search(r'<div id="bijoux-loading" role="status"><b>Loading\.\.\.</b></div>',html)
    assert background and ink and markup, "Missing canonical loading style"
    palette=re.findall(r'html\[data-v=(?:wine|green|navy|violet|rose|moon|champ)\]\{--lining-bg:[^}]+\}',html)
    assert len(palette)==7, "Missing canonical lining palette"
    template = (ROOT / "shell/template.html").read_text(encoding="utf-8")
    for key, value in {
        "__TOOL_JSON__": tools.group(1),
        "__LOADER_BG__": background.group(1),
        "__LOADER_CSS__": loading.group(1),
        "__LOADER_PALETTE__": "".join(palette),
        "__LOADER_MARKUP__": markup.group(0),
        "__LOADER_INK__": ink.group(1),
    }.items():
        assert template.count(key)==1, key
        template=template.replace(key,value)
    manifest=json.loads((ROOT/"manifest.json").read_text(encoding="utf-8"))
    manifest.update(name="珠光宝气 · 云端版",note="Bijoux · 自动更新")
    return template.encode("utf-8"), (json.dumps(manifest,ensure_ascii=False,separators=(",",":"))+"\n").encode("utf-8")

def build():
    html, manifest=output()
    (ROOT/SHELL_HTML).write_bytes(html)
    (ROOT/SHELL_MANIFEST).write_bytes(manifest)
    with zipfile.ZipFile(ROOT/SHELL_ZIP,"w",zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for name, data in (("manifest.json",manifest),("index.html",html)):
            entry=zipfile.ZipInfo(name,date_time=(2026,1,1,0,0,0))
            entry.create_system=3
            entry.external_attr=0o100644 << 16
            entry.compress_type=zipfile.ZIP_DEFLATED
            z.writestr(entry,data,compresslevel=9)

def check():
    html,manifest=output()
    assert (ROOT/SHELL_HTML).read_bytes()==html, "Cloud shell has stale tool declarations/size: rebuild release"
    assert (ROOT/SHELL_MANIFEST).read_bytes()==manifest, "Cloud shell manifest mismatch"
    with zipfile.ZipFile(ROOT/SHELL_ZIP) as z:
        assert sorted(z.namelist())==["index.html","manifest.json"] and z.testzip() is None
        assert z.read("index.html")==html and z.read("manifest.json")==manifest
    print("Cloud shell verified: canonical tools, loading colors, archive")
