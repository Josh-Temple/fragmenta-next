"""Keep the 07F.1 lighthouse plate, override only its frame for a common crop."""

import base64
import subprocess
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright


def source(name):
    return subprocess.check_output(
        [
            "git",
            "show",
            "a8303f9e8b565a2aa5d4f1d52d9a71d0a84bf75f:atlas/studio/" + name + ".mjs",
        ],
        text=True,
    ).replace("export ", "")


code = source("schema") + "\n" + source("render").split("\n", 1)[1]
# The new lantern sits at (873,192), with its base at y=357.
code = code.replace(
    "const frame=staged(s,w,t),",
    "const frame={x:873,y:452,bottom:401,size:165*443/(1.28*224),roll:0,direction:-1},",
)
with sync_playwright() as pw:
    t = pw.chromium.launch().new_page()
    t.add_script_tag(content=code)
    result = t.evaluate("""()=>{
      const c=document.createElement('canvas'); c.width=600;c.height=400
      const a=[]
      for(let i=0;i<26;i++){
        let start=performance.now()
        paintStudio(c,{...STUDIO_DEFAULT,scene:'cape'})
        c.getContext('2d').getImageData(0,0,1,1)
        a.push(performance.now()-start)
      }
      return [c.toDataURL(),a]
    }""")
    Path("/tmp/baseline.png").write_bytes(base64.b64decode(result[0].split(",")[1]))
    print(result[1][0], sorted(result[1][2:])[12], sorted(result[1][2:])[22])
    t.goto(Path("/tmp/lab.html").as_uri())
    t.wait_for_function("window.stats")
    board = Image.new("RGB", (1200, 1200))
    board.paste(Image.open("/tmp/baseline.png"))
    for i, canvas in enumerate(t.locator("canvas").all(), 1):
        frame = Image.open(
            BytesIO(base64.b64decode(canvas.evaluate('c=>c.toDataURL().split(",")[1]')))
        )
        board.paste(frame, ((i % 2) * 600, (i // 2) * 400))
    board.save("docs/phase-07g/methods.webp", quality=93)
