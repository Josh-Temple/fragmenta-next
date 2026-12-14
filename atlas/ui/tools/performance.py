"""Repeatable local measurements for the UI atlas, with no simulated CPU or network.

Run after node atlas/build.mjs and serve dist at the specified URL.
Use full Chromium in headless mode for real visibility changes between tabs.
The input sample ends at an animation callback, not at display presentation.
"""

import argparse
import json
from hashlib import sha256
from pathlib import Path
from statistics import median
from math import ceil
from playwright.sync_api import sync_playwright, expect

SIZES = [(390, 844, 2), (1440, 960, 1)]
MOTION = ["aurora-gradient", "kinetic-typography", "glitch-text"]
ROUTES = [
    "ui",
    "elastic-button",
    "responsive-data-table",
    "aurora-gradient",
    "glass-tilt",
]

START = """() => {
   const trace=window.metrics={ready:null,shifts:[],longTasks:[]};
   new PerformanceObserver(list=>{
      for(const entry of list.getEntries()) if(!entry.hadRecentInput)
        trace.shifts.push({t:Math.round(entry.startTime),value:entry.value,nodes:entry.sources.map(s=>s.node?.nodeName+"."+s.node?.className?.toString().slice(0,50))});
   }).observe({type:'layout-shift',buffered:true});
   new PerformanceObserver(list=>{
      for(const entry of list.getEntries())
        trace.longTasks.push({t:Math.round(entry.startTime),duration:entry.duration});
   }).observe({type:'longtask',buffered:true});
   const observer=new MutationObserver((changes)=>{
      if(changes.some(x=>x.target.matches('.ui[data-ready]'))){
         trace.ready=performance.now();
         observer.disconnect();
      }
   });
   observer.observe(document,{attributes:true,attributeFilter:['data-ready'],subtree:true});
}"""
READ = """()=>{
   const list=['navigation','resource'].flatMap(type=>performance.getEntriesByType(type))
     .filter(entry=>entry.name.startsWith('http'));
   const per=list.map(e=>({path:new URL(e.name).pathname,bytes:e.encodedBodySize}));
   return {
     ...window.metrics,
     fcp:performance.getEntriesByName('first-contentful-paint')[0].startTime,
     done:performance.now(),
     bytes:per.reduce((sum,r)=>sum+r.bytes,0),
     shiftsSum:window.metrics.shifts.reduce((sum,r)=>sum+r.value,0),
     modules:per.filter(r=>r.path.includes('/ui/works/')).length,
     hosts:document.querySelectorAll("ui-work").length,
     thumbnails:per.filter(r=>r.path.includes('/ui/thumbs/')).length,
     requests:per
   };
}"""


def page(browser, size):
    width, height, scale = size
    p = browser.new_page(
        viewport={"width": width, "height": height},
        device_scale_factor=scale,
        has_touch=width < 500,
        locale="ja-JP",
        color_scheme="light",
    )
    p.set_default_timeout(9000)
    return p


def url(base, slug):
    return base + ("/ui/" if slug == "ui" else f"/entry/{slug}/")


def open_ready(p, base, slug):
    p.goto(url(base, slug))
    p.wait_for_selector(".ui[data-ready]")
    p.evaluate("document.fonts.ready")


def startup(browser, size, base, slug):
    p = page(browser, size)
    p.add_init_script("(" + START + ")()")
    open_ready(p, base, slug)
    p.wait_for_timeout(1000)
    result = p.evaluate(READ)
    assert result["modules"] == result["hosts"] == 1
    assert result["ready"] and result["fcp"]
    p.close()
    return result


def describe(values):
    assert values
    return {
        "n": len(values),
        "min": round(min(values), 3),
        "median": round(median(values), 3),
        "p95": round(sorted(values)[ceil(0.95 * len(values)) - 1], 3),
        "max": round(max(values), 3),
    }


PRESS = """button=>{
   window.inputSamples=[];
   button.addEventListener('pointerdown',event=>{
      const begin=performance.now();
      requestAnimationFrame(()=>{
         const elapsed=performance.now()-begin;
         if(button.hasAttribute('data-down')) inputSamples.push(elapsed);
      });
   },{capture:true});
}"""


