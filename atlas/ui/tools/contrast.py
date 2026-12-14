"""Supplement the automatic audit with sampled foreground/background ratios.

Uses Chromium rendering and screenshots only. A black and a white text mask
locate the glyphs. Measure the backing pixels with the text fill removed,
then compare the authored sRGB colour rather than an antialiased edge.
These samples cover specific positions, not every possible frame or setting.
"""

from argparse import ArgumentParser
from base64 import b64encode
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright

SAMPLES = {
    "glass-tilt": [
        ".mast span:first-of-type",
        ".serial",
        ".name strong",
        ".name h2",
        ".date b",
        ".date span",
    ],
    "aurora-gradient": [".crest span", ".concert h2", ".concert p"],
    "elastic-button": [".trace", ".display strong", ".count b", ".cap"],
    "fluid-toggle": [".station span", ".station b", "#lamp", ".readout"],
    "before-after-slider": [".tag:not(.right)", ".tag.right"],
    "morph-fab": [".day span", ".day b", ".place"],
    "inline-validation": [".check", ".line span", ".route"],
    "release-timeline": [".head b", ".head h2"],
    "glitch-text": [".station span", ".details b", ".details span"],
    "file-upload-dropzone": [".picker span", ".limit", ".private"],
    "kinetic-typography": [".japanese", ".edition span"],
    "smart-skeleton": [".head div", ".watch"],
}
SETUP = """(host,selectors)=>{
 const root=host.shadowRoot;
 const card=host.getBoundingClientRect();
 const style=document.createElement('style');
 style.id='probe';root.append(style);
 return selectors.map(name=>{
    const el=root.querySelector(name);
    if(!el || !el.checkVisibility({visibilityProperty:true})) return {name};
    const s=getComputedStyle(el);
    const r=el.getBoundingClientRect();
    const rgba=s.color.match(/[0-9.]+/g).map(Number);
    el.setAttribute('data-ink','');
    return {name,left:r.left-card.left,top:r.top-card.top,width:r.width,height:r.height,
            rgb:rgba.slice(0,3),alpha:rgba[3]??1,size:parseFloat(s.fontSize),weight:Number(s.fontWeight)};
 });
}"""
MASK = """(host,ink)=>{
 host.shadowRoot.getElementById('probe').textContent=
 '[data-ink],[data-ink] * {-webkit-text-fill-color:'+ink+'!important;text-shadow:none!important}';
}"""
ANALYZE = """async ([marks,shots])=>{
 const frames=await Promise.all(shots.map(async src=>{
  const img=new Image();img.src='data:image/png;base64,'+src;await img.decode();
  const canvas=document.createElement('canvas');
  const width=canvas.width=img.naturalWidth,height=canvas.height=img.naturalHeight;
  const c=canvas.getContext('2d');c.drawImage(img,0,0);
  return c.getImageData(0,0,width,height);
 }));
 const [behind,black,white]=frames;
 const lum=rgb=>rgb.map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
  .reduce((l,c,i)=>l+[.2126,.7152,.0722][i]*c,0);
 const ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 const d=devicePixelRatio;
 return marks.map(m=>{
  let min=Infinity, count=0;
  const goal=m.size>=24||(m.size>=56/3&&m.weight>=700)?3:4.5;
  for(let y=Math.max(0,Math.floor(d*m.top));y<Math.min(behind.height,Math.ceil((m.top+m.height)*d));y++){
    for(let x=Math.max(0,Math.floor(d*m.left));x<Math.min(behind.width,Math.ceil((m.left+m.width)*d));x++){
      let j=4*(x+behind.width*y);
      if(white.data[j]-black.data[j]<128)continue;
      count++;
      const bg=Array.from(behind.data.slice(j,j+3));
      const fg=m.rgb.map((c,i)=>c*m.alpha+bg[i]*(1-m.alpha));
      min=Math.min(min,ratio(lum(fg),lum(bg)));
    }
  }
  return {name:m.name,pixels:count,goal,minimum:count?+min.toFixed(3):null,pass:count>0&&min>=goal};
 });
}"""


def audit(p, base, slug):
    p.goto(base + "/entry/" + slug + "/")
    p.wait_for_selector(".ui-detail[data-ready]")
    p.evaluate("document.fonts.ready")
    host = p.locator("ui-work")
    samples = ["still"]
    if slug == "glass-tilt":
        samples = ["home", "left", "right"]
    if slug == "fluid-toggle":
        samples = ["off", "on"]
    if slug == "aurora-gradient":
        samples = ["paused", "bright"]
    if slug in ("glitch-text", "kinetic-typography", "smart-skeleton"):
        samples = ["paused" if slug != "smart-skeleton" else "loaded"]
    for condition in samples:
        if condition == "home":
            host.locator(".home").click()
        elif condition in ("left", "right"):
            host.locator(".angle").press("Home" if condition == "left" else "End")
        elif condition == "bright":
            p.locator("[data-param=intensity]").press("End")
        elif condition != "still":
            p.locator(f'[data-pick="{condition}"]').click()
        p.mouse.move(1, 1)
        p.wait_for_timeout(470 if slug == "fluid-toggle" else 155)
        locators = SAMPLES[slug]
        marks = host.evaluate(SETUP, locators)
        shots = []
        for ink in ("transparent", "black", "white"):
            host.evaluate(MASK, ink)
            shots.append(b64encode(host.screenshot()).decode())
        host.evaluate("e=>e.shadowRoot.getElementById('probe').remove()")
        yield {
            "condition": condition,
            "measurements": p.evaluate(ANALYZE, [marks, shots]),
        }


def main():
    a = ArgumentParser(description=__doc__)
    a.add_argument("--base", default="http://127.0.0.1:3100")
    a.add_argument("--widths", default="390,1440")
    a.add_argument("--themes", default="light,dark")
    a.add_argument("--report", type=Path)
    a.add_argument("ids", nargs="*")
    args = a.parse_args()
    rows = []
    failed = 0
    with sync_playwright() as w:
        b = w.chromium.launch()
        for width in map(int, args.widths.split(",")):
            for theme in args.themes.split(","):
                p = b.new_page(
                    viewport={"width": width, "height": 1460},
                    device_scale_factor=2,
                    locale="ja-JP",
                    color_scheme=theme,
                )
                p.set_default_timeout(6300)
                for slug in args.ids or SAMPLES:
                    for row in audit(p, args.base, slug):
                        entry = {"width": width, "theme": theme, "slug": slug, **row}
                        rows.append(entry)
                        errors = [x for x in row["measurements"] if not x["pass"]]
                        if errors:
                            failed += len(errors)
                            print(
                                slug, width, theme, row["condition"], errors, flush=True
                            )
                    if args.report:
                        args.report.write_text(json.dumps(rows, indent=2))
                p.close()
        b.close()
    print(
        sum(len(row["measurements"]) for row in rows),
        "sampled labels,",
        failed,
        "requiring review",
    )
    return int(bool(failed))


if __name__ == "__main__":
    sys.exit(main())
