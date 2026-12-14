"""Accessible names, contrast, keyboard paths and alternative preferences."""

import os
from pathlib import Path
from playwright.sync_api import expect


def axe(p, dark=False):
    p.emulate_media(color_scheme="dark" if dark else "light")
    if dark and p.locator(".ui-detail").count():
        control = p.locator("[data-dark]")
        if not control.is_checked():
            p.locator(".ui-settings > summary").click()
            control.check()
            p.locator(".ui-settings > summary").click()
    p.add_script_tag(path=str(Path(os.environ["AXE"]).resolve()))
    result = p.evaluate("""async ()=>{
      await document.fonts.ready;
      const audit=await axe.run(document,{
        runOnly:{type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},
        resultTypes:['violations']
      });
      return {version:axe.version,passes:audit.passes.length,
              incomplete:audit.incomplete.map(c=>c.id),
              violations:audit.violations.map(c=>({
                id:c.id, count:c.nodes.length,
                where:c.nodes.slice(0,5).map(n=>[n.target,n.failureSummary])
              }))};
    }""")
    assert not result["violations"], result["violations"]
    return result


def active(p):
    return p.evaluate("""()=>{
        const outer=document.activeElement;
        const a=outer.shadowRoot?.activeElement||outer;
        // A transparent native file input is overlaid on its full-size control.
        // Check that the visible wrapper has the visible keyboard indication.
        const control=a.matches('input[type=file]') ? a.closest('.picker') : a;
        const r=control.getBoundingClientRect(),cs=getComputedStyle(control);
        let node=control,visible=true;
        while(node && node!==document.body){
          let s=getComputedStyle(node);
          if(s.opacity==='0'||s.visibility==='hidden') visible=false;
          node=node.parentElement||node.getRootNode().host;
        }
        return {
          inside:a!==outer,tag:a.tagName,name:a.id||a.getAttribute('aria-label')||a.className,
          outline:cs.outlineStyle,size:parseFloat(cs.outlineWidth),
          visible:visible&&r.bottom>0&&r.top<innerHeight&&r.left<innerWidth&&r.right>0&&r.height>1&&r.width>1
        }
    }""")


def keyboard(p):
    # The comparison controls precede the study. Tab through the entire example
    # before continuing to observation, tuning and the retrieval controls.
    begin = p.locator('[data-bad="false"]')
    begin.focus()
    p.keyboard.press("ArrowRight")
    p.keyboard.press("Tab")
    expect(p.locator('[data-bad="true"]')).to_be_focused()
    p.keyboard.press("Enter")
    expect(p.locator("ui-work .work")).to_have_attribute("data-bad", "")
    p.keyboard.press("Shift+Tab")
    p.keyboard.press("Enter")
    expect(p.locator('[data-bad="false"]')).to_have_attribute("aria-pressed", "true")
    p.keyboard.press("Tab")
    p.keyboard.press("Tab")
    expect(p.locator("[data-reset]")).to_be_focused()
    stops = []
    for _ in range(55):
        p.keyboard.press("Tab")
        if p.locator("[data-inspect]").evaluate("e=>e===document.activeElement"):
            break
        info = active(p)
        stops.append(info["name"] or info["tag"])
        assert info["visible"] and info["outline"] != "none" and info["size"] >= 2, (
            info,
            stops,
        )
    expect(p.locator("[data-inspect]")).to_be_focused()
    assert stops
    p.keyboard.press("Space")
    expect(p.locator(".ui-inspector summary")).to_be_focused()
    expect(p.locator("[data-measure] dt").first).to_be_visible()
    p.keyboard.press("Tab")
    expect(p.locator("[data-bounds]")).to_be_focused()
    p.keyboard.press("Space")
    expect(p.locator("ui-work .work")).to_have_attribute("data-bounds", "")
    p.keyboard.press("Shift+Tab")
    p.keyboard.press("Enter")
    expect(p.locator("[data-inspect]")).to_have_attribute("aria-expanded", "false")
    return stops