def input_timing(browser, size, base):
    p = page(browser, size)
    open_ready(p, base, "elastic-button")
    key = p.locator("ui-work .key")
    key.scroll_into_view_if_needed()
    key.evaluate(PRESS)
    key.hover()
    for nth in range(1, 21):
        p.mouse.down()
        p.wait_for_function("n=>inputSamples.length===n", arg=nth)
        p.mouse.up()
        expect(p.locator("ui-work .count b")).to_have_text(str(nth).zfill(3))
        p.wait_for_timeout(80)
    data = p.evaluate("inputSamples")
    p.close()
    return describe(data)


# Observe actual Canvas updates and the style of a single animated glyph.
# A poll or a frame callback alone would not prove that anything was drawn.
WATCH = """slug=>{
  const host=document.querySelector("ui-work");
  const root=host.shadowRoot;
  const draws=window.draws=[];
  const record=()=>draws.push(performance.now());
  if(slug==='aurora-gradient'){
    const ctx=root.querySelector('canvas').getContext('2d');
    const paint=ctx.putImageData.bind(ctx);
    ctx.putImageData=(...args)=>{paint(...args);record()};
  }else{
    const glyph=root.querySelector(slug==='glitch-text'?'.type span':'.letters span');
    new MutationObserver(record).observe(glyph,{attributes:true,attributeFilter:['style']});
  }
}"""
STATUS = """()=>({
    hidden:document.hidden,
    live:document.querySelector('ui-work').shadowRoot.querySelector('.work').hasAttribute('data-live'),
    count:draws.length,
    now:performance.now()
})"""


def motion(p, base, slug, other=None):
    open_ready(p, base, slug)
    host = p.locator("ui-work")
    host.scroll_into_view_if_needed()
    p.evaluate(WATCH, slug)
    p.wait_for_function("draws.length>=4")
    p.evaluate("draws.length=0")
    p.wait_for_timeout(2100)
    events = p.evaluate("draws")
    assert len(events) > 2
    intervals = describe([b - a for a, b in zip(events, events[1:])])
    result = {"intervals": intervals}
    if other:
        other.bring_to_front()
        other.wait_for_timeout(150)
    else:
        p.evaluate("scrollTo(0,document.documentElement.scrollHeight)")
        expect(host).not_to_be_in_viewport()
        p.wait_for_function(
            "!document.querySelector('ui-work').shadowRoot.querySelector('.work').hasAttribute('data-live')"
        )
    before = p.evaluate(STATUS)
    (other or p).wait_for_timeout(840)
    after = p.evaluate(STATUS)
    assert before["hidden"] == after["hidden"] == bool(other)
    assert not before["live"] and not after["live"]
    delta = after["count"] - before["count"]
    assert delta == 0, (slug, before, after)
    result["stoppedMs"] = round(after["now"] - before["now"])
    result["whileStopped"] = delta
    if other:
        p.bring_to_front()
    else:
        host.evaluate("e=>e.scrollIntoView({block:'center'})")
    p.wait_for_function("n=>draws.length>=n+4", arg=after["count"])
    active = p.evaluate(STATUS)
    assert not active["hidden"] and active["live"]
    result["resumed"] = active["count"] - after["count"]
    return result


