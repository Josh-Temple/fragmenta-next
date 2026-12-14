import base64
import json
import os
from pathlib import Path
from subprocess import run

from PIL import Image

os.chdir(Path(__file__).parent)
out = Path("/tmp/fragmenta-wave")
out.mkdir(exist_ok=True)


def call(command):
    return run(command.split(), check=True, capture_output=False)


call("g++ -O3 wave.cpp -o /tmp/fragmenta-wave/bake")
field = run([out / "bake"], check=True, capture_output=True).stdout
im = Image.new("LA", (600, 174), (255, 255))
im.putalpha(Image.frombytes("L", im.size, field))
im.save(out / "wave.png", optimize=True)
call(
    "python -m ziglang c++ -target wasm32-freestanding -O3 -nostdlib -Wl,--no-entry -Wl,--export=wave -Wl,--export-memory wave.cpp -o /tmp/fragmenta-wave/wave.wasm"
)
html = (
    """<!doctype html><html lang=ja><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>潮目｜波の比較</title>
<style>body{background:#12242c;color:#fff;font:16px system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,490px),1fr))}figure{margin:8px}canvas{display:block;width:100%}label{position:sticky;top:0;display:block;background:#12242c;padding:10px}</style>
<label>風の強さ <input type=range value=50></label><main></main><script>const embedded=DATA;
"""
    + Path("../sea.js").read_text()
    + ";\n"
    + Path("lab.js").read_text()
    + "</script></html>"
)
(out / "index.html").write_text(html.replace("DATA", "null"))
Path("/tmp/lab.html").write_text(
    html.replace(
        "DATA",
        json.dumps(
            {
                key: base64.b64encode((out / ("wave." + key)).read_bytes()).decode()
                for key in ["png", "wasm"]
            }
        ),
    )
)