def settings(p, item):
    host = p.locator("ui-work")
    work = host.locator(".work")
    # Same parameter, from the short control and from the full list.
    controls = p.locator(":light([data-param])")
    assert controls.count() >= len(item["parameters"])
    tune = p.locator("[data-tune]")
    tune.press("Enter")
    selector = p.locator("[data-tune-key]")
    expect(selector).to_be_focused()
    slider = p.locator("[data-tune-range]")
    original = host.get_attribute("data-state")
    for param in item["parameters"]:
        k = param["key"]
        selector.select_option(k)
        full = p.locator(f'[data-param="{k}"]')
        n = param["default"]
        step = param["step"]
        for button, value in [
            ("ArrowLeft", n - step),
            ("ArrowRight", n),
            ("ArrowRight", n + step),
        ]:
            slider.press(button)
            public = float(full.input_value())
            defined = work.evaluate(
                "(e,k)=>parseFloat(e.style.getPropertyValue('--'+k))", k
            )
            assert abs(public - value) < 1e-6 and abs(defined - value) < 1e-6, (
                k,
                value,
                public,
                defined,
            )
            expect(p.locator("[data-tune-value]")).to_have_text(
                full.get_attribute("aria-valuetext")
            )
    slider.press("Escape")
    expect(tune).to_be_focused()
    expect(slider).to_be_hidden()
    p.locator("[data-inspect]").click()
    expect(p.locator("[data-read]")).not_to_be_empty()
    expect(p.locator("[data-meter] span").first).to_be_visible()
    expect(p.locator("[data-log] li").first).not_to_be_empty()
    p.locator("[data-bounds]").check()
    p.locator(".ui-settings > summary").click()
    width = p.locator("[data-width]")
    width.select_option("840")
    expect(p.locator("[data-dim]")).to_have_text("幅 840 px")
    if p.viewport_size["width"] <= 768:
        content = p.locator(".ui-viewport")
        expect(content).to_have_attribute("tabindex", "0")
        content.focus()
        expect(content).to_be_focused()
        content.press("End")
        limit = content.evaluate("e=>e.scrollWidth-e.clientWidth")
        assert limit > 1
        assert abs(content.evaluate("e=>e.scrollLeft") - limit) <= 1
        content.press("ArrowLeft")
        assert content.evaluate("e=>e.scrollLeft") < limit
        content.press("Home")
        assert content.evaluate("e=>e.scrollLeft") == 0
        content.press("ArrowRight")
        p.wait_for_function("document.querySelector('.ui-viewport').scrollLeft>0")
        expect(content).to_be_focused()
        expect(content).to_be_in_viewport()
    width.select_option("360")
    assert host.bounding_box()["width"] <= 360.5
    p.locator("[data-dark]").check()
    expect(work).to_have_attribute("data-theme", "dark")
    p.locator("[data-reduce]").check()
    expect(work).to_have_attribute("data-reduced", "")
    p.locator('[data-bad="true"]').click()
    expect(work).to_have_attribute("data-bad", "")
    example = p.locator("[data-why]").inner_text()
    assert len(example) > 16
    expect(p.locator(".ui-notes")).to_contain_text(item["comparison"]["badReason"])
    p.locator("[data-reset]").click()
    expect(p.locator("[data-bounds]")).not_to_be_checked()
    expect(width).to_have_value("0")
    expect(p.locator("[data-dark]")).not_to_be_checked()
    expect(p.locator("[data-reduce]")).not_to_be_checked()
    # Layout observers can immediately add a measurement after reset.
    expect(p.locator("[data-log]")).to_contain_text("初期化")
    expect(p.locator("[data-why]")).not_to_have_text(example)
    expect(p.locator('[data-bad="false"]')).to_have_attribute("aria-pressed", "true")
    expect(work).to_have_attribute("data-theme", "light")
    assert work.evaluate("n=>!n.matches('[data-bad],[data-bounds],[data-reduced]')")
    for param in item["parameters"]:
        field = p.locator(f'[data-param="{param["key"]}"]')
        assert abs(float(field.input_value()) - param["default"]) < 1e-6
    tune.click()
    expect(slider).to_be_visible()
    slider.press("ArrowRight")
    return {
        "initial": original,
        "reset": host.get_attribute("data-state"),
        "parameters": controls.count(),
    }


