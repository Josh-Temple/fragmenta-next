"""Active browser checks beyond passive screenshots or source lint."""
import json
from playwright.sync_api import expect
from .lab import MARKER, field, fit, settle, show
from .continuity import packet, plan

SCREENS = [
    ("/make/", "#pressCanvas"),
    ("/compare/", ".fi-view"),
    ("/entry/tool-color-contrast/", "#ft-value"),
    ("/entry/tool-japanese-typography/", "#galley"),
    ("/saved/", "#planLibrary"),
    ("/tools/", "h1"),
]


def denied(room):
    p = room.new(disabled=True)
    room.make(p)
    assert p.evaluate("""() => {
      let blocked=0;
      for(const key of ['localStorage','sessionStorage'])try{window[key]}catch{blocked++}
      return blocked===2 && !document.createElement('canvas').getContext('webgl2');
    }""")
    field(p, "c", "C-002")
    field(p, "subject", MARKER)
    assert MARKER in p.input_value("#prompt")
    expect(p.locator("#pressPNG")).to_be_enabled()
    room.press(p.locator("#pressCopy"))
    expect(p.locator("#pressCopyStatus")).to_contain_text("手動")
    status = p.inner_text("#pressCopyStatus")
    assert p.locator("#prompt").evaluate("e=>e.selectionStart===0 && e.selectionEnd===e.value.length")
    room.press(plan(p, "save"))
    expect(plan(p, "status")).to_contain_text("保存")
    packet(room, p)
    room.press(plan(p, "copy"))
    expect(plan(p, "copy-result")).to_contain_text("手動")
    room.capture(p, "clipboard-denied")
    room.open(p, "/entry/C-001/", "#pin")
    room.press(p.locator("#pin"))
    assert "保存" in p.inner_text("#notice")
    assert p.get_attribute("#pin", "aria-pressed") != "true"
    return {"webgl": False, "persistence": False, "clipboard": status, "exportAvailable": True}


def axe(p, path):
    if not p.evaluate("Boolean(window.axe)"):
        p.add_script_tag(path=str(path))
    return p.evaluate("""async () => {
      const r=await axe.run(document,{runOnly:{type:'tag',values:[
        'wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'
      ]}});
      return r.violations.map(issue=>[issue.id,issue.impact,issue.nodes.map(n=>[n.target,n.failureSummary])]);
    }""")


def display(room):
    p = room.new(dark=True, reduce=True)
    results = {}
    violations = {}
    for path, ready in SCREENS:
        room.open(p, path, ready)
        if path == "/make/":
            field(p, "a", "A-005")
            field(p, "p", "P-001")
        if path == "/compare/":
            room.press(p.locator("[data-fi-act=try]"))
            expect(p.locator(".fi")).to_have_attribute("data-count", "2")
        duplicates = p.evaluate("""() => {
           const ids=[...document.querySelectorAll('[id]')].map(n=>n.id).filter(Boolean);
           return ids.filter((id,i)=>ids.indexOf(id)!==i);
        }""")
        assert not duplicates, duplicates
        assert p.evaluate("matchMedia('(prefers-reduced-motion:reduce)').matches")
        if room.cfg.axe:
            result = axe(p, room.cfg.axe)
            if result:
                violations[path] = result
        regular = fit(p)
        p.emulate_media(forced_colors="active", reduced_motion="reduce", color_scheme="dark")
        settle(p)
        forced = p.evaluate("matchMedia('(forced-colors:active)').matches")
        fit(p)
        if path == "/make/":
            room.capture(p, "forced")
        p.emulate_media(forced_colors="none", reduced_motion="reduce", color_scheme="dark")
        p.evaluate("document.documentElement.style.setProperty('font-size','200%','important')")
        settle(p)
        large = p.evaluate("document.documentElement.scrollWidth")
        results[path] = {"document": regular["document"], "forcedColorsSupported": forced,
                         "rootFont200Width": large}
        if large > room.width + 1:
            room.capture(p, "large-" + path.strip("/").split("/")[-1])
        p.evaluate("document.documentElement.style.removeProperty('font-size')")
    if violations:
        (room.cfg.out / (room.prefix + "-axe.json")).write_text(json.dumps(violations, ensure_ascii=False, indent=2))
    (room.cfg.out / (room.prefix + "-widths.json")).write_text(json.dumps(results, indent=2))
    assert not violations, [(k, [v[0] for v in issues]) for k, issues in violations.items()]
    assert all(s["rootFont200Width"] <= room.width + 1 for s in results.values()), results
    return results


# Test reverse navigation from the bottom of each form, not just initial Tab.
# Sample multiple points of the visible box. The intent is to detect complete
# occlusion by sticky previews (not to certify contrast or every AT).
FOCUS = """() => {
  const el=document.activeElement;
  if(!el || el===document.body || el===document.documentElement) return null;
  const b=el.getBoundingClientRect(), top=Math.max(b.top,0), bottom=Math.min(b.bottom,innerHeight);
  const left=Math.max(b.left,0), right=Math.min(b.right,innerWidth);
  let visible=false, cover=null;
  if(top<bottom && left<right){
    for(let fy of [.1,.5,.9]) for(let fx of [.25,.5,.75]){
      const hit=document.elementFromPoint(left+(right-left)*fx,top+(bottom-top)*fy);
      if(el.contains(hit))visible=true;
      else cover=hit?.id||hit?.className||hit?.tagName;
    }
  }
  return {element:el.id||el.outerHTML.slice(0,60),visible,cover:String(cover),
          top:Math.round(b.top),bottom:Math.round(b.bottom),scroll:Math.round(scrollY)};
}"""


def keyboard(room):
    p = room.new(reduce=True)
    results = {}
    errors = []
    for path, ready in SCREENS[:4]:
        room.open(p, path, ready)
        if path == "/compare/":
            room.press(p.locator("[data-fi-act=try]"))
            expect(p.locator(".fi")).to_have_attribute("data-count", "2")
        # Focus a known control, then move into the form with actual keyboard events.
        p.locator("nav a").last.focus()
        counts = {}
        for which in ["Tab", "Shift+Tab"]:
            count = 0
            for n in range(125):
                p.keyboard.press(which)
                p.wait_for_timeout(34)
                state = p.evaluate(FOCUS)
                if state is None:
                    break
                count += 1
                if not state["visible"]:
                    settle(p)
                    state = p.evaluate(FOCUS)
                    if state is not None and not state["visible"]:
                        if not any(path == r[0] and which == r[1] for r in errors):
                            room.capture(p, "obscured-" + path.strip("/").split("/")[-1] + "-" + which)
                        errors.append([path, which, state])
            counts[which] = count
        results[path] = counts
    if errors:
        (room.cfg.out / (room.prefix + "-hidden.json")).write_text(json.dumps(errors, ensure_ascii=False, indent=2))
    assert not errors, (len(errors), errors[:2])
    return results
