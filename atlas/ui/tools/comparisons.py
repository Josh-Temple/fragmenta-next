"""Observe the teaching difference itself across good → problem → good.

The predicate for each slug is true on the recovered good design, false on
the problem design. Do not use the variant or the explanation as evidence.
"""

from playwright.sync_api import expect

DIFFERENCES = {
    "inline-validation": ("error", "q('#response').textContent.includes('@')"),
    "article-table-of-contents": ("active", "!!q('.toc [aria-current=location]')"),
    "readable-article": ("large-text", "parseFloat(css('blockquote').paddingLeft)>0"),
    "native-faq": (None, "visible('summary i')"),
    "pricing-comparison": ("annual", "visible('.sum span')"),
    "release-timeline": ("expanded", "visible('.when time')&&visible('.change em')"),
    "metric-summary": ("positive", "visible('dt')&&visible('.period')"),
    "breadcrumb-trail": (
        "compact",
        "visible('.ellipsis')&&css('ol').flexWrap==='wrap'",
    ),
    "empty-state": (None, "visible('.zero .all') && visible('.zero details')"),
    "responsive-data-table": (
        None,
        "css('thead').clipPath==='none'&&q('thead button').tabIndex===0",
    ),
    "command-palette": ("empty", "visible('.empty .again')&&visible('.close')"),
    "modal-dialog-drawer": (None, "visible('.dismiss span')"),
    "toast-notifications": ("error", "visible('.toast .close')&&visible('.copy b')"),
    "ai-chat-interface": (
        "error",
        "visible('.retry') && css('.who').clipPath==='none'",
    ),
    "tabs-segmented-control": (
        "segmented",
        "parseFloat(css('input:checked').opacity)>.5",
    ),
    "filter-chips": (
        "multi",
        "visible('.tools [aria-pressed=true] span')&&visible('.clear')",
    ),
    "before-after-slider": (
        "before",
        "q('.bar span').offsetWidth>=44&&css('.controls').opacity==='1'",
    ),
    "scroll-progress-reveal": (
        "end",
        "q('[role=progressbar]').getAttribute('aria-valuenow')==='100'",
    ),
    "aurora-gradient": ("paused", "!q('.contrast').disabled"),
    "kinetic-typography": ("long-text", "css('.letters').whiteSpace!=='nowrap'"),
    "responsive-bento-grid": (
        "long-copy",
        "!css('.grid').gridTemplateColumns.includes('213px 213px 213px')",
    ),
    "file-upload-dropzone": ("idle", "visible('.picker')&&visible('.limit')"),
    "elastic-button": ("active", "q('.key').offsetHeight>=44"),
    "smart-skeleton": ("paused", "q('.photo').offsetHeight>=140"),
    "glass-tilt": ("tilted", "css('.print').backgroundImage!=='none'"),
    "fluid-toggle": ("on", "visible('.readout')&&css('.lit').opacity==='1'"),
    "glitch-text": ("paused", "!visible('.speech')&&css('.type h2').opacity==='1'"),
    "morph-fab": ("open", "visible('.explain')&&css('.dock').transform==='none'"),
    "warm-neo-brutalist-editorial": (
        None,
        "parseFloat(css('.extra p').borderLeftWidth)===0",
    ),
    "editorial-split-layout": ("long-text", "css('.rail').order==='0'"),
}
INVARIANTS = {
    "inline-validation": "q('#email').value==='umi' && q('#email').getAttribute('aria-invalid')==='true'",
    "pricing-comparison": "[...r.querySelectorAll('.sum')].some(e=>e.textContent.includes('9,800'))",
    "modal-dialog-drawer": "q('dialog').matches(':modal')",
    "before-after-slider": "q('.slider').value==='80'",
    "ai-chat-interface": "visible('.person')&&q('.person .words').textContent.length>3",
    "filter-chips": "r.querySelectorAll('.tools [aria-pressed=true]').length===2",
    "fluid-toggle": "q('.switch').getAttribute('aria-checked')==='true'",
    "morph-fab": "q('.add').getAttribute('aria-expanded')==='true'",
    "command-palette": "q('.query input').value==='砂漠の駅'",
    "elastic-button": "q('.key').hasAttribute('data-down')",
    "scroll-progress-reveal": "Math.abs(q('.viewport').scrollHeight-q('.viewport').clientHeight-q('.viewport').scrollTop)<=2",
}


def verify(p, item):
    slug = item["id"]
    preset, predicate = DIFFERENCES[slug]
    if preset:
        p.locator(f'[data-pick="{preset}"]').click()
    host = p.locator("ui-work")
    if slug == "aurora-gradient":
        p.locator("[data-param=intensity]").press("End")
    if slug == "kinetic-typography":
        host.locator(".phase").press("Home")
    observations = []
    control_values = None
    proof = (
        """good=>{
      const r=document.querySelector("ui-work").shadowRoot;
      const q=s=>r.querySelector(s);
      const css=s=>getComputedStyle(q(s));
      const visible=s=>!!(q(s)?.getClientRects().length && css(s).visibility==='visible' && css(s).opacity!=='0');
      return (!!("""
        + predicate
        + """)===good) && ("""
        + INVARIANTS.get(slug, "true")
        + """);
    }"""
    )
    for stage in ["start", "true", "false"]:
        good = stage != "true"
        if stage != "start":
            p.locator(f'[data-bad="{stage}"]').click()
        if slug == "modal-dialog-drawer":
            host.locator(".edit").press("Enter")
        try:
            p.wait_for_function(proof, arg=good, timeout=2500)
        except Exception as e:
            raise AssertionError((slug, stage, predicate, INVARIANTS.get(slug))) from e
        values = p.locator("[data-param]").evaluate_all("nodes=>nodes.map(e=>e.value)")
        if control_values is None:
            control_values = values
        assert control_values == values
        row = {
            "width": round(host.bounding_box()["width"]),
            "state": host.get_attribute("data-state"),
            "good": good,
        }
        observations.append(row)
        if slug == "aurora-gradient":
            row["ratio"] = float(host.locator(".ratio b").inner_text().split()[0])
        if slug == "modal-dialog-drawer":
            p.keyboard.press("Escape")
            expect(host.locator(".edit")).to_be_focused()
    assert len(set(x["width"] for x in observations)) == 1, observations
    if slug == "aurora-gradient":
        normal, exposed, restored = [r["ratio"] for r in observations]
        assert normal == restored and normal >= exposed and normal >= 4.5, observations
    return observations