def preferences(p, item):
    host = p.locator("ui-work")
    work = host.locator(".work")
    expect(work).to_have_attribute("data-reduced", "")
    expect(work).to_have_attribute("data-theme", "dark")
    check = p.locator("[data-reduce]")
    expect(check).to_be_checked()
    expect(check).to_be_disabled()
    slug = item["id"]
    if slug in (
        "glass-tilt",
        "aurora-gradient",
        "glitch-text",
        "kinetic-typography",
        "scroll-progress-reveal",
    ):
        expect(host).to_have_attribute("data-state", "reduced")
        expect(p.locator('[data-pick="reduced"]')).to_have_attribute(
            "aria-pressed", "true"
        )
    if slug == "aurora-gradient":
        paint = host.locator("canvas")
        frame = paint.evaluate("e=>e.toDataURL()")
        p.wait_for_timeout(275)
        assert frame == paint.evaluate("e=>e.toDataURL()")
    if slug == "fluid-toggle":
        host.locator(".switch").press("Space")
        expect(host.locator(".switch")).to_have_attribute("aria-checked", "true")
    if slug == "elastic-button":
        host.locator(".key").focus()
        p.keyboard.down("Space")
        assert host.locator(".cap").evaluate(
            "e=>new DOMMatrix(getComputedStyle(e).transform).m42===0"
        )
        p.keyboard.up("Space")
        expect(host.locator(".count b")).to_have_text("001")
    assert work.evaluate(
        """el=>el.getAnimations({subtree:true}).filter(a=>
       a.playState==='running'&&a.effect.getTiming().iterations===Infinity).length===0"""
    )
    p.locator("[data-reset]").press("Enter")
    expect(work).to_have_attribute("data-reduced", "")
    p.emulate_media(reduced_motion="no-preference")
    expect(check).to_be_enabled()
    expect(check).not_to_be_checked()
    expect(work).not_to_have_attribute("data-reduced", "")
    return True


def forced(p, item):
    assert p.evaluate("matchMedia('(forced-colors: active)').matches")
    button = p.locator('[data-bad="true"]')
    button.press("Space")
    expect(button).to_have_attribute("aria-pressed", "true")
    assert button.evaluate("e=>getComputedStyle(e).outlineStyle!=='none'")
    p.locator("[data-reset]").press("Enter")
    p.keyboard.press("Tab")
    info = active(p)
    assert info["visible"] and info["outline"] != "none" and info["size"] >= 2, info
    return info


def enlarged(p):
    p.add_style_tag(content="html {font-size:200% !important}")
    p.evaluate("document.fonts.ready")
    p.locator("[data-tune]").click()
    p.locator("[data-tune-range]").press("ArrowRight")
    p.locator("[data-take]").press("Enter")
    expect(p.locator(".ui-output textarea")).to_be_visible()
    return p.evaluate("""()=>{
       const doc=document.documentElement;
       const work=document.querySelector('ui-work').shadowRoot.querySelector('.work');
       return {page:doc.clientWidth,document:doc.scrollWidth,work:work.clientWidth,content:work.scrollWidth};
    }""")


def canvas_fallback(p, cfg):
    """The fallback keeps a legible still and never fabricates a ratio."""
    p.add_init_script("""{
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(kind,...args) {
        if(kind==='2d' && this.getRootNode().host?.matches('ui-work')) return null;
        return original.call(this,kind,...args);
      };
      window.restoreCanvas=()=>{HTMLCanvasElement.prototype.getContext=original};
    }""")
    p.goto(cfg.base + "/entry/aurora-gradient/")
    p.wait_for_selector(".ui-detail[data-ready]")
    host = p.locator("ui-work")
    expect(host.locator(".fallback h2")).to_be_visible()
    expect(host.locator(".contrast")).to_be_disabled()
    expect(host.locator(".pause")).to_be_disabled()
    expect(host.locator(".ratio b")).to_have_text("—")
    expect(p.locator("[data-state-name]")).to_contain_text("静止画")
    p.locator("[data-inspect]").click()
    meter = p.locator("[data-measure]")
    for value in ["未測定", "代替背景", "停止"]:
        expect(meter).to_contain_text(value)
    p.evaluate("restoreCanvas()")
    p.locator("[data-reset]").click()
    expect(host.locator(".fallback")).to_have_count(0)
    expect(host.locator(".pause")).to_be_enabled()
    host.locator(".pause").check()
    expect(host.locator(".ratio b")).not_to_have_text("—")
    return {"fallback": True, "recovered": True}
