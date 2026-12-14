"""Measure an isolated single-axis change for 108 settings on each of four scenes.

A changed pixel does *not* prove that a teaching example works. Positive values
are recorded for visual review, and zeroes are compared with the labels. This
serves the three source modules locally to a fresh, ephemeral browser.
"""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# Hold the other three axes fixed. Compare with the same scene with the
# chosen axis cleared. A second reference is logged if the first is identical.
PROBE = """async () => {
  const {STUDIO_OPTIONS:options, STUDIO_DEFAULT:base} = await import('/schema.mjs');
  const {paintStudio} = await import('/render.mjs');
  const {coverage} = await import('/prompt.mjs');
  const canvas=document.createElement('canvas');
  canvas.width=540; canvas.height=360;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const paint=s=>{
    ctx.clearRect(0,0,540,360);
    paintStudio(canvas,s);
    return new Uint32Array(ctx.getImageData(0,0,540,360).data.buffer);
  };
  const diff=(a,b)=>a.reduce((n,v,i)=>n+(v!==b[i]),0);
  const out=[];
  for(const scene of ['harbor','city','camera','cape']){
    for(const key of ['c','a','p','finish']){
      const def={...base,scene};
      const off={...def,[key]:''};
      const blank=paint(off), counts = [];
      if(diff(blank,paint(off)))throw Error('Noise changed without an edit');
      const groups=new Map();
      for(const id of options[key]){
        const s={...def,[key]:id};
        const [scope,note]=coverage(id,s);
        const pixels=paint(s);
        const n=diff(pixels,blank);
        let identicalTo=null;
        const subset=groups.get(n)||[];
        for(const peer of subset) if(!diff(pixels,peer.image)) {identicalTo=peer.id; break;}
        subset.push({id,image:pixels});groups.set(n,subset);
        counts.push({scene,key,id,scope,note,pixels:n,identicalTo});
      }
      for(const item of counts){
        if(!item.pixels && ['L','A','G'].includes(item.scope)){
          const other=options[key].filter(id=>id!==item.id)[0];
          item.other=other;
          item.pixelsVsOther=diff(paint({...def,[key]:other}),blank);
        }
      }
      out.push(...counts);
    }
  }
  return out;
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--src", type=Path, default=Path(__file__).resolve().parent / "studio")
    parser.add_argument("--out", type=Path)
    parser.add_argument("--browser", default="chromium", choices=["chromium", "firefox", "webkit"])
    args = parser.parse_args()
    handler = partial(Quiet, directory=str(args.src))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        engine = getattr(pw, args.browser)
        exe = "CHROME_BIN" if args.browser == "chromium" else args.browser.upper() + "_BIN"
        browser = engine.launch(executable_path=os.getenv(exe))
        page = browser.new_page()
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        data = page.evaluate(PROBE)
        browser.close()
        server.shutdown()
    assert len(data) == 432
    assert len({(row["scene"], row["id"]) for row in data}) == 432
    if args.out:
        args.out.write_text(json.dumps(data, ensure_ascii=False, indent=2))
    for scene in ["harbor", "city", "camera", "cape"]:
        rows = [r for r in data if r["scene"] == scene]
        print(scene, "pixelsChanged", sum(r["pixels"]>0 for r in rows), "/108")
        print("  baseline-equivalent", [r["id"] for r in rows
                                        if not r["pixels"] and r["scope"] in "LAG"])
        print("  identical pair", [(r["id"], r["identicalTo"]) for r in rows
                                   if r["identicalTo"] and r["scope"] in "LAG"])
        print("  text-only but changes", [r["id"] for r in rows if r["pixels"] and r["scope"] == "T"])
        for r in rows:
            if r["scope"] in ("X", "T"):
                assert r["pixels"] == 0, r
            else:
                assert r["pixels"] > 0 and r["identicalTo"] is None, r


if __name__ == "__main__":
    main()