def still(browser, size, base):
    """Count actual ImageData writes at rest and keep a digest for visual regressions."""
    p = page(browser, size)
    p.emulate_media(reduced_motion="reduce")
    p.add_init_script("""{
        const original = CanvasRenderingContext2D.prototype.putImageData;
        window.writes = 0;
        CanvasRenderingContext2D.prototype.putImageData = function(...args) {
            if(this.canvas.getRootNode().host?.matches("ui-work")) writes++;
            return original.apply(this, args);
        };
    }""")
    open_ready(p, base, "aurora-gradient")
    p.wait_for_timeout(220)
    canvas = p.locator("ui-work canvas")
    writes = p.evaluate("writes")
    assert writes > 0

    def read():
        uri = canvas.evaluate("e=>e.toDataURL()")
        ratio = p.locator("ui-work .ratio b").inner_text()
        return {
            "pngURLSha256": sha256(uri.encode()).hexdigest(),
            "ratio": float(ratio.split()[0]),
        }

    initial = read()
    p.wait_for_timeout(220)
    assert p.evaluate("writes") == writes
    guard = p.locator("ui-work .contrast")
    guard.check()
    darker = read()
    guard.uncheck()
    assert initial == read()
    p.locator('[data-bad="true"]').click()
    bright = read()
    assert darker["ratio"] > initial["ratio"] >= 4.5 > bright["ratio"]
    p.close()
    return {"writes": writes, "initial": initial, "guard": darker, "problem": bright}


def background(pw, base):
    """Use a fresh local profile. Playwright's default forced focus masks real tab hiding."""
    import subprocess
    import tempfile

    args = [
        pw.chromium.executable_path,
        "--headless",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-background-networking",
        "--disable-component-update",
        "--disable-sync",
        "--disable-default-apps",
        "--remote-debugging-port=0",
    ]
    with tempfile.TemporaryDirectory() as folder:
        proc = subprocess.Popen(
            args + ["--user-data-dir=" + folder, "about:blank"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            text=True,
        )
        try:
            address = next(
                s.split("listening on ")[1].strip()
                for s in proc.stderr
                if "DevTools listening" in s
            )
            browser = pw.chromium.connect_over_cdp(address, no_defaults=True)
            ctx = browser.contexts[0]
            p = ctx.pages[0]
            other = ctx.new_page()
            p.set_viewport_size({"width": 390, "height": 844})
            p.bring_to_front()
            p.set_default_timeout(8000)
            result = {slug: motion(p, base, slug, other) for slug in MOTION}
            browser.close()
            return result
        finally:
            proc.terminate()
            proc.wait(timeout=8)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:3100")
    parser.add_argument("--report", type=Path, required=True)
    parser.add_argument("--iterations", type=int, default=5)
    parser.add_argument("--parts", default="load,input,motion,still,background")
    parser.add_argument("--routes", default=",".join(ROUTES))
    cfg = parser.parse_args()
    parts = cfg.parts.split(",")
    results = {"iterations": cfg.iterations, "viewports": []}
    cfg.report.parent.mkdir(parents=True, exist_ok=True)

    def save():
        cfg.report.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n")

    with sync_playwright() as w:
        browser = w.chromium.launch(channel="chromium", chromium_sandbox=True)
        results["engine"] = browser.version
        for size in SIZES:
            row = {"size": size}
            results["viewports"].append(row)
            if "load" in parts:
                # Fresh context for each navigation, browser process shared.
                loads = row["load"] = {}
                for slug in cfg.routes.split(","):
                    samples = [
                        startup(browser, size, cfg.base, slug)
                        for _ in range(cfg.iterations)
                    ]
                    data = {
                        name: describe([r[name] for r in samples])
                        for name in ["fcp", "ready", "bytes", "shiftsSum", "thumbnails"]
                    }
                    loads[slug] = {**data, "samples": samples}
                    print(
                        size,
                        slug,
                        {k: v["median"] for k, v in data.items()},
                        flush=True,
                    )
                    save()
            if "input" in parts:
                row["input"] = input_timing(browser, size, cfg.base)
                print(size, row["input"], flush=True)
                save()
            if "motion" in parts:
                movement = row["motion"] = {}
                for slug in MOTION:
                    p = page(browser, size)
                    movement[slug] = motion(p, cfg.base, slug)
                    p.close()
                    print(size, slug, movement[slug], flush=True)
                    save()
            if "still" in parts:
                row["still"] = still(browser, size, cfg.base)
                print(size, "initial canvas writes", row["still"]["writes"], flush=True)
                save()
        browser.close()
        if "background" in parts:
            results["background"] = background(w, cfg.base)
            print("hidden", results["background"], flush=True)
            save()


if __name__ == "__main__":
    main()
